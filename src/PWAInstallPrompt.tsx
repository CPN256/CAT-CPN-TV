import { useEffect, useState } from 'react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function PWAInstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const isIosDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIos(isIosDevice);
    if (isStandalone) return;

    const dismissed = window.sessionStorage.getItem('catcpntv-install-dismissed') === '1';
    if (!dismissed && isIosDevice) setVisible(true);

    const handlePrompt = (event: Event) => {
      event.preventDefault();
      if (!dismissed) {
        setInstallEvent(event as InstallPromptEvent);
        setVisible(true);
      }
    };
    const handleInstalled = () => {
      setVisible(false);
      setInstallEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') setVisible(false);
    setInstallEvent(null);
  };

  const dismiss = () => {
    setVisible(false);
    window.sessionStorage.setItem('catcpntv-install-dismissed', '1');
  };

  if (!visible) return null;

  return (
    <aside role="dialog" aria-label="Install CAT CPN TV" style={{
      position: 'fixed', zIndex: 10000, left: 16, right: 16, bottom: 'max(16px, env(safe-area-inset-bottom))',
      maxWidth: 480, margin: '0 auto', padding: '14px 16px', display: 'flex', alignItems: 'center',
      gap: 12, color: '#fff', background: '#151519', border: '1px solid #38383f',
      borderRadius: 16, boxShadow: '0 12px 40px rgba(0,0,0,.45)', fontFamily: 'inherit'
    }}>
      <img src="/cat-cpn-tv-app-icon.svg" alt="" width="44" height="44" style={{ borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: 14 }}>Get CAT CPN TV on your device</strong>
        <span style={{ display: 'block', color: '#c4c4ca', fontSize: 12, lineHeight: 1.4, marginTop: 3 }}>
          {ios ? 'Tap Share, then choose “Add to Home Screen”.' : 'Install the app for quick access from your home screen.'}
        </span>
      </div>
      {installEvent && <button type="button" onClick={install} style={{ border: 0, borderRadius: 999, padding: '10px 14px', color: '#fff', background: '#14532D', fontWeight: 700, whiteSpace: 'nowrap' }}>Install</button>}
      <button type="button" onClick={dismiss} aria-label="Dismiss install message" style={{ border: 0, padding: 6, color: '#aaa', background: 'transparent', fontSize: 20, lineHeight: 1 }}>×</button>
    </aside>
  );
}