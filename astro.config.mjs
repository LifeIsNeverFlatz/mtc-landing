import { fileURLToPath } from "node:url";
import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { sqlite } from "emdash/db";
import "./scripts/load-env.mjs";
import { resolveStorageMode } from "./scripts/storage-env.mjs";

const storageMode = resolveStorageMode();
const datedLocalEntrypoint = fileURLToPath(
	new URL("./scripts/local-dated-storage.mjs", import.meta.url),
).replace(/\\/g, "/");
const datedS3Entrypoint = fileURLToPath(
	new URL("./scripts/s3-dated-storage.mjs", import.meta.url),
).replace(/\\/g, "/");
const storage =
	storageMode.driver === "local"
		? {
				entrypoint: datedLocalEntrypoint,
				config: {
					directory: "./uploads",
					baseUrl: "/_emdash/api/media/file",
				},
			}
		: {
				entrypoint: datedS3Entrypoint,
				config: {},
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
			weights: [400, 500, 600, 700, 900],
			fallbacks: ["sans-serif"],
		},
	],
	devToolbar: { enabled: false },
});
