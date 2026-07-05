import { useEffect, useState, useCallback } from 'react';

/**
 * useInstallPrompt — menangkap event `beforeinstallprompt` (PWA installable)
 * lalu menyediakan aksi untuk memunculkan dialog install.
 * @returns {{canInstall, installed, promptInstall}}
 */
export function useInstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    // Sudah ter-install (mode standalone)?
    if (window.matchMedia?.('(display-mode: standalone)').matches) setInstalled(true);

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return false;
    deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    return choice?.outcome === 'accepted';
  }, [deferred]);

  return { canInstall: !!deferred && !installed, installed, promptInstall };
}

export default useInstallPrompt;
