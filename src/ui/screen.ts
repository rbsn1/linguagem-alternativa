/**
 * screen.ts — Tela cheia e "manter a tela ligada" (Wake Lock).
 *
 * Wake Lock só existe em contexto seguro (HTTPS, localhost ou app instalado);
 * pelo IP da rede local em http ele não está disponível.
 */

export interface ScreenControls {
  wakeLockSupported: boolean;
  fullscreenSupported: boolean;
  /** Liga/desliga o Wake Lock; retorna false se não conseguiu ligar. */
  setKeepAwake(on: boolean): Promise<boolean>;
  toggleFullscreen(): void;
}

export function createScreenControls(): ScreenControls {
  const wakeLockSupported = 'wakeLock' in navigator;
  let sentinel: WakeLockSentinel | null = null;
  let wanted = false;

  async function acquire(): Promise<boolean> {
    if (!wakeLockSupported) return false;
    try {
      sentinel = await navigator.wakeLock.request('screen');
      return true;
    } catch {
      return false;
    }
  }

  // O navegador solta o Wake Lock quando o app vai para segundo plano; pede de novo na volta.
  document.addEventListener('visibilitychange', () => {
    if (wanted && document.visibilityState === 'visible') void acquire();
  });

  return {
    wakeLockSupported,
    fullscreenSupported: document.fullscreenEnabled === true,
    async setKeepAwake(on) {
      wanted = on;
      if (on) return acquire();
      await sentinel?.release().catch(() => undefined);
      sentinel = null;
      return true;
    },
    toggleFullscreen() {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen().catch(() => undefined);
    },
  };
}
