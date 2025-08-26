/**
 * Utility functions for VS Code webview integration
 */

export interface VSCodeAPI {
  postMessage: (message: any) => void;
  setState: (state: any) => void;
  getState: () => any;
}

// Singleton pour l'API VS Code
let vsCodeApiInstance: VSCodeAPI | null = null;

/**
 * Get the VS Code API if available (singleton pattern)
 */
export const getVSCodeAPI = (): VSCodeAPI | null => {
  if (vsCodeApiInstance) {
    return vsCodeApiInstance;
  }
  
  // D'abord, vérifier si l'API a déjà été acquise et stockée dans window.vscode
  if ((window as any).vscode) {
    vsCodeApiInstance = (window as any).vscode;
    return vsCodeApiInstance;
  }
  
  // Sinon, essayer d'acquérir l'API
  if (typeof window !== 'undefined' && (window as any).acquireVsCodeApi) {
    try {
      vsCodeApiInstance = (window as any).acquireVsCodeApi();
      return vsCodeApiInstance;
    } catch (error) {
      console.warn('VS Code API already acquired or not available');
      return null;
    }
  }
  return null;
};

/**
 * Post a message to VS Code
 */
export const postMessage = (message: any): void => {
  const vscode = getVSCodeAPI();
  if (vscode) {
    vscode.postMessage(message);
  } else {

  }
};

/**
 * Save state to VS Code
 */
export const saveState = (state: any): void => {
  const vscode = getVSCodeAPI();
  if (vscode) {
    vscode.setState(state);
  }
};

/**
 * Get saved state from VS Code
 */
export const getState = (): any => {
  const vscode = getVSCodeAPI();
  if (vscode) {
    return vscode.getState();
  }
  return null;
};

/**
 * Listen for messages from VS Code
 */
export const onMessage = (callback: (message: any) => void): (() => void) => {
  const handleMessage = (event: MessageEvent) => {
    callback(event.data);
  };
  
  window.addEventListener('message', handleMessage);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('message', handleMessage);
  };
};
