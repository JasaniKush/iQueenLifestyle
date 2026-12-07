declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export function trackWholesaleEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params || {});
  } catch {
    // Non-blocking analytics call
  }
}
