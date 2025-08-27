import * as vscode from 'vscode';
import * as path from 'path';
import { TemplateData, UserPreferences, PromptHistory } from '../../core/types/template';
import { WebViewMessage, TemplateSelectionMessage, LoadCustomTemplateMessage, DeleteTemplateMessage, ToggleFavoriteMessage, ToggleThemeMessage, DeleteHistoryItemMessage } from '../../core/types/webview';

export class ReactHomeWebView {
    private panel: vscode.WebviewPanel;
    private templates: TemplateData[];
    private userPreferences: UserPreferences;
    private promptHistory: PromptHistory[];
    private onTemplateSelect: (templateId: string) => void;
    private onLoadCustomTemplate: (yamlContent: string, fileName: string) => void;
    private onDeleteTemplate: (templateId: string) => void;
    private onToggleFavorite: (templateId: string) => void;
    private onToggleTheme: () => void;
    private onDeleteHistoryItem: (historyId: string) => void;
    private onAddToHistory: (templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }) => void;
    private getPromptHistory: () => PromptHistory[];
    private context: vscode.ExtensionContext;

    constructor(
        context: vscode.ExtensionContext,
        templates: TemplateData[],
        userPreferences: UserPreferences,
        onTemplateSelect: (templateId: string) => void,
        onLoadCustomTemplate: (yamlContent: string, fileName: string) => void,
        onDeleteTemplate: (templateId: string) => void,
        onToggleFavorite: (templateId: string) => void,
        onToggleTheme: () => void,
        onDeleteHistoryItem: (historyId: string) => void,
        onAddToHistory: (templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }) => void,
        getPromptHistory: () => PromptHistory[]
    ) {
        this.context = context;
        this.templates = templates;
        this.userPreferences = userPreferences;
        this.onTemplateSelect = onTemplateSelect;
        this.onLoadCustomTemplate = onLoadCustomTemplate;
        this.onDeleteTemplate = onDeleteTemplate;
        this.onToggleFavorite = onToggleFavorite;
        this.onToggleTheme = onToggleTheme;
        this.onDeleteHistoryItem = onDeleteHistoryItem;
        this.onAddToHistory = onAddToHistory;
        this.getPromptHistory = getPromptHistory;
        this.promptHistory = this.getPromptHistory();

        // Créer un ID unique pour éviter les conflits de cache
        const uniqueId = `csharpTemplateHome_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        this.panel = vscode.window.createWebviewPanel(
            uniqueId,
            'C# Templates Generator - Accueil',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.file(path.join(context.extensionPath, 'out')),
                    vscode.Uri.file(context.extensionPath)
                ]
            }
        );

        this.setupWebView();
    }

    private setupWebView(): void {
        // Get the React build files
        const webviewsPath = path.join(this.context.extensionPath, 'out', 'webviews');
        const scriptUri = this.panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(webviewsPath, 'homeWebview.js'))
        );
        
        // Generate HTML with embedded data and script
        const html = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' ${this.panel.webview.cspSource}; style-src 'unsafe-inline' ${this.panel.webview.cspSource}; font-src ${this.panel.webview.cspSource};">
            <title>C# Templates Generator</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: #1a202c; color: #f7fafc; line-height: 1.6; overflow-x: hidden;
                }
                #root { min-height: 100vh; }
            </style>
        </head>
        <body>
            <div id="root">
                <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
                    <p>Chargement...</p>
                </div>
            </div>
            <script>
                // Supprimer les messages d'erreur de service worker
                const originalConsoleWarn = console.warn;
                console.warn = function(...args) {
                    if (args[0] && typeof args[0] === 'string' && args[0].includes('service worker')) {
                        return; // Ignorer les warnings de service worker
                    }
                    originalConsoleWarn.apply(console, args);
                };

                // Initialiser l'API VS Code de manière sécurisée
                (function() {
                    if (typeof acquireVsCodeApi !== 'undefined' && !window.vscode) {
                        try {
                            window.vscode = acquireVsCodeApi();
                        } catch (error) {
                            // Ignorer silencieusement
                        }
                    }
                })();
                
                window.initialData = ${JSON.stringify({
                    templates: this.templates,
                    userPreferences: this.userPreferences,
                    promptHistory: this.promptHistory
                })};
            </script>
            <script src="${scriptUri}"></script>
        </body>
        </html>`;

        this.panel.webview.html = html;

        // Set initial state
        this.panel.webview.postMessage({
            command: 'setState',
            state: {
                templates: this.templates,
                userPreferences: this.userPreferences,
                promptHistory: this.promptHistory
            }
        });

        // Listen for messages from the React app
        this.panel.webview.onDidReceiveMessage(
            (message: WebViewMessage) => {
                this.handleMessage(message);
            },
            undefined
        );

        // Handle panel disposal
        this.panel.onDidDispose(() => {
            // Cleanup if necessary
        });
    }

    private handleMessage(message: WebViewMessage): void {


        
        // Handle Cursor-specific test messages
        if (message.type === 'test' || message.type === 'cursor-init') {

            vscode.window.showInformationMessage(`Cursor Debug: ${message.data || 'Test successful'}`);
            return;
        }
        
        switch (message.command) {
            case 'selectTemplate':
                const selectMessage = message as TemplateSelectionMessage;

                this.onTemplateSelect(selectMessage.templateId);
                this.panel.dispose();
                break;

            case 'loadCustomTemplate':
                const loadMessage = message as LoadCustomTemplateMessage;

                this.onLoadCustomTemplate(loadMessage.yamlContent, loadMessage.fileName);
                break;

            case 'deleteTemplate':
                const deleteMessage = message as DeleteTemplateMessage;
                this.onDeleteTemplate(deleteMessage.templateId);
                break;

            case 'toggleFavorite':
                const favoriteMessage = message as ToggleFavoriteMessage;

                this.onToggleFavorite(favoriteMessage.templateId);
                break;

            case 'toggleTheme':

                this.onToggleTheme();
                break;

            case 'deleteHistoryItem':
                const deleteHistoryMessage = message as DeleteHistoryItemMessage;

                this.onDeleteHistoryItem(deleteHistoryMessage.historyId);
                break;

            case 'refreshData':
                // Recharger et envoyer les données mises à jour
                this.promptHistory = this.getPromptHistory();
                this.panel.webview.postMessage({
                    command: 'updateData',
                    data: {
                        templates: this.templates,
                        userPreferences: this.userPreferences,
                        promptHistory: this.promptHistory
                    }
                });
                break;

            case 'generateCode':

                const generateMessage = message as any;
                if (generateMessage.prompt) {
                    // Ouvrir un nouvel éditeur avec le prompt généré
                    vscode.workspace.openTextDocument({
                        content: generateMessage.prompt,
                        language: 'markdown'
                    }).then(doc => {
                        vscode.window.showTextDocument(doc, vscode.ViewColumn.One);
                        vscode.window.showInformationMessage(`Prompt généré pour ${generateMessage.templateName || 'le template'} !`);
                    });
                }
                break;

            case 'addToHistory':
                const historyMessage = message as any;
                this.onAddToHistory(
                    historyMessage.templateId,
                    historyMessage.templateName,
                    historyMessage.prompt,
                    historyMessage.formData
                );
                break;

            default:

                break;
        }
    }

    updateTemplates(templates: TemplateData[], userPreferences?: UserPreferences): void {
        this.templates = templates;
        if (userPreferences) {
            this.userPreferences = userPreferences;
        }
        this.promptHistory = this.getPromptHistory();
        
        // Send updated data to React app
        this.panel.webview.postMessage({
            command: 'updateData',
            data: {
                templates: this.templates,
                userPreferences: this.userPreferences,
                promptHistory: this.promptHistory
            }
        });
    }

    dispose(): void {
        this.panel.dispose();
    }

    isVisible(): boolean {
        return this.panel.visible;
    }
}
