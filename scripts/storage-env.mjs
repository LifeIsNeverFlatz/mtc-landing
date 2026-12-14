import fs from "node:fs";
import path from "node:path";

/**
 * Load `.env` into `process.env` without overriding variables already set in the environment.
 */
export function loadDotEnv(filePath = path.resolve(process.cwd(), ".env")) {
	if (!fs.existsSync(filePath)) return;
	const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
	for (const rawLine of lines) {
		const line = rawLine.trim();
		if (!line || line.startsWith("#")) continue;
		const eqIdx = line.indexOf("=");
		if (eqIdx === -1) continue;
		const key = line.slice(0, eqIdx).trim();
		if (!key || process.env[key] !== undefined) continue;
		let value = line.slice(eqIdx + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		process.env[key] = value;
	}
}

/**
 * Resolve active media storage mode using Option A rules:
 * 1. `STORAGE_DRIVER=local` -> force local `./uploads`.
 * 2. `STORAGE_DRIVER=s3` -> force S3 (useful for build environments that inject secrets at runtime).
 * 3. Otherwise -> validate the 4 required S3 env vars (`S3_ENDPOINT`, `S3_BUCKET`/`S3_BUCKET_NAME`,
 *    `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`). Use S3 if all 4 are set, otherwise fall back to local.
 */
export function resolveStorageMode(env = process.env) {
	const rawDriver = (env.STORAGE_DRIVER || "").trim().toLowerCase();
	const endpoint = (env.S3_ENDPOINT || "").trim();
	const bucket = (env.S3_BUCKET || env.S3_BUCKET_NAME || "").trim();
	const accessKeyId = (env.S3_ACCESS_KEY_ID || "").trim();
	const secretAccessKey = (env.S3_SECRET_ACCESS_KEY || "").trim();

	const missingS3Keys = [];
	if (!endpoint) missingS3Keys.push("S3_ENDPOINT");
	if (!bucket) missingS3Keys.push("S3_BUCKET / S3_BUCKET_NAME");
	if (!accessKeyId) missingS3Keys.push("S3_ACCESS_KEY_ID");
	if (!secretAccessKey) missingS3Keys.push("S3_SECRET_ACCESS_KEY");

	const hasCompleteS3Config = missingS3Keys.length === 0;

	if (rawDriver === "local") {
		return {
			driver: "local",
			reason: "STORAGE_DRIVER=local",
			bucket,
			endpoint,
			hasCompleteS3Config,
			missingS3Keys,
		};
	}

	if (rawDriver === "s3") {
		return {
			driver: "s3",
			reason: "STORAGE_DRIVER=s3",
			bucket,
			endpoint,
			hasCompleteS3Config,
			missingS3Keys,
		};
	}

	if (hasCompleteS3Config) {
		return {
			driver: "s3",
			reason: "S3 env vars complete",
			bucket,
			endpoint,
			hasCompleteS3Config,
			missingS3Keys,
		};
	}

	return {
		driver: "local",
		reason: `S3 env incomplete (missing: ${missingS3Keys.join(", ")})`,
		bucket,
		endpoint,
		hasCompleteS3Config,
		missingS3Keys,
	};
}
