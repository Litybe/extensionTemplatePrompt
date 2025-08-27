import * as vscode from 'vscode';
import { Injectable, Inject } from '../di/DIContainer';
import { SERVICE_TOKENS } from '../interfaces';
import { IUserPreferencesService } from '../interfaces/IUserPreferencesService';
import { TemplateController } from './TemplateController';
import { TemplateData } from '../types/template';
import { PromptFormat } from '../types';
import { ReactHomeWebView } from '../../ui/webviews/reactHomeWebView';
import { ReactFormWebView } from '../../ui/webviews/reactFormWebView';
import { ManageTemplatesUseCase } from '../usecases/ManageTemplatesUseCase';

/**
 * Controller for WebView management
 * Follows Single Responsibility Principle
 */
@Injectable('WebViewController')
export class WebViewController {
    private homeWebView: ReactHomeWebView | null = null;
    private formWebView: ReactFormWebView | null = null;

    constructor(
        private readonly context: vscode.ExtensionContext,
        @Inject(SERVICE_TOKENS.IUserPreferencesService) private userPreferencesService: IUserPreferencesService,
        @Inject('TemplateController') private templateController: TemplateController,
        @Inject(SERVICE_TOKENS.ManageTemplatesUseCase) private manageTemplatesUseCase: ManageTemplatesUseCase
    ) {}

    /**
     * Show home page with template selection
     */
    async showHomePage(): Promise<void> {
        try {
            const templates = await this.templateController.getAllTemplates();
            const userPreferences = this.userPreferencesService.getPreferences();
            
            // Dispose existing home webview if any
            if (this.homeWebView) {
                this.homeWebView.dispose();
            }
            
            this.homeWebView = new ReactHomeWebView(
                this.context,
                templates,
                userPreferences,
                // Template selection callback
                (templateId) => this.handleTemplateSelection(templateId),
                // Custom template upload callback
                (yamlContent, fileName) => this.handleLoadCustomTemplate(yamlContent, fileName),
                // Delete template callback
                (templateId) => this.handleDeleteTemplate(templateId),
                // Toggle favorite callback
                (templateId) => this.handleToggleFavorite(templateId),
                // Toggle theme callback
                () => this.handleToggleTheme(),
                // Delete history item callback
                (historyId) => this.handleDeleteHistoryItem(historyId),
                // Add to history callback (usually not called from home)
                (templateId, templateName, prompt, formData) => this.handleAddToHistory(templateId, templateName, prompt, formData),
                // Get history callback
                () => this.userPreferencesService.getHistory(10)
            );

        } catch (error) {
            console.error('Error showing home page:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture de la page d'accueil: ${error}`);
        }
    }

    /**
     * Show template form
     */
    async showTemplateForm(template: TemplateData): Promise<void> {
        try {
            // Dispose existing form webview if any
            if (this.formWebView) {
                this.formWebView.dispose();
            }

            this.formWebView = new ReactFormWebView(
                this.context,
                template,
                // Form submission callback
                (formData) => this.handleSubmitForm(template, formData),
                // Go back callback
                () => this.handleGoBack(),
                // Preview update callback
                (formData) => this.handlePreviewUpdate(template, formData)
            );

        } catch (error) {
            console.error('Error showing template form:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture du formulaire: ${error}`);
        }
    }

    /**
     * Show statistics view
     */
    async showStatisticsView(): Promise<void> {
        try {
            const statsResult = await this.manageTemplatesUseCase.getStatistics();
            
            if (statsResult.isFailure) {
                vscode.window.showErrorMessage(`Erreur lors du chargement des statistiques: ${statsResult.error}`);
                return;
            }

            const stats = statsResult.value!;
            const history = this.userPreferencesService.getHistory();

            // Create a simple information message with statistics
            const message = [
                `📊 Statistiques des Templates`,
                ``,
                `📋 Templates: ${stats.totalTemplates} (${stats.defaultTemplates} par défaut, ${stats.customTemplates} personnalisés)`,
                `⭐ Favoris: ${stats.favoriteCount}`,
                `⏱️ Récents: ${stats.recentCount}`,
                `📚 Historique: ${stats.historyCount} éléments`,
                `🏆 Plus utilisé: ${stats.mostUsedTemplateId || 'N/A'}`,
                ``,
                `📂 Catégories: ${stats.categories.length}`,
                `🏷️ Tags: ${stats.tags.length}`,
                `🔄 Dernière mise à jour: ${stats.lastUpdated.toLocaleString()}`
            ].join('\n');

            // For now, show as an information message
            // In a full implementation, this could be a dedicated webview
            const action = await vscode.window.showInformationMessage(
                message,
                { modal: true },
                'Fermer',
                'Exporter les stats'
            );

            if (action === 'Exporter les stats') {
                await this.exportStatistics(stats);
            }

        } catch (error) {
            console.error('Error showing statistics:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'affichage des statistiques: ${error}`);
        }
    }

    /**
     * Refresh active webviews
     */
    async refreshActiveWebViews(): Promise<void> {
        try {
            // Refresh home webview if open
            if (this.homeWebView && this.homeWebView.isVisible()) {
                const templates = await this.templateController.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            }

            // Form webview doesn't need refreshing as it works with a specific template
            
        } catch (error) {
            console.error('Error refreshing webviews:', error);
        }
    }

    /**
     * Open templates folder
     */
    async openTemplatesFolder(): Promise<void> {
        try {
            // Get custom templates path from repository
            const templates = await this.templateController.getAllTemplates();
            // For now, show an info message
            // In a full implementation, this would open the actual folder
            vscode.window.showInformationMessage(
                'Ouverture du dossier des templates... (À implémenter)',
                'OK'
            );
        } catch (error) {
            console.error('Error opening templates folder:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture du dossier: ${error}`);
        }
    }

    /**
     * Update preview in form webview
     */
    updateFormPreview(preview: string): void {
        if (this.formWebView) {
            this.formWebView.updatePreview(preview);
        }
    }

    /**
     * Dispose all webviews
     */
    disposeAll(): void {
        if (this.homeWebView) {
            this.homeWebView.dispose();
            this.homeWebView = null;
        }

        if (this.formWebView) {
            this.formWebView.dispose();
            this.formWebView = null;
        }
    }

    // Private handler methods

    private async handleTemplateSelection(templateId: string): Promise<void> {
        const result = await this.templateController.handleTemplateSelection(templateId);
        if (result.isSuccess) {
            await this.showTemplateForm(result.value);
        }
    }

    private async handleLoadCustomTemplate(yamlContent: string, fileName: string): Promise<void> {
        await this.templateController.handleLoadCustomTemplate(yamlContent, fileName);
        
        // Refresh home webview to show the new template
        if (this.homeWebView && this.homeWebView.isVisible()) {
            const templates = await this.templateController.getAllTemplates();
            const userPreferences = this.userPreferencesService.getPreferences();
            this.homeWebView.updateTemplates(templates, userPreferences);
        }
    }

    private async handleDeleteTemplate(templateId: string): Promise<void> {
        const success = await this.templateController.handleDeleteTemplate(templateId);
        
        if (success && this.homeWebView && this.homeWebView.isVisible()) {
            // Refresh home webview to remove the deleted template
            const templates = await this.templateController.getAllTemplates();
            const userPreferences = this.userPreferencesService.getPreferences();
            this.homeWebView.updateTemplates(templates, userPreferences);
        }
    }

    private async handleToggleFavorite(templateId: string): Promise<void> {
        await this.templateController.handleToggleFavorite(templateId);
        
        // Refresh home webview to update favorite status
        if (this.homeWebView && this.homeWebView.isVisible()) {
            const templates = await this.templateController.getAllTemplates();
            const userPreferences = this.userPreferencesService.getPreferences();
            this.homeWebView.updateTemplates(templates, userPreferences);
        }
    }

    private async handleToggleTheme(): Promise<void> {
        try {
            const newTheme = this.userPreferencesService.toggleTheme();
            const message = `🎨 Thème changé vers: ${newTheme === 'dark' ? 'Sombre' : 'Clair'}`;
            
            vscode.window.showInformationMessage(message);
            
            // Refresh home webview to apply theme change
            if (this.homeWebView && this.homeWebView.isVisible()) {
                const templates = await this.templateController.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            }

        } catch (error) {
            console.error('Error toggling theme:', error);
            vscode.window.showErrorMessage(`Erreur lors du changement de thème: ${error}`);
        }
    }

    private async handleDeleteHistoryItem(historyId: string): Promise<void> {
        try {
            this.userPreferencesService.removeFromHistory(historyId);
            vscode.window.showInformationMessage('📚 Élément supprimé de l\'historique');
            
            // Refresh home webview to update history
            if (this.homeWebView && this.homeWebView.isVisible()) {
                const templates = await this.templateController.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            }

        } catch (error) {
            console.error('Error deleting history item:', error);
            vscode.window.showErrorMessage(`Erreur lors de la suppression: ${error}`);
        }
    }

    private handleAddToHistory(templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }): void {
        this.userPreferencesService.addToHistory(templateId, templateName, prompt, formData);
    }

    private async handleSubmitForm(template: TemplateData, formData: { [key: string]: string }, format?: PromptFormat): Promise<void> {
        await this.templateController.handleSubmitForm(template.id, formData, format);
    }

    private async handleGoBack(): Promise<void> {
        // Close form webview and show home page
        if (this.formWebView) {
            this.formWebView.dispose();
            this.formWebView = null;
        }
        await this.showHomePage();
    }

    private async handlePreviewUpdate(template: TemplateData, formData: { [key: string]: string }): Promise<void> {
        const preview = await this.templateController.handlePreviewUpdate(template.id, formData);
        this.updateFormPreview(preview);
    }

    private async exportStatistics(stats: any): Promise<void> {
        try {
            const content = JSON.stringify(stats, null, 2);
            const document = await vscode.workspace.openTextDocument({
                content,
                language: 'json'
            });
            await vscode.window.showTextDocument(document);
        } catch (error) {
            console.error('Error exporting statistics:', error);
        }
    }
}
