import React, { useState, useEffect } from 'react';
import { SparklesIcon, CloseIcon } from './Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if dismissed previously in this session
    const previouslyDismissed = sessionStorage.getItem('flowdo_install_dismissed');
    if (previouslyDismissed) {
      setIsDismissed(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!isDismissed) {
        setIsVisible(true);
      }
    };

    const handleAppInstalled = () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isDismissed]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    sessionStorage.setItem('flowdo_install_dismissed', 'true');
  };

  if (!isVisible || !deferredPrompt) {
    return null;
  }

  return (
    <div className="install-pwa-banner" role="banner">
      <div className="install-banner-content">
        <div className="install-icon-wrapper">
          <SparklesIcon size={18} />
        </div>
        <div className="install-text-group">
          <span className="install-title">Install FlowDo App</span>
          <span className="install-subtitle">Add to your Home Screen for instant offline access</span>
        </div>
      </div>

      <div className="install-banner-actions">
        <button
          type="button"
          className="install-btn-primary"
          onClick={handleInstallClick}
        >
          Install
        </button>
        <button
          type="button"
          className="install-btn-close"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
        >
          <CloseIcon size={16} />
        </button>
      </div>
    </div>
  );
};
