import { RoutePage } from '../types/gestio';

export type BrowserPushPermission = NotificationPermission | 'unsupported';

export function isPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getBrowserPushPermission(): BrowserPushPermission {
  if (!isPushSupported()) return 'unsupported';
  return Notification.permission;
}

export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return reg;
  } catch {
    return null;
  }
}

export async function requestBrowserPushPermission(): Promise<BrowserPushPermission> {
  if (!isPushSupported()) return 'unsupported';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function playNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Gentle dual-tone chime
    const playNote = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playNote(783.99, 0, 0.22, 0.08); // G5
    playNote(1046.5, 0.1, 0.32, 0.07); // C6

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

export async function showBrowserPushNotification(payload: {
  title: string;
  body: string;
  tag?: string;
  targetPage?: RoutePage;
  targetClientId?: string;
  onClickFallback?: () => void;
}): Promise<boolean> {
  if (!isPushSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body: payload.body,
    icon: '/gestio-icon.svg',
    badge: '/gestio-icon.svg',
    tag: payload.tag || `gestio-${Date.now()}`,
    data: {
      targetPage: payload.targetPage || 'dashboard',
      targetClientId: payload.targetClientId || null,
    },
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration('/');
      if (registration && 'showNotification' in registration) {
        await registration.showNotification(payload.title, options);
        return true;
      }
    }
  } catch {
    // Fall back to direct Notification API
  }

  try {
    const notif = new Notification(payload.title, options);
    notif.onclick = () => {
      window.focus();
      payload.onClickFallback?.();
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}
