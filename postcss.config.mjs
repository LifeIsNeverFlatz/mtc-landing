import { fileURLToPath } from "node:url";
import autoprefixer from "autoprefixer";
import postcss from "postcss";
import tailwindcss from "tailwindcss";

const sourceDir = fileURLToPath(new URL("./src/", import.meta.url));
const prefixes = postcss([autoprefixer()]);
const utilities = postcss([tailwindcss(), autoprefixer()]);

export default {
  plugins: [{
    postcssPlugin: "mtc-site-css",
    async Once(root, { result }) {
      const file = root.source?.input.file?.split("?")[0];
      if (!file?.startsWith(sourceDir)) return;

      // EmDash ships its own CSS layers; Tailwind v3 must only see our entry.
      const processor = file === `${sourceDir}styles/tailwind.css` ? utilities : prefixes;
      const { messages } = await processor.process(root, { ...result.opts, map: false });
      result.messages.push(...messages);
    },
  }],
};
