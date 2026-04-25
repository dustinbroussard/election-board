import React from 'react';
import { HardDriveDownload } from 'lucide-react';

interface InstallBannerProps {
  installPrompt: {
    canPromptInstall: boolean;
    dismissPrompt: () => void;
  };
  handleInstall: () => void;
}

export function InstallBanner({ installPrompt, handleInstall }: InstallBannerProps) {
  if (!installPrompt.canPromptInstall) return null;

  return (
    <section className="install-banner" aria-label="Install app banner">
      <div className="install-copy">
        <div className="install-icon-shell">
          <HardDriveDownload size={20} />
        </div>
        <div>
          <p className="eyebrow">Install App</p>
          <h2>Add Projection Desk to your home screen</h2>
          <p className="panel-meta">
            Launch it in standalone mode, keep the board cached offline, and wrap it into an APK
            later without changing the app structure.
          </p>
        </div>
      </div>

      <div className="install-actions">
        <button className="primary-button" onClick={handleInstall}>
          Install now
        </button>
        <button className="ghost-button" onClick={installPrompt.dismissPrompt}>
          Not now
        </button>
      </div>
    </section>
  );
}
