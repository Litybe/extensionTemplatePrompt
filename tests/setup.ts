import '@testing-library/jest-dom';

// Mock VSCode API
const mockVSCode = {
  window: {
    showErrorMessage: jest.fn(),
    showInformationMessage: jest.fn(),
    showWarningMessage: jest.fn(),
    createWebviewPanel: jest.fn(),
    showTextDocument: jest.fn(),
  },
  workspace: {
    openTextDocument: jest.fn(),
    getConfiguration: jest.fn(() => ({
      get: jest.fn(),
      update: jest.fn(),
    })),
  },
  commands: {
    registerCommand: jest.fn(),
    executeCommand: jest.fn(),
  },
  env: {
    clipboard: {
      writeText: jest.fn(),
    },
  },
  Uri: {
    file: jest.fn((path: string) => ({ fsPath: path })),
  },
  ViewColumn: {
    One: 1,
  },
  ExtensionContext: jest.fn(),
};

// Mock the vscode module
jest.mock('vscode', () => mockVSCode, { virtual: true });

// Global test utilities
declare global {
  var mockVSCode: any;
}

(global as any).mockVSCode = mockVSCode;
