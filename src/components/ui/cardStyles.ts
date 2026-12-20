export const cardClass =
	"relative flex min-w-0 flex-col border border-solid border-border bg-surface shadow-card transition-[border-color,box-shadow,translate]";

export const mediaClass =
	"relative block w-full overflow-hidden bg-fill [&_picture]:absolute [&_picture]:inset-0 [&_picture]:block [&_picture]:size-full [&_img]:absolute [&_img]:inset-0 [&_img]:block [&_img]:size-full [&_img]:max-h-none [&_img]:max-w-none [&_img]:object-cover [&_img]:transition-[scale] [&_img]:duration-500 [&_img]:ease-out";

export const cardGrid =
	"grid grid-cols-3 gap-6 [@media(max-width:1024px)]:grid-cols-2 [@media(max-width:680px)]:grid-cols-1";

export const fiveCardGrid =
	"grid grid-cols-6 gap-6 [@media(max-width:1024px)]:grid-cols-2 [@media(max-width:680px)]:grid-cols-1 [@media_not_all_and_(max-width:1024px)]:[&>*]:col-span-2 [@media_not_all_and_(max-width:1024px)]:[&>:nth-child(-n+2)]:col-span-3";

export const galleryStyles = {
	trigger:
		"group/gallery relative block size-full cursor-pointer border-0 bg-transparent p-0 text-start text-on-charcoal [font:inherit] focus-visible:rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
	media:
		"absolute inset-0 block size-full [&_:is(picture,img)]:block [&_:is(picture,img)]:size-full [&_:is(picture,img)]:max-h-none [&_:is(picture,img)]:max-w-none [&_:is(picture,img)]:object-cover [&_:is(picture,img)]:object-[center_25%] motion-safe:[&_img]:transition-transform motion-safe:[&_img]:duration-[620ms] motion-safe:[&_img]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/gallery:[&_img]:scale-[1.06] motion-safe:group-focus-visible/gallery:[&_img]:scale-[1.06]",
	scrim:
		"pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(var(--overlay-navy-rgb)/0.22),transparent_38%,rgb(var(--overlay-navy-rgb)/0.55)_70%,rgb(var(--overlay-navy-rgb)/0.88))]",
	expand:
		"ms-auto grid size-[2.1rem] place-items-center rounded-full border border-solid border-white/25 bg-[rgb(var(--overlay-navy-rgb)/0.76)] text-on-charcoal opacity-0 backdrop-blur motion-safe:translate-y-1 motion-safe:scale-[0.92] motion-safe:transition-[opacity,transform,background-color] motion-safe:duration-[260ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/gallery:transform-none group-hover/gallery:border-[var(--on-charcoal-accent-border-soft)] group-hover/gallery:bg-brand-fixed group-hover/gallery:opacity-100 group-focus-visible/gallery:transform-none group-focus-visible/gallery:border-[var(--on-charcoal-accent-border-soft)] group-focus-visible/gallery:bg-brand-fixed group-focus-visible/gallery:opacity-100 [@media(hover:none)]:transform-none [@media(hover:none)]:opacity-90",
	dialog:
		"m-auto max-h-[90dvh] w-[min(92vw,56rem)] max-w-none overflow-hidden rounded-xl border border-solid border-border-strong bg-surface p-0 text-ink shadow-lg open:grid [&:modal]:overscroll-contain backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-[rgb(var(--overlay-navy-rgb)/0.82)] backdrop:backdrop-blur-sm",
};
