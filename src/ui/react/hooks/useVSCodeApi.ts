import { useCallback, useEffect, useRef } from 'react';

declare global {
  interface Window {
    acquireVsCodeApi?: () => {
      postMessage: (message: any) => void;
      setState: (state: any) => void;
      getState: () => any;
    };
  }
}

export interface VSCodeApiHook {
  postMessage: (message: any) => void;
  setState: (state: any) => void;
  getState: () => any;
  onMessage: (callback: (message: any) => void) => () => void;
}

export const useVSCodeApi = (): VSCodeApiHook => {
  const vscodeApi = useRef<ReturnType<NonNullable<typeof window.acquireVsCodeApi>> | null>(null);
  const messageCallbacks = useRef<Set<(message: any) => void>>(new Set());

  useEffect(() => {
    if (window.acquireVsCodeApi && !vscodeApi.current) {
      vscodeApi.current = window.acquireVsCodeApi();
    }

    // Listen for messages from VS Code
    const handleMessage = (event: MessageEvent) => {
      messageCallbacks.current.forEach(callback => {
        callback(event.data);
      });
    };

    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const postMessage = useCallback((message: any) => {
    if (vscodeApi.current) {
      vscodeApi.current.postMessage(message);
    } else {

    }
  }, []);

  const setState = useCallback((state: any) => {
    if (vscodeApi.current) {
      vscodeApi.current.setState(state);
    }
  }, []);

  const getState = useCallback(() => {
    if (vscodeApi.current) {
      return vscodeApi.current.getState();
    }
    return null;
  }, []);

  const onMessage = useCallback((callback: (message: any) => void) => {
    messageCallbacks.current.add(callback);
    
    return () => {
      messageCallbacks.current.delete(callback);
    };
  }, []);

  return {
    postMessage,
    setState,
    getState,
    onMessage
  };
};
