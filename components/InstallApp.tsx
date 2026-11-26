"use client";

import { t } from "../lib/i18n.ts";
import { useInstall } from "../lib/install.ts";
import { useLocale } from "../lib/locale.tsx";

/**
 * "Install Basis" in the side menu: the browser's own install dialog where it offers one, the Add to Home
 * Screen steps on iPhone and iPad, and nothing once Basis is installed or where browsers can't install it.
 * Renders nothing on the server, so pages without JavaScript don't show a button that can't work.
 */
export function InstallApp() {
  const locale = useLocale();
  const { way, install } = useInstall();
  if (way === "prompt")
    return (
      <button type="button" className="install-app" onClick={() => void install()}>
        {t(locale, "Install Basis as an app")}
      </button>
    );
  if (way === "ios")
    return (
      <p className="install-app install-ios">
        <b>{t(locale, "Install Basis as an app")}</b>
        {t(locale, "In Safari, tap Share, then Add to Home Screen. Price-drop notifications on iPhone work only from the Home Screen app.")}
      </p>
    );
  return null;
}
