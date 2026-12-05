/** @type {import('tailwindcss').Config} */
export default {
	content: { relative: true, files: ["./src/**/*.{astro,html,js,jsx,ts,tsx}"] },
	prefix: "tw-",
	corePlugins: { preflight: false },
	theme: {
		extend: {
			colors: {
				brand: "var(--color-brand)",
				"brand-hover": "var(--color-brand-hover)",
				"on-brand": "var(--color-on-brand)",
				bg: "var(--color-bg)",
				surface: "var(--color-surface)",
				"surface-grey": "var(--surface-grey)",
				"surface-mist": "var(--surface-mist)",
				"surface-mist-border": "var(--surface-mist-border)",
				"surface-charcoal": "var(--surface-charcoal)",
				"surface-charcoal-deep": "var(--surface-charcoal-deep)",
				"on-charcoal": "var(--on-charcoal)",
				"on-charcoal-muted": "var(--on-charcoal-muted)",
				fill: "var(--color-fill)",
				"fill-strong": "var(--color-fill-strong)",
				ink: "var(--color-text)",
				"ink-secondary": "var(--color-text-secondary)",
				muted: "var(--color-muted)",
				border: "var(--color-border)",
				"border-subtle": "var(--color-border-subtle)",
				"border-strong": "var(--color-border-strong)",
			},
			fontFamily: {
				heading: ["var(--font-heading)", "Georgia", "serif"],
				body: ["var(--font-body)", "system-ui", "sans-serif"],
				mono: ["var(--font-mono)", "ui-monospace", "monospace"],
			},
			borderRadius: {
				sm: "var(--radius-sm)",
				DEFAULT: "var(--radius)",
				lg: "var(--radius-lg)",
				xl: "var(--radius-xl)",
			},
			boxShadow: {
				sm: "var(--shadow-sm)",
				card: "var(--shadow-card)",
				"card-hover": "var(--shadow-card-hover)",
				lg: "var(--shadow-lg)",
			},
			maxWidth: {
				content: "var(--content-width)",
				wide: "var(--wide-width)",
			},
		},
	},
};
