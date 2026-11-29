export const CLICK_SPARKLE_EVENT = 'tbgm-click-sparkle';

export interface ClickSparkleEventDetail {
  x: number;
  y: number;
  variant?: 'default' | 'gold' | 'boost';
}

export function triggerClickSparkleAt(
  x: number,
  y: number,
  variant: 'default' | 'gold' | 'boost' = 'default'
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ClickSparkleEventDetail>(CLICK_SPARKLE_EVENT, {
      detail: { x, y, variant },
    })
  );
}
