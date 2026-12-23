import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import sharp from "sharp";
import { toDatedMediaKey } from "./dated-media-key.mjs";
import { createStorage } from "./s3-dated-storage.mjs";
import "./load-env.mjs";
import { resolveStorageMode } from "./storage-env.mjs";

const ROOT = process.cwd();
const DB_PATH = path.resolve(ROOT, "data.db");
const UPLOADS_DIR = path.resolve(ROOT, "uploads");

const STATIC_ASSET_PATTERNS = [
	/^ceo-.*\.(png|jpe?g)$/i,
	/^program-.*\.(png|jpe?g)$/i,
	/^partner-\d+\.(png|jpe?g)$/i,
	/^[a-z]+-gal-\d+\.(png|jpe?g)$/i,
];

function isStaticSiteAsset(filename) {
	return STATIC_ASSET_PATTERNS.some((pattern) => pattern.test(filename));
}

function toWebpName(name) {
	return name.replace(/\.(png|jpe?g)$/i, ".webp");
}

function computeSha1(buffer) {
	return `sha1:${crypto.createHash("sha1").update(buffer).digest("hex")}`;
}

async function readStreamToBuffer(stream) {
	const chunks = [];
	const reader = stream.getReader();
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(Buffer.from(value));
	}
	return Buffer.concat(chunks);
}

async function loadSourceBytes(storageKey, storage) {
	const datedPath = path.join(UPLOADS_DIR, toDatedMediaKey(storageKey));
	if (fs.existsSync(datedPath) && fs.statSync(datedPath).isFile()) {
		return fs.readFileSync(datedPath);
	}
	const localPath = path.join(UPLOADS_DIR, storageKey);
	if (fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
		return fs.readFileSync(localPath);
	}
	if (!storage) {
		throw new Error(
			`Source file "${storageKey}" not found in ./uploads and S3 storage is unavailable.`,
		);
	}
	const downloaded = await storage.download(storageKey);
	return readStreamToBuffer(downloaded.body);
}

/**
 * Recursively rewrite embedded EmDash media objects matching converted media entries.
 * Returns true if anything in `node` was modified.
 */
function rewriteMediaRefs(node, updatesById, updatesByKey) {
	if (Array.isArray(node)) {
		let changed = false;
		for (const item of node) {
			if (rewriteMediaRefs(item, updatesById, updatesByKey)) {
				changed = true;
			}
		}
		return changed;
	}
	if (!node || typeof node !== "object") {
		return false;
	}

	let changed = false;
	const currentKey =
		node.meta && typeof node.meta === "object" ? node.meta.storageKey : undefined;
	const match =
		(typeof node.id === "string" && updatesById.get(node.id)) ||
		(typeof currentKey === "string" && updatesByKey.get(currentKey));

	if (match && node.meta && typeof node.meta === "object") {
		if (node.meta.storageKey !== match.newKey) {
			node.meta.storageKey = match.newKey;
			changed = true;
		}
		if (node.mimeType !== "image/webp") {
			node.mimeType = "image/webp";
			changed = true;
		}
		if (node.filename !== match.newFilename) {
			node.filename = match.newFilename;
			changed = true;
		}
		if (typeof match.width === "number" && node.width !== match.width) {
			node.width = match.width;
			changed = true;
		}
		if (typeof match.height === "number" && node.height !== match.height) {
			node.height = match.height;
			changed = true;
		}
	}

	for (const value of Object.values(node)) {
		if (value && typeof value === "object") {
			if (rewriteMediaRefs(value, updatesById, updatesByKey)) {
				changed = true;
			}
		}
	}

	return changed;
}

function updateDatabaseReferences(db, conversions) {
	const updatesById = new Map();
	const updatesByKey = new Map();
	for (const item of conversions) {
		updatesById.set(item.id, item);
		updatesByKey.set(item.oldKey, item);
	}

	const updateMediaStmt = db.prepare(`
		UPDATE media
		SET filename = ?,
		    mime_type = 'image/webp',
		    size = ?,
		    width = ?,
		    height = ?,
		    storage_key = ?,
		    content_hash = ?
		WHERE id = ?
	`);

	const tables = db
		.prepare(
			"SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_emdash_fts%' AND name != 'media'",
		)
		.all();

	let updatedJsonRows = 0;

	db.exec("BEGIN");
	try {
		for (const item of conversions) {
			updateMediaStmt.run(
				item.newFilename,
				item.size,
				item.width,
				item.height,
				item.newKey,
				item.contentHash,
				item.id,
			);
		}

		for (const { name: tableName } of tables) {
			const colsInfo = db.prepare(`PRAGMA table_info("${tableName}")`).all();
			const pkCols = colsInfo
				.filter((c) => c.pk > 0)
				.sort((a, b) => a.pk - b.pk)
				.map((c) => c.name);
			const textCols = colsInfo
				.filter((c) => /text|json|varchar/i.test(c.type || "text"))
				.map((c) => c.name);

			if (pkCols.length === 0 || textCols.length === 0) continue;

			const rows = db.prepare(`SELECT * FROM "${tableName}"`).all();
			for (const row of rows) {
				const setClauses = [];
				const params = [];

				for (const col of textCols) {
					const raw = row[col];
					if (typeof raw !== "string") continue;
					const trimmed = raw.trim();
					if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) continue;

					let parsed;
					try {
						parsed = JSON.parse(raw);
					} catch {
						continue;
					}

					if (rewriteMediaRefs(parsed, updatesById, updatesByKey)) {
						setClauses.push(`"${col}" = ?`);
						params.push(JSON.stringify(parsed));
					}
				}

				if (setClauses.length > 0) {
					const whereClause = pkCols.map((pk) => `"${pk}" = ?`).join(" AND ");
					for (const pk of pkCols) {
						params.push(row[pk]);
					}
					db.prepare(
						`UPDATE "${tableName}" SET ${setClauses.join(", ")} WHERE ${whereClause}`,
					).run(...params);
					updatedJsonRows += 1;
				}
			}
		}

		db.exec("COMMIT");
	} catch (err) {
		db.exec("ROLLBACK");
		throw err;
	}

	return updatedJsonRows;
}

async function main() {
	const args = new Set(process.argv.slice(2));
	const dryRun = args.has("--dry-run");
	const skipS3 = args.has("--local-only");
	const deleteOldS3 = args.has("--delete-old-s3");

	const mode = resolveStorageMode();

	if (!fs.existsSync(DB_PATH)) {
		throw new Error(`Database not found at ${DB_PATH}`);
	}

	const s3Enabled = !skipS3 && mode.driver === "s3" && mode.hasCompleteS3Config;
	if (s3Enabled && !process.env.S3_BUCKET && mode.bucket) {
		process.env.S3_BUCKET = mode.bucket;
	}
	const storage = s3Enabled ? createStorage({ bucket: mode.bucket }) : null;

	const db = new DatabaseSync(DB_PATH);
	try {
		const mediaRows = db
			.prepare(
				"SELECT id, filename, mime_type, storage_key FROM media ORDER BY filename",
			)
			.all();

		const targets = mediaRows.filter(
			(row) =>
				row.mime_type !== "image/webp" &&
				isStaticSiteAsset(String(row.filename || "")),
		);

		console.log(
			`[webp] Found ${targets.length} static asset(s) to convert (${mediaRows.length} total media records).`,
		);

		if (targets.length === 0) {
			console.log("[webp] All static assets are already image/webp.");
			return;
		}

		if (dryRun) {
			for (const row of targets) {
				console.log(
					`  [dry-run] ${row.filename} (${row.storage_key}) -> ${toWebpName(row.storage_key)}`,
				);
			}
			return;
		}

		fs.mkdirSync(UPLOADS_DIR, { recursive: true });
		const conversions = [];

		for (const row of targets) {
			const oldKey = String(row.storage_key);
			const oldFilename = String(row.filename);
			const newKey = toWebpName(oldKey);
			const newFilename = toWebpName(oldFilename);

			const sourceBytes = await loadSourceBytes(oldKey, storage);
			const { data: webpBuffer, info } = await sharp(sourceBytes)
				.webp({ quality: 85, effort: 4 })
				.toBuffer({ resolveWithObject: true });

			const newLocalPath = path.join(UPLOADS_DIR, toDatedMediaKey(newKey));
			fs.mkdirSync(path.dirname(newLocalPath), { recursive: true });
			fs.writeFileSync(newLocalPath, webpBuffer);

			for (const oldLocalPath of [
				path.join(UPLOADS_DIR, toDatedMediaKey(oldKey)),
				path.join(UPLOADS_DIR, oldKey),
			]) {
				if (oldLocalPath !== newLocalPath && fs.existsSync(oldLocalPath)) {
					fs.unlinkSync(oldLocalPath);
				}
			}

			if (storage) {
				const exists = await storage.exists(newKey);
				if (!exists) {
					await storage.upload({
						key: newKey,
						body: webpBuffer,
						contentType: "image/webp",
						cacheControl: "public, max-age=31536000, immutable",
					});
				}
				if (deleteOldS3 && oldKey !== newKey) {
					await storage.delete(oldKey);
				}
			}

			conversions.push({
				id: String(row.id),
				oldKey,
				newKey,
				oldFilename,
				newFilename,
				size: webpBuffer.length,
				width: info.width ?? null,
				height: info.height ?? null,
				contentHash: computeSha1(webpBuffer),
			});

			const savedPct = Math.round(
				((sourceBytes.length - webpBuffer.length) / sourceBytes.length) * 100,
			);
			console.log(
				`[webp] ${oldFilename} (${sourceBytes.length}B) -> ${newFilename} (${webpBuffer.length}B, ${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}) [${newKey}]`,
			);
		}

		const updatedJsonRows = updateDatabaseReferences(db, conversions);
		console.log(
			`[webp] Updated ${conversions.length} media row(s) and ${updatedJsonRows} referencing row(s) in data.db.${storage ? ` S3 bucket "${mode.bucket}" synced.` : " (S3 upload skipped)"}`,
		);
	} finally {
		db.close();
	}
}

await main();
