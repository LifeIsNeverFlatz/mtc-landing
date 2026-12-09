import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");
const TOKEN_FILES = new Set([
	"src/styles/tokens.css",
	"src/styles/theme.css",
]);

function walk(dir) {
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...walk(full));
		} else if (entry.name.endsWith(".css") || entry.name.endsWith(".astro")) {
			out.push(full);
		}
	}
	return out;
}

function extractCssBlocks(relPath, content) {
	if (relPath.endsWith(".css")) {
		return [{ css: content, startLine: 1 }];
	}
	const blocks = [];
	const re = /<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi;
	let match;
	while ((match = re.exec(content)) !== null) {
		const before = content.slice(0, match.index);
		const startLine = before.split("\n").length;
		blocks.push({ css: match[1], startLine });
	}
	return blocks;
}

/** Replace CSS comments with spaces/newlines so line offsets stay exact. */
function stripCssCommentsPreserveLines(css) {
	return css.replace(/\/\*[\s\S]*?\*\//g, (comment) =>
		comment.replace(/[^\n]/g, " "),
	);
}

/** Extract multi-line CSS declarations (`prop: value;`) with exact start lines. */
function extractDeclarations(css, startLine) {
	const clean = stripCssCommentsPreserveLines(css);
	const declarations = [];
	const re = /([a-z-]+)\s*:\s*([^;{}]+);/gi;
	let match;
	while ((match = re.exec(clean)) !== null) {
		const lineOffset = clean.slice(0, match.index).split("\n").length - 1;
		declarations.push({
			prop: match[1].toLowerCase(),
			value: match[2].replace(/\s+/g, " ").trim(),
			line: startLine + lineOffset,
		});
	}
	return declarations;
}

const errors = [];

for (const absPath of walk(SRC_DIR)) {
	const relPath = path.relative(ROOT, absPath).replace(/\\/g, "/");
	const content = fs.readFileSync(absPath, "utf8");

	if (content.includes("@apply")) {
		errors.push(`${relPath}: "@apply" is forbidden; use CSS tokens or markup utilities`);
	}
	if (
		relPath.startsWith("src/styles/") &&
		relPath.endsWith(".css") &&
		content.includes(":global(")
	) {
		errors.push(`${relPath}: ":global(...)" is invalid inside plain .css files`);
	}

	if (TOKEN_FILES.has(relPath)) continue;

	for (const block of extractCssBlocks(relPath, content)) {
		for (const decl of extractDeclarations(block.css, block.startLine)) {
			const { prop, value, line } = decl;

			// 1. Forbid hardcoded pixel border-radius (allow 0 or var(--radius*))
			if (
				prop === "border-radius" &&
				!/^(?:0(?:px)?(?:\s+0(?:px)?)*|var\(--radius[^)]*\)(?:\s+var\(--radius[^)]*\))*|inherit|initial|unset)$/i.test(
					value,
				) &&
				/\d+(?:\.\d+)?px\b/i.test(value)
			) {
				errors.push(
					`${relPath}:${line}: Hardcoded pixel border-radius (${value}); use var(--radius-sharp) or var(--radius*)`,
				);
			}

			// 2. Forbid hardcoded hsl() / hsla() colors outside token files
			if (/\bhsla?\(/i.test(value)) {
				errors.push(
					`${relPath}:${line}: Hardcoded HSL color in "${prop}: ${value}"; define a token in src/styles/theme.css`,
				);
			}

			// 3. Forbid hardcoded hex colors outside token files (allow #000/#0000 inside CSS mask-image)
			const isMaskProp = prop === "mask-image" || prop === "-webkit-mask-image";
			const hexMatches = value.match(/#[0-9a-f]{3,8}\b/gi) || [];
			const forbiddenHexes = isMaskProp
				? hexMatches.filter((h) => !/^#(?:000|0000|000000|00000000)$/i.test(h))
				: hexMatches;

			if (forbiddenHexes.length > 0) {
				errors.push(
					`${relPath}:${line}: Hardcoded hex color (${forbiddenHexes.join(", ")}) in "${prop}"; use a token from src/styles/theme.css`,
				);
			}

			// 4. Forbid non-design-system font-family declarations outside token files
			if (
				prop === "font-family" &&
				!/^(?:var\(--font-(?:heading|body|mono)\)(?:\s*!important)?|inherit(?:\s*!important)?)$/i.test(
					value,
				)
			) {
				errors.push(
					`${relPath}:${line}: Non-standard font-family (${value}); use var(--font-heading), var(--font-body), or var(--font-mono)`,
				);
			}
		}
	}
}

if (errors.length > 0) {
	console.error("Style lint failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
	process.exit(1);
}

console.log(
	"Style lint passed: 0 hardcoded radius, hex, HSL, or non-standard font violations across all CSS & Astro <style> blocks.",
);
