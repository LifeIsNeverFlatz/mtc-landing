/** @type {import('tailwindcss').Config} */
export default {
  content: { relative: true, files: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'] },
  prefix: 'tw-',
  corePlugins: { preflight: false },
};
