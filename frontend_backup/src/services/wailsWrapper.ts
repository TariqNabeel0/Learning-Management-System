// Wrapper to handle Wails runtime availability

const checkWailsRuntime = () => {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const win = window as any;
  return !!(win.go && win.go.main && win.go.main.App);
};

export const wailsReady = () => {
  return new Promise<void>((resolve) => {
    if (checkWailsRuntime()) {
      resolve();
      return;
    }

    // Check if we're in a development environment (browser)
    if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
      console.warn('Running in browser mode. Wails functions will not be available.');
      resolve();
      return;
    }

    // Wait for Wails runtime to be available
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds
    
    const checkInterval = setInterval(() => {
      attempts++;
      
      if (checkWailsRuntime()) {
        clearInterval(checkInterval);
        resolve();
      } else if (attempts >= maxAttempts) {
        clearInterval(checkInterval);
        console.error('Wails runtime not available. Make sure you are running the app through Wails.');
        resolve(); // Resolve anyway to prevent hanging
      }
    }, 100);
  });
};

// Safe wrapper for Wails calls
export const safeWailsCall = async <T>(
  call: () => Promise<T>,
  fallback?: T
): Promise<T> => {
  try {
    await wailsReady();
    
    if (!checkWailsRuntime()) {
      console.error('Wails runtime not available');
      if (fallback !== undefined) {
        return fallback;
      }
      throw new Error('Wails runtime not available. Please run the app through "wails dev" or "wails build".');
    }
    
    return await call();
  } catch (error) {
    console.error('Wails call failed:', error);
    if (fallback !== undefined) {
      return fallback;
    }
    throw error;
  }
};