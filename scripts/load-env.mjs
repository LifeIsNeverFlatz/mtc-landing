import { existsSync, readFileSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { parseEnv } from "node:util";

// Read only the selector here so unrelated keys cannot override the selected file.
const environment = process.env.APP_ENV ||
	(existsSync(".env") && parseEnv(readFileSync(".env", "utf8")).APP_ENV) ||
	"development";
if (!["development", "staging", "production"].includes(environment)) {
	throw new Error("APP_ENV must be development, staging or production");
}

process.env.APP_ENV = environment;

// Node preserves shell/CI variables. Never merge credentials from another environment.
const file = `.env.${environment}`;
if (existsSync(file)) {
	loadEnvFile(file);
} else if (environment === "development" && existsSync(".env")) {
	loadEnvFile(".env");
}
if (environment !== "development" && !process.env.STORAGE_DRIVER?.trim()) {
	throw new Error(`Set STORAGE_DRIVER in ${file} or the environment`);
}
