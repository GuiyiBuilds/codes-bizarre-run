// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>;
// the platform ships no stylesheet of its own, so the site's look is this
// recipe and the styles its engineer writes. Rules that fetch, execute or
// cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#14110e;--surface:#241c16;--text:#f4efe6;--accent:#e2b657;--secondary:#d4537e;--headingFont:'Fraunces',Georgia,serif;--font:'Source Sans 3',sans-serif;}html,body{background:var(--background);color:var(--text);font-family:var(--font);}a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}@media(prefers-reduced-motion:reduce){*{transition:none!important;}}";
