import { useState, useEffect } from 'react';
import { platformStore, PlatformState } from '../services/platformStore';

export function usePlatformStore(): {
  state: PlatformState;
  store: typeof platformStore;
  logout: () => void;
} {
  const [state, setState] = useState<PlatformState>(() => platformStore.getState());

  useEffect(() => {
    const unsubscribe = platformStore.subscribe(() => {
      setState({ ...platformStore.getState() });
    });
    return () => unsubscribe();
  }, []);

  return { 
    state, 
    store: platformStore,
    logout: () => platformStore.logout()
  };
}
