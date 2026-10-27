/**
 * Address of a file in public/data/, worked out from where the page's own scripts load (/_next/… normally,
 * …/nx/… in the portable build), so the file is found on any host or sub-path. Browser only.
 */
export function dataUrl(file: string) {
  const script = [...document.querySelectorAll<HTMLScriptElement>("script[src]")].find((s) => /\/(_next|nx)\//.test(s.src));
  const root = script ? `${script.src.split(/\/(?:_next|nx)\//)[0]}/` : `${location.origin}/`;
  return `${root}data/${file}`;
}
