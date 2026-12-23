import "./load-env.mjs";
import { access, constants, readFile, realpath, stat } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { OptionsRepository } from "emdash";
import { runMigrations } from "emdash/db";
import { createDialect } from "emdash/db/sqlite";
import { applySeed, validateSeed } from "emdash/seed";
import { Kysely } from "kysely";
import { createStorage as createLocalStorage } from "./local-dated-storage.mjs";
import { createStorage as createS3Storage } from "./s3-dated-storage.mjs";
import { resolveStorageMode } from "./storage-env.mjs";

const { values: args } = parseArgs({
	options: {
		cwd: { type: "string", default: process.cwd() },
		database: { type: "string", short: "d", default: "data.db" },
		validate: { type: "boolean" },
		content: { type: "boolean", default: true },
		"on-conflict": { type: "string", default: "skip" },
		"skip-media": { type: "boolean" },
		"uploads-dir": { type: "string", default: "uploads" },
		"media-base-url": { type: "string", default: "/_emdash/api/media/file" },
	},
	allowNegative: true,
});

function seedStorage(mode) {
	if (mode.driver === "local") {
		return createLocalStorage({
			directory: resolve(args.cwd, args["uploads-dir"]),
			baseUrl: args["media-base-url"],
		});
	}
	if (!mode.hasCompleteS3Config) {
		throw new Error(`Missing S3 configuration: ${mode.missingS3Keys.join(", ")}`);
	}
	return createS3Storage({ bucket: mode.bucket });
}

// EmDash treats unreadable media as optional. Check our local sources before writing.
async function checkFiles(value, base) {
	if (!value || typeof value !== "object") return;
	const file = value.$media?.file;
	if (file) {
		const target = await realpath(resolve(base, file));
		const path = relative(base, target);
		if (isAbsolute(file) || isAbsolute(path) || path === ".." || path.startsWith(`..${sep}`)) {
			throw new Error(`Invalid seed media path: ${file}`);
		}
		if (!(await stat(target)).isFile()) throw new Error(`Expected a media file: ${file}`);
		await access(target, constants.R_OK);
	}
	for (const child of Object.values(value)) await checkFiles(child, base);
}

async function main() {
	const onConflict = args["on-conflict"];
	if (!["skip", "update", "error"].includes(onConflict)) {
		throw new Error("--on-conflict must be skip, update or error");
	}
	const seedPath = resolve(import.meta.dirname, "../seed/seed.json");
	const seed = JSON.parse(await readFile(seedPath, "utf8"));
	const validation = validateSeed(seed);
	for (const warning of validation.warnings) console.warn(warning);
	if (!validation.valid) throw new Error(validation.errors.join("\n"));
	const mediaBasePath = await realpath(dirname(seedPath));
	const skipMediaDownload = args["skip-media"] || !args.content;
	if (!skipMediaDownload) await checkFiles(seed, mediaBasePath);
	if (args.validate) {
		console.log("[seed] Validation passed");
		return;
	}

	const mode = resolveStorageMode();
	const storage = skipMediaDownload ? undefined : seedStorage(mode);
	const url = resolve(args.cwd, args.database);
	console.log(`[seed] Database: ${url} | Media: ${storage ? mode.driver : "skipped"}`);
	const db = new Kysely({ dialect: createDialect({ url }) });
	const uploaded = [];
	let uploadError;
	let result;
	try {
		await runMigrations(db);
		result = await db.transaction().execute(async (trx) => {
			// Match the explicit EmDash CLI seed marker so setup won't auto-seed again.
			if (seed.collections?.length) await new OptionsRepository(trx).set("emdash:seed_complete", true);
			const result = await applySeed(trx, seed, {
				includeContent: args.content,
				onConflict,
				mediaBasePath,
				skipMediaDownload,
				storage: storage && {
					// applySeed catches upload errors as warnings. Preserve the first failure.
					async upload(options) {
						if (uploadError) throw uploadError;
						try {
							const saved = await storage.upload(options);
							uploaded.push(options.key);
							return saved;
						} catch (error) {
							uploadError = error;
							throw error;
						}
					},
				},
			});
			if (uploadError) throw uploadError;
			return result;
		});
	} catch (error) {
		for (const key of uploaded) {
			try {
				await storage.delete(key);
			} catch {
				console.warn(`[seed] Could not clean up new upload: ${key}`);
			}
		}
		throw error;
	} finally {
		await db.destroy();
	}
	console.log("[seed] Content", result.content, "Media", result.media);
}

main().catch((error) => {
	const cause = error.cause;
	console.error("[seed] Failed:", error.message, cause?.code ?? cause?.name ?? "", cause?.hostname ?? "");
	process.exitCode = 1;
});
