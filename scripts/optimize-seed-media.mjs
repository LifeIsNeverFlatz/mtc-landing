import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import sharp from "sharp";
import { toDatedMediaKey } from "./dated-media-key.mjs";

const ROOT = process.cwd();
const SEED_MEDIA_DIR = path.resolve(ROOT, "seed/media");
const DB_PATH = path.resolve(ROOT, "data.db");
const UPLOADS_DIR = path.resolve(ROOT, "uploads");

const FULL_BLEED_DIRS = new Set(["home", "pages", "posts", "events"]);
const MAX_FULL_BLEED_WIDTH = 1920;
const MAX_CARD_WIDTH = 1600;
const MIN_BYTES_TO_REENCODE = 80 * 1024;
const WEBP_QUALITY = 80;

function walkFiles(dir) {
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...walkFiles(full));
		} else if (/\.webp$/i.test(entry.name)) {
			out.push(full);
		}
	}
	return out.sort();
}

function computeSha1(buffer) {
	return `sha1:${crypto.createHash("sha1").update(buffer).digest("hex")}`;
}

async function optimizeSeedImages({ dryRun }) {
	const files = walkFiles(SEED_MEDIA_DIR);
	const optimizedByFilename = new Map();
	let totalBefore = 0;
	let totalAfter = 0;
	let updatedCount = 0;

	for (const absPath of files) {
		const relPath = path.relative(SEED_MEDIA_DIR, absPath).replace(/\\/g, "/");
		const topDir = relPath.split("/")[0] ?? "";
		const filename = path.basename(absPath);
		const originalBytes = fs.readFileSync(absPath);
		totalBefore += originalBytes.length;

		const meta = await sharp(originalBytes).metadata();
		const width = meta.width ?? 0;
		const height = meta.height ?? 0;
		const maxWidth = FULL_BLEED_DIRS.has(topDir)
			? MAX_FULL_BLEED_WIDTH
			: MAX_CARD_WIDTH;

		const needsResize = width > maxWidth;
		const needsReencode = originalBytes.length >= MIN_BYTES_TO_REENCODE;

		if (!needsResize && !needsReencode) {
			totalAfter += originalBytes.length;
			continue;
		}

		let pipeline = sharp(originalBytes).rotate();
		if (needsResize) {
			pipeline = pipeline.resize({
				width: maxWidth,
				withoutEnlargement: true,
			});
		}

		const { data: nextBytes, info } = await pipeline
			.webp({
				quality: WEBP_QUALITY,
				effort: 6,
				smartSubsample: true,
			})
			.toBuffer({ resolveWithObject: true });

		// Keep original unless resizing was required or the new file is meaningfully smaller.
		if (!needsResize && nextBytes.length >= originalBytes.length * 0.96) {
			totalAfter += originalBytes.length;
			continue;
		}

		totalAfter += nextBytes.length;
		updatedCount += 1;

		const savedKb = ((originalBytes.length - nextBytes.length) / 1024).toFixed(1);
		const pct = Math.round(
			((originalBytes.length - nextBytes.length) / originalBytes.length) * 100,
		);
		console.log(
			`[media] ${relPath}: ${width}x${height} (${(originalBytes.length / 1024).toFixed(0)}KB) -> ${info.width}x${info.height} (${(nextBytes.length / 1024).toFixed(0)}KB, -${savedKb}KB / -${pct}%)`,
		);

		if (!dryRun) {
			fs.writeFileSync(absPath, nextBytes);
		}

		optimizedByFilename.set(filename, {
			bytes: nextBytes,
			width: info.width ?? width,
			height: info.height ?? height,
			size: nextBytes.length,
			contentHash: computeSha1(nextBytes),
		});
	}

	console.log(
		`[media] ${dryRun ? "(dry-run) " : ""}Optimized ${updatedCount}/${files.length} files: ${(totalBefore / 1024 / 1024).toFixed(2)}MB -> ${(totalAfter / 1024 / 1024).toFixed(2)}MB (-${(((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)}%)`,
	);

	return optimizedByFilename;
}

function rewriteEmbeddedDimensions(node, updatesById) {
	if (Array.isArray(node)) {
		let changed = false;
		for (const item of node) {
			if (rewriteEmbeddedDimensions(item, updatesById)) changed = true;
		}
		return changed;
	}
	if (!node || typeof node !== "object") return false;

	let changed = false;
	const match = typeof node.id === "string" ? updatesById.get(node.id) : undefined;
	if (match && typeof node.width === "number" && typeof node.height === "number") {
		if (node.width !== match.width || node.height !== match.height) {
			node.width = match.width;
			node.height = match.height;
			changed = true;
		}
	}

	for (const value of Object.values(node)) {
		if (value && typeof value === "object") {
			if (rewriteEmbeddedDimensions(value, updatesById)) changed = true;
		}
	}
	return changed;
}

function syncLocalUploadsAndDb(optimizedByFilename, { dryRun }) {
	if (optimizedByFilename.size === 0 || !fs.existsSync(DB_PATH)) return;

	const db = new DatabaseSync(DB_PATH);
	try {
		const mediaRows = db
			.prepare("SELECT id, filename, storage_key, width, height, size FROM media")
			.all();

		const updatesById = new Map();
		for (const row of mediaRows) {
			const match = optimizedByFilename.get(String(row.filename));
			if (!match) continue;

			const storageKey = String(row.storage_key);
			const datedPath = path.join(UPLOADS_DIR, toDatedMediaKey(storageKey));
			const flatPath = path.join(UPLOADS_DIR, storageKey);
			const targetPath = fs.existsSync(datedPath)
				? datedPath
				: fs.existsSync(flatPath)
					? flatPath
					: null;

			if (targetPath && !dryRun) {
				fs.writeFileSync(targetPath, match.bytes);
			}
			updatesById.set(String(row.id), match);
		}

		if (updatesById.size === 0 || dryRun) {
			console.log(
				`[media] ${dryRun ? "(dry-run) " : ""}Matched ${updatesById.size} local DB media records.`,
			);
			return;
		}

		const updateMediaStmt = db.prepare(
			"UPDATE media SET size = ?, width = ?, height = ?, content_hash = ? WHERE id = ?",
		);
		const tables = db
			.prepare(
				"SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'ec_%'",
			)
			.all();

		let updatedJsonRows = 0;
		db.exec("BEGIN");
		try {
			for (const [id, match] of updatesById.entries()) {
				updateMediaStmt.run(
					match.size,
					match.width,
					match.height,
					match.contentHash,
					id,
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
						if (rewriteEmbeddedDimensions(parsed, updatesById)) {
							setClauses.push(`"${col}" = ?`);
							params.push(JSON.stringify(parsed));
						}
					}
					if (setClauses.length > 0) {
						const whereClause = pkCols.map((pk) => `"${pk}" = ?`).join(" AND ");
						for (const pk of pkCols) params.push(row[pk]);
						db.prepare(
							`UPDATE "${tableName}" SET ${setClauses.join(", ")} WHERE ${whereClause}`,
						).run(...params);
						updatedJsonRows += 1;
					}
				}
			}

			db.exec("COMMIT");
			console.log(
				`[media] Synced ${updatesById.size} media record(s) and ${updatedJsonRows} content row(s) in local data.db + uploads/.`,
			);
		} catch (err) {
			db.exec("ROLLBACK");
			throw err;
		}
	} finally {
		db.close();
	}
}

async function main() {
	const args = new Set(process.argv.slice(2));
	const dryRun = args.has("--dry-run");
	const syncLocal = args.has("--sync-local");
	const optimized = await optimizeSeedImages({ dryRun });
	if (syncLocal) {
		syncLocalUploadsAndDb(optimized, { dryRun });
	}
}

await main();
