import * as vscode from 'vscode';
import { TemplateData } from '../types/template';

/**
 * Interface for WebView management
 */
export interface IWebViewManager {
    /**
     * Create a new webview
     */
    create(config: WebViewConfig): IWebView;

    /**
     * Dispose webview by id
     */
    dispose(id: string): void;

    /**
     * Get active webview
     */
    getActive(): IWebView | null;

    /**
     * Dispose all webviews
     */
    disposeAll(): void;
}

/**
 * WebView configuration
 */
export interface WebViewConfig {
    id?: string;
    type: 'home' | 'form';
    title: string;
    data?: any;
    enableScripts?: boolean;
    retainContextWhenHidden?: boolean;
}

/**
 * Interface for individual WebView
 */
export interface IWebView {
    /**
     * WebView panel
     */
    readonly panel: vscode.WebviewPanel;

    /**
     * WebView ID
     */
    readonly id: string;

    /**
     * Update webview data
     */
    updateData(data: any): void;

    /**
     * Post message to webview
     */
    postMessage(message: any): void;

    /**
     * Check if webview is visible
     */
    isVisible(): boolean;

    /**
     * Dispose webview
     */
    dispose(): void;
}

/**
 * WebView message interface
 */
export interface WebViewMessage {
    command: string;
    data?: any;
}
