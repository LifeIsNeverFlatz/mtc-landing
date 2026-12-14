import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createStorage } from "./s3-dated-storage.mjs";
import { loadDotEnv, resolveStorageMode } from "./storage-env.mjs";

const ROOT = process.cwd();
const UPLOADS_DIR = path.resolve(ROOT, "uploads");
const DB_PATH = path.resolve(ROOT, "data.db");
const ENV_PATH = path.resolve(ROOT, ".env");

function guessContentType(filename) {
	const ext = path.extname(filename).toLowerCase();
	switch (ext) {
		case ".jpg":
		case ".jpeg":
			return "image/jpeg";
		case ".png":
			return "image/png";
		case ".webp":
			return "image/webp";
		case ".avif":
			return "image/avif";
		case ".gif":
			return "image/gif";
		case ".svg":
			return "image/svg+xml";
		case ".pdf":
			return "application/pdf";
		default:
			return "application/octet-stream";
	}
}

/** Collect media files to sync from `data.db` (`media` table) plus any extra files in `./uploads`. */
function collectLocalMediaFiles() {
	const filesByKey = new Map();

	if (fs.existsSync(DB_PATH)) {
		const db = new DatabaseSync(DB_PATH, { readOnly: true });
		try {
			const rows = db
				.prepare(
					"SELECT storage_key, mime_type FROM media WHERE storage_key IS NOT NULL AND storage_key != ''",
				)
				.all();
			for (const row of rows) {
				const storageKey = String(row.storage_key);
				const filePath = path.join(UPLOADS_DIR, storageKey);
				if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
					filesByKey.set(storageKey, {
						filePath,
						contentType: row.mime_type || guessContentType(storageKey),
					});
				}
			}
		} finally {
			db.close();
		}
	}

	if (fs.existsSync(UPLOADS_DIR)) {
		for (const entry of fs.readdirSync(UPLOADS_DIR, { withFileTypes: true })) {
			if (!entry.isFile()) continue;
			if (!filesByKey.has(entry.name)) {
				filesByKey.set(entry.name, {
					filePath: path.join(UPLOADS_DIR, entry.name),
					contentType: guessContentType(entry.name),
				});
			}
		}
	}

	return filesByKey;
}

async function syncUploadsToS3() {
	const mode = resolveStorageMode();

	if (mode.driver === "local") {
		console.log(
			`[seed] Using local storage (${mode.reason}) — skipping S3 media upload (media remains in ./uploads).`,
		);
		return;
	}

	if (!mode.hasCompleteS3Config) {
		console.log(
			`[seed] S3 credentials incomplete (missing: ${mode.missingS3Keys.join(", ")}) — skipping S3 media upload (media remains in ./uploads).`,
		);
		return;
	}

	if (!process.env.S3_BUCKET && mode.bucket) {
		process.env.S3_BUCKET = mode.bucket;
	}

	const { endpoint, bucket } = mode;

	const files = collectLocalMediaFiles();
	if (files.size === 0) {
		console.log("[seed] No local media files found in ./uploads to sync to S3.");
		return;
	}

	const storage = createStorage({ bucket });

	console.log(
		`[seed] Syncing ${files.size} media file(s) from ./uploads to S3 bucket "${bucket}" (${endpoint}) under assets/YYYY/MM/DD/...`,
	);

	let uploaded = 0;
	let skipped = 0;

	for (const [storageKey, { filePath, contentType }] of files) {
		const alreadyExists = await storage.exists(storageKey);
		if (alreadyExists) {
			skipped += 1;
			continue;
		}
		const body = fs.readFileSync(filePath);
		await storage.upload({
			key: storageKey,
			body,
			contentType,
			cacheControl: "public, max-age=31536000, immutable",
		});
		uploaded += 1;
	}

	console.log(
		`[seed] S3 sync complete: ${uploaded} uploaded, ${skipped} already present in "${bucket}".`,
	);
}

loadDotEnv(ENV_PATH);

const extraArgs = process.argv.slice(2);
const s3Only = extraArgs.includes("--s3-only");
const passthroughArgs = extraArgs.filter((arg) => arg !== "--s3-only");

if (!s3Only) {
	const emdashBin = path.resolve(ROOT, "node_modules/.bin/emdash");
	const seedArgs = [
		emdashBin,
		"seed",
		"seed/seed.json",
		"--on-conflict=update",
		...passthroughArgs,
	];
	const res = spawnSync(process.execPath, seedArgs, {
		stdio: "inherit",
		env: process.env,
	});
	if (res.status !== 0) {
		process.exit(res.status ?? 1);
	}
}

await syncUploadsToS3();
