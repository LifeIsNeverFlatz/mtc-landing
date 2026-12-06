# Taste

## Design

- Prefers partner/client logos shown as bare transparent PNGs without a background chip, plate, or box. Confidence: 0.6

## Workflow

- Expects written deliverables (analysis docs, reports) to be exhaustive and factually exact — every figure, count, and quotation verified against the source before delivery, with no approximations or left-in mistakes. Confidence: 0.7
- When merging project requirements (AGENTS.md, CLAUDE.md, README.md, brand tokens) with a reference/taste analysis, treats the requirements as highest priority and the analysis as input only for *how* things look and move: client branding (content, primary color, fonts) may never be overridden by the reference's palette, fonts, or layout ideas. Confidence: 0.7

## Branding

- MTC Internasional's brand color is mandatory and tokenized: `--primary: 217.5 57.8% 32.5%` (HSL triplet, space-separated, #234783 "MTC Royal Blue"), with `--primary-hover: 217.5 57.8% 25.5%`, `--primary-dark: 217.5 78% 72%`, `--primary-dark-hover: 217.5 82% 79%`, mapped to `--color-brand` / `--color-brand-hover` / `--color-on-brand`. Never use a red/crimson accent or any second accent outside hue 217.5. Confidence: 0.85
