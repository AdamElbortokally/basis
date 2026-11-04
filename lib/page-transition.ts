// Page-to-page transitions. Every internal link on Basis is a plain <a>, so each click loads a whole new page.
// The browser's cross-document View Transitions (`@view-transition` in app/globals.css) animate that load, so
// no click handler is needed and a browser without support just navigates as before. The script below only
// decides when to skip the effect and which way to move. Nothing is stored; it reads `basis-lite` (the home
// tour's existing Lite switch) and never writes. See "Page transitions" in CLAUDE.md.

export interface TransitionInput {
  /** Pathname of the page being left and of the page being opened. */
  from: string;
  to: string;
  /** Navigation API type: push (link click), traverse (back/forward), replace, reload. */
  navType: string;
  /** History positions, when the browser reports them (traverse only). */
  fromIndex?: number;
  toIndex?: number;
  reducedMotion: boolean;
  /** Raw `basis-lite` value ("1", "0" or null) and device hints, matching the home tour's own Lite default. */
  stored: string | null;
  memory?: number;
  cores?: number;
  saveData?: boolean;
}

export interface TransitionPlan {
  run: boolean;
  dir: "forward" | "back";
}

/**
 * Whether to animate a navigation and which way. Pure and self-contained: it is also serialised into an
 * inline script (PAGE_TRANSITION_INIT), so it must not use anything outside its own body.
 */
export function planTransition(i: TransitionInput): TransitionPlan {
  const norm = (p: string) => (p.length > 1 && p.charAt(p.length - 1) === "/" ? p.slice(0, -1) : p);
  const from = norm(i.from);
  const to = norm(i.to);
  const isAr = (p: string) => p === "/ar" || p.indexOf("/ar/") === 0;
  const last = to.slice(to.lastIndexOf("/") + 1);
  const isFile = last.indexOf(".") > -1 && !/\.html?$/.test(last); // feed.xml, phones.json, images: not pages
  const lowEnd = !!((i.memory && i.memory <= 4) || (i.cores && i.cores <= 4) || i.saveData);
  const lite = i.stored === "1" || (i.stored === null && lowEnd);
  const back = i.navType === "traverse" && typeof i.fromIndex === "number" && typeof i.toIndex === "number" && i.toIndex < i.fromIndex;
  const run =
    !i.reducedMotion &&
    !lite &&
    (i.navType === "push" || i.navType === "traverse") &&
    from !== to &&
    isAr(from) === isAr(to) && // English <-> Arabic flips the whole page direction: plain load
    !isFile;
  return { run, dir: back ? "back" : "forward" };
}

// Runs in <head> before first paint so `pagereveal` is not missed. Each step is in try/catch: any doubt
// means no effect, never a broken navigation.
export const PAGE_TRANSITION_INIT = `(function(){var plan=${planTransition.toString()};
function lite(){try{return localStorage.getItem("basis-lite")}catch(e){return null}}
function input(a){var n=navigator,fi,ti;try{fi=a.from&&a.from.index;ti=a.entry&&a.entry.index}catch(e){}
return {from:new URL(a.from.url).pathname,to:new URL(a.entry.url).pathname,navType:a.navigationType,fromIndex:fi,toIndex:ti,
reducedMotion:matchMedia("(prefers-reduced-motion: reduce)").matches,stored:lite(),memory:n.deviceMemory,cores:n.hardwareConcurrency,saveData:!!(n.connection&&n.connection.saveData)}}
addEventListener("pageswap",function(e){try{if(e.viewTransition){e.viewTransition.ready.catch(function(){});e.viewTransition.finished.catch(function(){})}if(e.viewTransition&&e.activation&&!plan(input(e.activation)).run)e.viewTransition.skipTransition()}catch(x){}});
addEventListener("pagereveal",function(e){try{var vt=e.viewTransition;if(!vt)return;vt.ready.catch(function(){});vt.updateCallbackDone.catch(function(){});var p=plan(input(navigation.activation));
if(!p.run){vt.skipTransition();return}
var d=document.documentElement;d.dataset.vt=p.dir;window.__basisVT=vt.finished;
vt.finished.then(function(){delete d.dataset.vt},function(){delete d.dataset.vt})}catch(x){try{e.viewTransition.skipTransition()}catch(y){}}});
})()`;
