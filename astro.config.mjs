import { fileURLToPath } from "node:url";
import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig, fontProviders } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";
import { loadDotEnv, resolveStorageMode } from "./scripts/storage-env.mjs";

loadDotEnv();
const storageMode = resolveStorageMode();
const datedS3Entrypoint = fileURLToPath(
	new URL("./scripts/s3-dated-storage.mjs", import.meta.url),
).replace(/\\/g, "/");
const storage =
	storageMode.driver === "local"
		? local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			})
		: {
				entrypoint: datedS3Entrypoint,
				config: storageMode.bucket ? { bucket: storageMode.bucket } : {},
			};

export default defineConfig({
	output: "server",
	i18n: {
		defaultLocale: "id",
		locales: ["id", "en"],
		fallback: {
			en: "id",
		},
		routing: {
			prefixDefaultLocale: false,
		},
	},
	adapter: node({
		mode: "standalone",
	}),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage,
			maxUploadSize: 2 * 1024 * 1024, // 2 MB max upload size
		}),
	],
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Lora",
			cssVariable: "--font-heading",
			weights: [400, 500, 600],
			styles: ["normal", "italic"],
			fallbacks: ["Georgia", "serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Onest",
			cssVariable: "--font-body",
			weights: [400, 500, 600, 700],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "JetBrains Mono",
			cssVariable: "--font-mono",
			weights: [400, 500, 600],
			fallbacks: ["monospace"],
		},
	],
	devToolbar: { enabled: false },
});
