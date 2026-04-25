import { useEffect, useState } from 'react';
import { isStandaloneMode } from '../pwa';

const INSTALL_PROMPT_SESSION_KEY = 'offline-election-board:install-prompt-response';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    typeof window === 'undefined' ? false : isStandaloneMode(),
  );
  const [sessionResponse, setSessionResponse] = useState(() => {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(INSTALL_PROMPT_SESSION_KEY);
  });

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');

    function syncInstalled() {
      const installed = isStandaloneMode();
      setIsInstalled(installed);
      if (installed) {
        setDeferredPrompt(null);
        window.sessionStorage.setItem(INSTALL_PROMPT_SESSION_KEY, 'accepted');
        setSessionResponse('accepted');
      }
    }

    function handleBeforeInstallPrompt(event: Event) {
      const promptEvent = event as BeforeInstallPromptEvent;
      promptEvent.preventDefault();
      syncInstalled();
      if (isStandaloneMode()) return;
      setDeferredPrompt(promptEvent);
    }

    function handleAppInstalled() {
      syncInstalled();
    }

    syncInstalled();
    media.addEventListener('change', syncInstalled);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      media.removeEventListener('change', syncInstalled);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  function suppressForSession(value: string) {
    window.sessionStorage.setItem(INSTALL_PROMPT_SESSION_KEY, value);
    setSessionResponse(value);
  }

  async function promptToInstall() {
    if (!deferredPrompt) return null;

    const promptEvent = deferredPrompt;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    suppressForSession(choice.outcome === 'accepted' ? 'accepted' : 'dismissed');

    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
    }

    setDeferredPrompt(null);
    return choice;
  }

  function dismissPrompt() {
    suppressForSession('dismissed');
  }

  return {
    canPromptInstall: Boolean(deferredPrompt) && !isInstalled && !sessionResponse,
    isInstalled,
    promptToInstall,
    dismissPrompt,
  };
}
