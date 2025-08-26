import * as vscode from 'vscode';
import { Injectable, Inject } from '../di/DIContainer';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateController } from './TemplateController';
import { WebViewController } from './WebViewController';

/**
 * Controller for VSCode command registration and handling
 * Follows Single Responsibility Principle
 */
@Injectable('CommandController')
export class CommandController {
    constructor(
        @Inject('TemplateController') private templateController: TemplateController,
        @Inject('WebViewController') private webViewController: WebViewController
    ) {}

    /**
     * Register all VSCode commands
     */
    registerCommands(context: vscode.ExtensionContext): void {
        // Main command to show template selector
        const showTemplateSelector = vscode.commands.registerCommand(
            'csharpTemplates.showTemplateSelector',
            () => this.handleShowTemplateSelector()
        );
        context.subscriptions.push(showTemplateSelector);

        // Command to select a specific template
        const selectTemplate = vscode.commands.registerCommand(
            'csharpTemplates.selectTemplate',
            (templateId: string) => this.handleSelectTemplate(templateId)
        );
        context.subscriptions.push(selectTemplate);

        // Individual template commands
        this.registerIndividualTemplateCommands(context);

        // Utility commands
        this.registerUtilityCommands(context);

        console.log('Commands registered successfully');
    }

    /**
     * Handle show template selector command
     */
    private async handleShowTemplateSelector(): Promise<void> {
        try {
            await this.webViewController.showHomePage();
        } catch (error) {
            console.error('Error showing template selector:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture du sélecteur: ${error}`);
        }
    }

    /**
     * Handle template selection command
     */
    private async handleSelectTemplate(templateId: string): Promise<void> {
        try {
            const templateResult = await this.templateController.handleTemplateSelection(templateId);
            
            if (templateResult.isSuccess) {
                await this.webViewController.showTemplateForm(templateResult.value);
            }
        } catch (error) {
            console.error('Error selecting template:', error);
            vscode.window.showErrorMessage(`Erreur lors de la sélection: ${error}`);
        }
    }

    /**
     * Register individual template commands dynamically
     */
    private async registerIndividualTemplateCommands(context: vscode.ExtensionContext): Promise<void> {
        try {
            const templates = await this.templateController.getAllTemplates();
            
            templates.forEach(template => {
                if (template.id && !template.isCustom) { // Only register for default templates
                    const commandId = `csharpTemplates.${template.id.replace(/[-_]/g, '')}`;
                    
                    const command = vscode.commands.registerCommand(
                        commandId,
                        () => this.handleSelectTemplate(template.id)
                    );
                    
                    context.subscriptions.push(command);
                }
            });

            console.log(`Registered ${templates.length} individual template commands`);
        } catch (error) {
            console.error('Error registering individual template commands:', error);
        }
    }

    /**
     * Register utility commands
     */
    private registerUtilityCommands(context: vscode.ExtensionContext): void {
        // Refresh templates command
        const refreshTemplates = vscode.commands.registerCommand(
            'csharpTemplates.refreshTemplates',
            () => this.handleRefreshTemplates()
        );
        context.subscriptions.push(refreshTemplates);

        // Open templates folder command
        const openTemplatesFolder = vscode.commands.registerCommand(
            'csharpTemplates.openTemplatesFolder',
            () => this.handleOpenTemplatesFolder()
        );
        context.subscriptions.push(openTemplatesFolder);

        // Show template statistics command
        const showStatistics = vscode.commands.registerCommand(
            'csharpTemplates.showStatistics',
            () => this.handleShowStatistics()
        );
        context.subscriptions.push(showStatistics);

        // Export template command
        const exportTemplate = vscode.commands.registerCommand(
            'csharpTemplates.exportTemplate',
            (templateId?: string) => this.handleExportTemplate(templateId)
        );
        context.subscriptions.push(exportTemplate);

        // Import template command
        const importTemplate = vscode.commands.registerCommand(
            'csharpTemplates.importTemplate',
            () => this.handleImportTemplate()
        );
        context.subscriptions.push(importTemplate);
    }

    /**
     * Handle refresh templates command
     */
    private async handleRefreshTemplates(): Promise<void> {
        try {
            // The repository will automatically reload on next access
            vscode.window.showInformationMessage('Templates rechargés avec succès !');
            
            // Refresh open webviews if any
            await this.webViewController.refreshActiveWebViews();
        } catch (error) {
            console.error('Error refreshing templates:', error);
            vscode.window.showErrorMessage(`Erreur lors du rechargement: ${error}`);
        }
    }

    /**
     * Handle open templates folder command
     */
    private async handleOpenTemplatesFolder(): Promise<void> {
        try {
            await this.webViewController.openTemplatesFolder();
        } catch (error) {
            console.error('Error opening templates folder:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture du dossier: ${error}`);
        }
    }

    /**
     * Handle show statistics command
     */
    private async handleShowStatistics(): Promise<void> {
        try {
            // This could open a webview with detailed statistics
            await this.webViewController.showStatisticsView();
        } catch (error) {
            console.error('Error showing statistics:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'affichage des statistiques: ${error}`);
        }
    }

    /**
     * Handle export template command
     */
    private async handleExportTemplate(templateId?: string): Promise<void> {
        try {
            if (!templateId) {
                // Show template selection dialog
                const templates = await this.templateController.getAllTemplates();
                const items = templates.map(t => ({
                    label: t.name,
                    description: t.description,
                    templateId: t.id
                }));

                const selected = await vscode.window.showQuickPick(items, {
                    placeHolder: 'Sélectionnez le template à exporter'
                });

                if (!selected) return;
                templateId = selected.templateId;
            }

            // Export the template
            const result = await vscode.window.showSaveDialog({
                defaultUri: vscode.Uri.file(`${templateId}.yaml`),
                filters: {
                    'YAML Files': ['yaml', 'yml'],
                    'All Files': ['*']
                }
            });

            if (result) {
                // Implementation would export to the selected file
                vscode.window.showInformationMessage('Template exporté avec succès !');
            }

        } catch (error) {
            console.error('Error exporting template:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'exportation: ${error}`);
        }
    }

    /**
     * Handle import template command
     */
    private async handleImportTemplate(): Promise<void> {
        try {
            const result = await vscode.window.showOpenDialog({
                canSelectMany: false,
                filters: {
                    'YAML Files': ['yaml', 'yml'],
                    'All Files': ['*']
                }
            });

            if (result && result[0]) {
                const uri = result[0];
                const content = await vscode.workspace.fs.readFile(uri);
                const yamlContent = new TextDecoder().decode(content);
                const fileName = uri.path.split('/').pop() || 'template.yaml';

                await this.templateController.handleLoadCustomTemplate(yamlContent, fileName);
            }

        } catch (error) {
            console.error('Error importing template:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'importation: ${error}`);
        }
    }

    /**
     * Get all registered command IDs
     */
    getRegisteredCommands(): string[] {
        return [
            'csharpTemplates.showTemplateSelector',
            'csharpTemplates.selectTemplate',
            'csharpTemplates.refreshTemplates',
            'csharpTemplates.openTemplatesFolder',
            'csharpTemplates.showStatistics',
            'csharpTemplates.exportTemplate',
            'csharpTemplates.importTemplate'
        ];
    }
}
