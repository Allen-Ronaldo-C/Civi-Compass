import { useState, useEffect, useCallback } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  isSlow: boolean;
  connectionType?: string;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

export function useNetworkStatus() {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isSlow: false,
  });

  const updateNetworkStatus = useCallback(() => {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    const isOnline = navigator.onLine;
    let isSlow = false;
    let connectionType: string | undefined;
    let effectiveType: string | undefined;
    let downlink: number | undefined;
    let rtt: number | undefined;
    let saveData: boolean | undefined;

    if (connection) {
      effectiveType = connection.effectiveType;
      downlink = connection.downlink;
      rtt = connection.rtt;
      saveData = connection.saveData;
      connectionType = connection.type;

      // Consider slow if:
      // - Effective type is 'slow-2g', '2g', or '3g'
      // - Downlink is less than 1.5 Mbps
      // - RTT is more than 1000ms
      // - Save data mode is enabled
      isSlow = effectiveType ? ['slow-2g', '2g', '3g'].includes(effectiveType) :
               (downlink !== undefined && downlink < 1.5) ||
               (rtt !== undefined && rtt > 1000) ||
               saveData === true;
    }

    setNetworkStatus({
      isOnline,
      isSlow,
      connectionType,
      effectiveType,
      downlink,
      rtt,
      saveData,
    });
  }, []);

  useEffect(() => {
    // Initial status
    updateNetworkStatus();

    // Listen for online/offline events
    const handleOnline = () => {
      console.log('Network connection restored');
      updateNetworkStatus();
    };

    const handleOffline = () => {
      console.log('Network connection lost');
      updateNetworkStatus();
    };

    // Listen for connection changes
    const handleConnectionChange = () => {
      updateNetworkStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;
    
    if (connection) {
      connection.addEventListener('change', handleConnectionChange);
    }

    // Periodic status check (every 30 seconds)
    const interval = setInterval(updateNetworkStatus, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      
      if (connection) {
        connection.removeEventListener('change', handleConnectionChange);
      }
      
      clearInterval(interval);
    };
  }, [updateNetworkStatus]);

  return networkStatus;
}


export function useRetryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
    shouldRetry?: (error: any) => boolean;
  } = {}
) {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    maxDelay = 10000,
    backoffFactor = 2,
    shouldRetry = (error) => {
      // Retry on network errors and 5xx server errors
      return error.name === 'TypeError' || 
             (error.status >= 500 && error.status < 600) ||
             error.code === 'NETWORK_ERROR' ||
             error.code === 'TIMEOUT';
    }
  } = options;

  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: Error | null;
    retryCount: number;
  }>({
    data: null,
    loading: false,
    error: null,
    retryCount: 0,
  });

  const execute = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const result = await fn();
        setState({
          data: result,
          loading: false,
          error: null,
          retryCount: attempt,
        });
        return result;
      } catch (error) {
        console.error(`Attempt ${attempt + 1} failed:`, error);

        if (attempt === maxRetries || !shouldRetry(error)) {
          setState({
            data: null,
            loading: false,
            error: error as Error,
            retryCount: attempt,
          });
          throw error;
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
          baseDelay * Math.pow(backoffFactor, attempt),
          maxDelay
        );

        // Add jitter to prevent thundering herd
        const jitter = delay * 0.1 * Math.random();
        const totalDelay = delay + jitter;

        console.log(`Retrying in ${totalDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, totalDelay));
      }
    }
  }, [fn, maxRetries, baseDelay, maxDelay, backoffFactor, shouldRetry]);

  const reset = useCallback(() => {
    setState({
      data: null,
      loading: false,
      error: null,
      retryCount: 0,
    });
  }, []);

  return {
    ...state,
    execute,
    reset,
    canRetry: state.error !== null && state.retryCount < maxRetries,
  };
}
