import { useEffect, useState } from "react";

/** True while the app-install popup is open, so floating buttons can step aside. */
export const useInstallPopupOpen = () => {
  const [open, setOpen] = useState(
    () => typeof window !== "undefined" && (window as any).__installPopupOpen === true
  );
  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onClose = () => setOpen(false);
    window.addEventListener("install-popup-open", onOpen);
    window.addEventListener("install-popup-close", onClose);
    return () => {
      window.removeEventListener("install-popup-open", onOpen);
      window.removeEventListener("install-popup-close", onClose);
    };
  }, []);
  return open;
};
