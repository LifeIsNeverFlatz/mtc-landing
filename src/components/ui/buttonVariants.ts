import { cva, type VariantProps } from "class-variance-authority";

const base = "inline-flex items-center justify-center whitespace-nowrap no-underline hover:no-underline motion-reduce:transition-none";

export const buttonVariants = cva([
	base,
	"cursor-pointer font-body leading-none transition-[background-color,border-color,color,scale,box-shadow] duration-150 ease-out",
	"[&_svg]:size-4 [&_svg]:shrink-0",
], {
	variants: {
		variant: {
			primary: "border border-solid border-transparent bg-brand text-on-brand hover:bg-brand-hover",
			outline: "border border-solid border-border-strong bg-transparent text-ink hover:border-brand hover:bg-brand hover:text-on-brand",
			"outline-light": "border border-solid border-white/[0.45] bg-transparent text-on-charcoal hover:border-on-charcoal hover:bg-on-charcoal hover:text-surface-charcoal-deep",
			ghost: "gap-2 rounded-full border-0 bg-surface font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-border),var(--shadow-sm)] hover:shadow-[inset_0_0_0_1px_var(--color-border-strong),var(--shadow-sm)] active:[scale:0.96]",
		},
		size: {
			md: "min-h-[2.9rem] px-[1.45rem] py-[0.7rem] text-sm",
			sm: "min-h-9 px-4 py-[0.45rem] text-xs",
			pill: "min-h-10 px-5 py-2 text-sm",
			icon: "size-[2.125rem] min-h-0 p-0 text-sm",
			search: "min-h-0 px-[1.45rem] py-[0.7rem] text-sm",
		},
	},
	compoundVariants: [{
		variant: ["primary", "outline", "outline-light"],
		class: "gap-[0.6rem] rounded-sharp font-semibold tracking-[0.02em] active:[scale:0.98] [&_svg]:transition-[translate] hover:[&_svg]:[translate:3px_0]",
	}],
	defaultVariants: { variant: "primary", size: "md" },
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export const groupButtonVariants = cva([
	base,
	"group gap-2 border-solid font-body text-sm font-semibold leading-none transition-[background-color,border-color,color,transform] duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
], {
	variants: {
		color: {
			brand: "border-brand bg-brand text-on-brand hover:border-brand-hover hover:bg-brand-hover hover:text-on-brand",
			dark: "border-surface-charcoal bg-surface-charcoal-deep text-on-charcoal hover:bg-surface-charcoal hover:text-on-charcoal",
			outline: "border-border-strong bg-surface text-ink hover:border-brand hover:text-brand",
			"outline-light": "border-[color-mix(in_srgb,var(--on-charcoal)_38%,transparent)] bg-[color-mix(in_srgb,var(--on-charcoal)_6%,transparent)] text-on-charcoal hover:border-on-charcoal hover:bg-[color-mix(in_srgb,var(--on-charcoal)_15%,transparent)] focus-visible:outline-on-charcoal",
			link: "min-h-0 rounded-none border-0 border-b border-border-strong bg-transparent px-0 py-1 text-ink hover:border-brand hover:text-brand",
		},
		stack: { true: "w-full sm:w-auto" },
	},
	compoundVariants: [
		{ color: ["brand", "dark", "outline", "outline-light"], class: "min-h-11 rounded-full border px-[1.4rem] py-[0.6rem]" },

		{ color: ["brand", "dark", "outline", "link"], class: "focus-visible:outline-brand" },
	],
});

export const filterButtonClass = [
	"relative z-[1] shrink-0 whitespace-nowrap snap-start cursor-pointer rounded-none border-0 border-b-2 border-solid border-transparent bg-transparent px-0 pb-3 pt-2 font-body text-sm font-medium tabular-nums text-ink-secondary no-underline transition-colors hover:border-border-strong hover:text-ink hover:no-underline aria-pressed:border-brand aria-pressed:font-semibold aria-pressed:text-brand aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand forced-colors:aria-pressed:border forced-colors:aria-[current=page]:border forced-colors:aria-pressed:border-[CanvasText] forced-colors:aria-[current=page]:border-[CanvasText]",
	"[.bg-surface-charcoal_&]:text-on-charcoal-muted [.bg-surface-charcoal_&]:hover:border-b-white/55 [.bg-surface-charcoal_&]:hover:text-on-charcoal [.bg-surface-charcoal_&]:focus-visible:outline [.bg-surface-charcoal_&]:focus-visible:outline-[0.125rem] [.bg-surface-charcoal_&]:focus-visible:outline-on-charcoal [.bg-surface-charcoal_&]:focus-visible:outline-offset-[0.125rem]",
	"[.bg-surface-charcoal_&]:aria-pressed:border-b-on-charcoal [.bg-surface-charcoal_&]:aria-pressed:text-on-charcoal [.bg-surface-charcoal_&]:aria-[current=page]:border-b-on-charcoal [.bg-surface-charcoal_&]:aria-[current=page]:text-on-charcoal",
	"[.bg-surface-charcoal_&]:forced-colors:border [.bg-surface-charcoal_&]:forced-colors:border-[ButtonText] [.bg-surface-charcoal_&]:forced-colors:bg-[ButtonFace] [.bg-surface-charcoal_&]:forced-colors:text-[ButtonText]",
	"[.bg-surface-charcoal_&]:forced-colors:[&:is([aria-pressed=true],[aria-current=page])]:border-2 [.bg-surface-charcoal_&]:forced-colors:[&:is([aria-pressed=true],[aria-current=page])]:border-[Highlight] [.bg-surface-charcoal_&]:forced-colors:[&:is([aria-pressed=true],[aria-current=page])]:bg-[Highlight] [.bg-surface-charcoal_&]:forced-colors:[&:is([aria-pressed=true],[aria-current=page])]:text-[HighlightText]",
].join(" ");

export const textLinkClass = "inline-flex items-center gap-[0.45rem] whitespace-nowrap border-0 border-b-[1.5px] border-solid border-brand pb-0.5 text-sm font-semibold text-ink no-underline transition-[color,gap] hover:gap-[0.65rem] hover:text-brand [.bg-surface-charcoal_&]:text-on-charcoal [.bg-surface-charcoal_&]:border-[color:var(--on-charcoal-link)] [.bg-surface-charcoal_&]:hover:text-[color:var(--on-charcoal-link)] hover:no-underline [&_svg]:size-[15px] [&_svg]:shrink-0";
