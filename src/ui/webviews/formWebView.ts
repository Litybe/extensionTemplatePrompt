import * as vscode from 'vscode';
import { TemplateData } from '../../core/types/template';
import { HtmlGenerator } from '../components/htmlGenerator';
import { WebViewMessage, SubmitFormMessage, GoBackMessage, PreviewUpdateMessage } from '../../core/types/webview';

export class FormWebView {
    private panel: vscode.WebviewPanel;
    private template: TemplateData;
    private onSubmit: (formData: { [key: string]: string }) => void;
    private onGoBack: () => void;
    private onPreviewUpdate: (formData: { [key: string]: string }) => void;

    constructor(
        template: TemplateData,
        onSubmit: (formData: { [key: string]: string }) => void,
        onGoBack: () => void,
        onPreviewUpdate: (formData: { [key: string]: string }) => void
    ) {
        this.template = template;
        this.onSubmit = onSubmit;
        this.onGoBack = onGoBack;
        this.onPreviewUpdate = onPreviewUpdate;

        this.panel = vscode.window.createWebviewPanel(
            'csharpTemplateForm',
            `${template.name} - Formulaire`,
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        this.setupWebView();
    }

    /**
     * Configure la WebView
     */
    private setupWebView(): void {
        // Générer le contenu HTML
        const html = HtmlGenerator.generateFormHtml(this.panel.webview, this.template);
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
            case 'submit':
                const submitMessage = message as SubmitFormMessage;
                this.onSubmit(submitMessage.formData);
                break;

            case 'goBack':
                this.onGoBack();
                this.panel.dispose(); // Fermer le formulaire
                break;

            case 'previewUpdate':
                const previewMessage = message as PreviewUpdateMessage;
                this.onPreviewUpdate(previewMessage.formData);
                break;
        }
    }

    /**
     * Met à jour la prévisualisation dans la WebView
     */
    updatePreview(preview: string): void {
        this.panel.webview.postMessage({
            command: 'updatePreview',
            preview: preview
        });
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
