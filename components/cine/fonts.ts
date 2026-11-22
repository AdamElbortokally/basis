import { mono } from "../site-fonts.ts";

// The landing page uses the site's own faces: IBM Plex Serif for display, Plex Sans for text (the --font-serif and
// --font-sans variables set by the root layout, which on Arabic pages are Noto Naskh Arabic and IBM Plex Sans Arabic)
// and Plex Mono for labels. The tour keeps its character through size, weight and spacing (components/cine/cine.css),
// not through extra typefaces, so the hand-off from the tour to the rest of the page no longer changes face.
export const CINE_FONTS = mono.variable;
