"use client";

import { useOnline } from "./online";

/** ARCH-35 */
export function OfflineBar() {
  if (useOnline()) return null;
  return (
    <div className="banner offline" role="status" id="offline-bar">
      <div className="banner-body">
        <p>
          You are offline. You can read this page. Rolling, saving and other pages work again once
          you are back.
        </p>
      </div>
    </div>
  );
}
