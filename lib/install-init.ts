// Inlined in <head> by components/SiteShell.tsx (see lib/install.ts): keeps the browser's install offer
// (`beforeinstallprompt`) for the menu's "Install Basis" button, and clears it once the app is installed.
export const INSTALL_INIT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__basisInstall=e;dispatchEvent(new Event("basis-install"))});addEventListener("appinstalled",function(){window.__basisInstall=null;dispatchEvent(new Event("basis-install"))});`;
