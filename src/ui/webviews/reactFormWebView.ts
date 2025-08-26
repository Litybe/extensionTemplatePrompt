import * as vscode from 'vscode';
import * as path from 'path';
import { TemplateData } from '../../core/types/template';
import { WebViewMessage, SubmitFormMessage, GoBackMessage, PreviewUpdateMessage } from '../../core/types/webview';

export class ReactFormWebView {
    private panel: vscode.WebviewPanel;
    private template: TemplateData;
    private onSubmit: (formData: { [key: string]: string }) => void;
    private onGoBack: () => void;
    private onPreviewUpdate: (formData: { [key: string]: string }) => void;
    private context: vscode.ExtensionContext;

    constructor(
        context: vscode.ExtensionContext,
        template: TemplateData,
        onSubmit: (formData: { [key: string]: string }) => void,
        onGoBack: () => void,
        onPreviewUpdate: (formData: { [key: string]: string }) => void
    ) {
        this.context = context;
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
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.file(path.join(context.extensionPath, 'out', 'webviews'))
                ]
            }
        );

        this.setupWebView();
    }

    private setupWebView(): void {
        // Get the React build files
        const webviewsPath = path.join(this.context.extensionPath, 'out', 'webviews');
        const scriptUri = this.panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(webviewsPath, 'formWebview.js'))
        );
        
        // Generate HTML with embedded data and script
        const html = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Template Form</title>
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
                window.initialData = ${JSON.stringify({
                    template: this.template,
                    formData: {},
                    theme: 'dark'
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
                template: this.template,
                formData: {},
                theme: 'dark'
            }
        });

        // Listen for messages from the React app
        this.panel.webview.onDidReceiveMessage(
            (message: WebViewMessage) => this.handleMessage(message),
            undefined
        );

        // Handle panel disposal
        this.panel.onDidDispose(() => {
            // Cleanup if necessary
        });
    }

    private handleMessage(message: WebViewMessage): void {
        switch (message.command) {
            case 'submit':
                const submitMessage = message as SubmitFormMessage;
                this.onSubmit(submitMessage.formData);
                break;

            case 'goBack':
                this.onGoBack();
                this.panel.dispose();
                break;

            case 'previewUpdate':
                const previewMessage = message as PreviewUpdateMessage;
                this.onPreviewUpdate(previewMessage.formData);
                break;
        }
    }

    updatePreview(preview: string): void {
        this.panel.webview.postMessage({
            command: 'updatePreview',
            preview: preview
        });
    }

    dispose(): void {
        this.panel.dispose();
    }

    isVisible(): boolean {
        return this.panel.visible;
    }
}
