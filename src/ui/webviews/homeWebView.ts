import * as vscode from 'vscode';
import { TemplateData, UserPreferences } from '../../core/types/template';
import { HtmlGenerator } from '../components/htmlGenerator';
import { WebViewMessage, TemplateSelectionMessage, LoadCustomTemplateMessage, DeleteTemplateMessage, ToggleFavoriteMessage, SearchTemplatesMessage, ToggleThemeMessage, DeleteHistoryItemMessage } from '../../core/types/webview';

export class HomeWebView {
    private panel: vscode.WebviewPanel;
    private templates: TemplateData[];
    private userPreferences: UserPreferences;
    private promptHistory: any[];
    private onTemplateSelect: (templateId: string) => void;
    private onLoadCustomTemplate: (yamlContent: string, fileName: string) => void;
    private onDeleteTemplate: (templateId: string) => void;
    private onToggleFavorite: (templateId: string) => void;
    private onSearchTemplates: (query: string, filters: any) => void;
    private onToggleTheme: () => void;
    private onDeleteHistoryItem: (historyId: string) => void;
    private getPromptHistory: () => any[];

    constructor(
        templates: TemplateData[],
        userPreferences: UserPreferences,
        onTemplateSelect: (templateId: string) => void,
        onLoadCustomTemplate: (yamlContent: string, fileName: string) => void,
        onDeleteTemplate: (templateId: string) => void,
        onToggleFavorite: (templateId: string) => void,
        onSearchTemplates: (query: string, filters: any) => void,
        onToggleTheme: () => void,
        onDeleteHistoryItem: (historyId: string) => void,
        getPromptHistory: () => any[]
    ) {
        this.templates = templates;
        this.userPreferences = userPreferences;
        this.onTemplateSelect = onTemplateSelect;
        this.onLoadCustomTemplate = onLoadCustomTemplate;
        this.onDeleteTemplate = onDeleteTemplate;
        this.onToggleFavorite = onToggleFavorite;
        this.onSearchTemplates = onSearchTemplates;
        this.onToggleTheme = onToggleTheme;
        this.onDeleteHistoryItem = onDeleteHistoryItem;
        this.getPromptHistory = getPromptHistory;
        this.promptHistory = this.getPromptHistory();

        this.panel = vscode.window.createWebviewPanel(
            'csharpTemplateHome',
            'C# Templates Generator - Accueil',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: []
            }
        );

        this.setupWebView();
    }

    /**
     * Configure la WebView
     */
    private setupWebView(): void {
        // Générer le contenu HTML avec l'historique
        const html = HtmlGenerator.generateHomeHtml(this.panel.webview, this.templates, this.userPreferences, this.promptHistory);
        this.panel.webview.html = html;

        // Écouter les messages de la WebView
        this.panel.webview.onDidReceiveMessage(
            (message: WebViewMessage) => this.handleMessage(message),
            undefined
        );

        // Gérer la fermeture de la WebView
        this.panel.onDidDispose(() => {
            // Nettoyage si nécessaire
        });
    }

    /**
     * Gère les messages reçus de la WebView
     */
    private handleMessage(message: WebViewMessage): void {
        switch (message.command) {
            case 'selectTemplate':
                const selectMessage = message as TemplateSelectionMessage;
                this.onTemplateSelect(selectMessage.templateId);
                this.panel.dispose(); // Fermer la page d'accueil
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

            case 'searchTemplates':
                const searchMessage = message as SearchTemplatesMessage;
                this.onSearchTemplates(searchMessage.query, searchMessage.filters);
                break;

            case 'toggleTheme':
                this.onToggleTheme();
                break;

            case 'deleteHistoryItem':
                const deleteHistoryMessage = message as DeleteHistoryItemMessage;
                console.log('📨 HomeWebView - Message reçu pour suppression:', deleteHistoryMessage.historyId);
                this.onDeleteHistoryItem(deleteHistoryMessage.historyId);
                break;
        }
    }

    /**
     * Met à jour les templates affichés
     */
    updateTemplates(templates: TemplateData[], userPreferences?: UserPreferences): void {
        this.templates = templates;
        if (userPreferences) {
            this.userPreferences = userPreferences;
        }
        this.promptHistory = this.getPromptHistory();
        const html = HtmlGenerator.generateHomeHtml(this.panel.webview, this.templates, this.userPreferences, this.promptHistory);
        this.panel.webview.html = html;
    }

    /**
     * Ferme la WebView
     */
    dispose(): void {
        this.panel.dispose();
    }

    /**
     * Vérifie si la WebView est visible
     */
    isVisible(): boolean {
        return this.panel.visible;
    }
}
