export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    // Only register the service worker in production builds.
    // In dev mode, service workers interfere with Vite's Hot Module Replacement (HMR) WebSocket and token auth.
    if (import.meta.env.PROD) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('FlowDo Service Worker registered successfully:', registration.scope);
          })
          .catch((error) => {
            console.error('Service Worker registration failed:', error);
          });
      });
    } else {
      // In development mode, automatically unregister any previously active service workers
      // to guarantee clean Vite HMR and fast refresh without WebSocket conflicts.
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
          console.log('Cleaned up previous Service Worker for development mode');
        }
      });
    }
  }
}
