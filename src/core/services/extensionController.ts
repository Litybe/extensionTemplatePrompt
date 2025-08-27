import * as vscode from 'vscode';
import { TemplateService } from './templateService';
import { UserPreferencesService } from './userPreferencesService';
import { ReactHomeWebView } from '../../ui/webviews/reactHomeWebView';
import { ReactFormWebView } from '../../ui/webviews/reactFormWebView';
import { TemplateController } from '../controllers/TemplateController';
import { ServiceRegistration } from '../di/ServiceRegistration';
import { PromptFormat } from '../types';

export class ExtensionController {
    private context: vscode.ExtensionContext;
    private templateService: TemplateService;
    private userPreferencesService: UserPreferencesService;
    private templateController: TemplateController;
    private homeWebView: ReactHomeWebView | null = null;
    private formWebView: ReactFormWebView | null = null;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.templateService = new TemplateService(context);
        this.userPreferencesService = new UserPreferencesService(context);
        
        // Initialize DI container and get the new controller
        ServiceRegistration.registerServices(context);
        this.templateController = ServiceRegistration.getService<TemplateController>('TemplateController');
        
        this.registerCommands(context);
    }

    /**
     * Enregistre les commandes de l'extension
     */
    private registerCommands(context: vscode.ExtensionContext): void {
        // Commande principale pour ouvrir le sélecteur de templates
        const showTemplateSelector = vscode.commands.registerCommand(
            'csharpTemplates.showTemplateSelector',
            () => this.showHomePage()
        );

        context.subscriptions.push(showTemplateSelector);

        // Commande pour sélectionner un template (utilisée par les webviews)
        const selectTemplate = vscode.commands.registerCommand(
            'csharpTemplates.selectTemplate',
            (templateId: string) => {

                this.handleTemplateSelection(templateId);
            }
        );
        context.subscriptions.push(selectTemplate);

        // Commandes individuelles pour chaque template
        const templates = this.templateService.getAllTemplates();
        templates.forEach(template => {
            const command = vscode.commands.registerCommand(
                `csharpTemplates.${template.id.replace('-', '')}`,
                () => this.showTemplateForm(template)
            );
            context.subscriptions.push(command);
        });
    }

    /**
     * Affiche la page d'accueil
     */
    async showHomePage(): Promise<void> {
        const templates = this.templateService.getAllTemplates();
        const userPreferences = this.userPreferencesService.getPreferences();
        
        this.homeWebView = new ReactHomeWebView(
            this.context,
            templates,
            userPreferences,
            (templateId) => this.handleTemplateSelection(templateId),
            (yamlContent, fileName) => this.handleLoadCustomTemplate(yamlContent, fileName),
            (templateId) => this.handleDeleteTemplate(templateId),
            (templateId) => this.handleToggleFavorite(templateId),
            () => this.handleToggleTheme(),
            (historyId) => this.handleDeleteHistoryItem(historyId),
            (templateId, templateName, prompt, formData) => this.handleAddToHistory(templateId, templateName, prompt, formData),
            () => this.userPreferencesService.getHistory(10)
        );
    }

    /**
     * Affiche le formulaire d'un template
     */
    async showTemplateForm(template: any): Promise<void> {
        this.formWebView = new ReactFormWebView(
            this.context,
            template,
            (formData) => this.handleSubmitForm(template, formData),
            () => this.handleGoBack(),
            (formData) => this.handlePreviewUpdate(template, formData)
        );
    }

    /**
     * Gère la sélection d'un template
     */
    private async handleTemplateSelection(templateId: string): Promise<void> {

        const template = this.templateService.getTemplateById(templateId);
        if (template) {

            await this.showTemplateForm(template);
        } else {

            vscode.window.showErrorMessage(`Template ${templateId} non trouvé`);
        }
    }

    /**
     * Gère le retour à l'accueil
     */
    private async handleGoBack(): Promise<void> {
        await this.showHomePage();
    }

    /**
     * Gère la mise à jour de la prévisualisation
     */
    private async handlePreviewUpdate(template: any, formData: { [key: string]: string }): Promise<void> {
        try {
            const preview = this.templateService.generatePrompt(template, formData);
            
            if (this.formWebView) {
                this.formWebView.updatePreview(preview);
            }
        } catch (error) {

            
            if (this.formWebView) {
                this.formWebView.updatePreview('Erreur lors de la génération de la prévisualisation');
            }
        }
    }

    /**
     * Gère le chargement d'un template personnalisé
     */
    private async handleLoadCustomTemplate(yamlContent: string, fileName: string): Promise<void> {
        try {
            const template = this.templateService.loadTemplateFromContent(yamlContent, fileName);
            if (template) {
                // Sauvegarder le template
                const success = this.templateService.saveCustomTemplate(template);
                if (success) {
                    vscode.window.showInformationMessage(`Template "${template.name}" chargé avec succès !`);
                    
                    // Mettre à jour la page d'accueil si elle est ouverte
                    if (this.homeWebView && this.homeWebView.isVisible()) {
                        const templates = this.templateService.getAllTemplates();
                        const userPreferences = this.userPreferencesService.getPreferences();
                        this.homeWebView.updateTemplates(templates, userPreferences);
                    }
                } else {
                    vscode.window.showErrorMessage('Erreur lors de la sauvegarde du template');
                }
            } else {
                vscode.window.showErrorMessage('Erreur lors du parsing du template YAML');
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Erreur: ${error}`);
        }
    }

    /**
     * Gère la suppression d'un template
     */
    private async handleDeleteTemplate(templateId: string): Promise<void> {
        try {
            const success = this.templateService.deleteCustomTemplate(templateId);
            
            if (success) {
                vscode.window.showInformationMessage('Template supprimé avec succès !');
                
                // Mettre à jour la page d'accueil si elle est ouverte
                if (this.homeWebView && this.homeWebView.isVisible()) {
                    const templates = this.templateService.getAllTemplates();
                    const userPreferences = this.userPreferencesService.getPreferences();
                    this.homeWebView.updateTemplates(templates, userPreferences);
                }
            } else {
                vscode.window.showErrorMessage('Erreur lors de la suppression du template');
            }
        } catch (error) {
            console.error('ExtensionController: Erreur lors de la suppression:', error);
            vscode.window.showErrorMessage(`Erreur: ${error}`);
        }
    }

    /**
     * Gère la soumission du formulaire
     */
    private async handleSubmitForm(template: any, formData: { [key: string]: string }, format: PromptFormat = PromptFormat.NORMAL): Promise<void> {
        try {
            // Valider les données du formulaire
            const validation = this.templateService.validateFormData(template, formData);
            if (!validation.isValid) {
                vscode.window.showErrorMessage(`Erreurs de validation:\n${validation.errors.join('\n')}`);
                return;
            }

            // Utiliser le nouveau TemplateController pour gérer la soumission avec format
            await this.templateController.handleSubmitForm(template.id, formData, format);

        } catch (error) {

            vscode.window.showErrorMessage(`Erreur lors de la génération du prompt: ${error}`);
        }
    }

    /**
     * Gère le basculement des favoris
     */
    private async handleToggleFavorite(templateId: string): Promise<void> {
        try {
            const isFavorite = this.userPreferencesService.toggleFavorite(templateId);
            const template = this.templateService.getTemplateById(templateId);
            const templateName = template ? template.name : templateId;
            
            const message = isFavorite 
                ? `⭐ "${templateName}" ajouté aux favoris`
                : `💫 "${templateName}" retiré des favoris`;
            
            vscode.window.showInformationMessage(message);
            
            // Mettre à jour la page d'accueil si elle est ouverte
            if (this.homeWebView && this.homeWebView.isVisible()) {
                const templates = this.templateService.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            }
            
        } catch (error) {

            vscode.window.showErrorMessage(`Erreur lors de la mise à jour des favoris: ${error}`);
        }
    }

    /**
     * Gère la recherche de templates
     */
    private async handleSearchTemplates(query: string, filters: any): Promise<void> {
        // La logique de recherche est gérée côté client dans la WebView
        // Cette méthode pourrait être étendue pour des recherches plus complexes

    }

    /**
     * Gère le basculement du thème
     */
    private async handleToggleTheme(): Promise<void> {
        try {
            const newTheme = this.userPreferencesService.toggleTheme();
            const message = `🎨 Thème changé vers: ${newTheme === 'dark' ? 'Sombre' : 'Clair'}`;
            
            vscode.window.showInformationMessage(message);
            
            // Mettre à jour la page d'accueil si elle est ouverte
            if (this.homeWebView && this.homeWebView.isVisible()) {
                const templates = this.templateService.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            }
            
        } catch (error) {

            vscode.window.showErrorMessage(`Erreur lors du changement de thème: ${error}`);
        }
    }

    /**
     * Gère l'ajout d'un prompt à l'historique
     */
    private async handleAddToHistory(templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }): Promise<void> {
        try {
            // Ajouter le prompt à l'historique
            this.userPreferencesService.addToHistory(templateId, templateName, prompt, formData);
            
            // Mettre à jour TOUTES les webviews ouvertes (pas seulement la homeWebView traditionnelle)
            if (this.homeWebView) {
                const templates = this.templateService.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                // Toujours mettre à jour, même si pas visible (cas de SimpleHome.tsx React)
                this.homeWebView.updateTemplates(templates, userPreferences);
            }
            
        } catch (error) {
            vscode.window.showErrorMessage(`Erreur lors de l'ajout à l'historique: ${error}`);
        }
    }

    /**
     * Gère la suppression d'un élément de l'historique
     */
    private async handleDeleteHistoryItem(historyId: string): Promise<void> {
        try {

            this.userPreferencesService.removeFromHistory(historyId);
            vscode.window.showInformationMessage('📚 Élément supprimé de l\'historique');
            
            // Mettre à jour la page d'accueil si elle est ouverte
            if (this.homeWebView && this.homeWebView.isVisible()) {

                const templates = this.templateService.getAllTemplates();
                const userPreferences = this.userPreferencesService.getPreferences();
                this.homeWebView.updateTemplates(templates, userPreferences);
            } else {

            }
            
        } catch (error) {

            vscode.window.showErrorMessage(`Erreur lors de la suppression: ${error}`);
        }
    }

    /**
     * Ouvre le dossier des templates personnalisés
     */
    async openTemplatesFolder(): Promise<void> {
        const customTemplatesPath = this.templateService.getCustomTemplatesPath();
        const uri = vscode.Uri.file(customTemplatesPath);
        
        try {
            await vscode.commands.executeCommand('vscode.openFolder', uri);
        } catch (error) {
            vscode.window.showErrorMessage(`Erreur lors de l'ouverture du dossier: ${error}`);
        }
    }

    /**
     * Recharge les templates
     */
    reloadTemplates(): void {
        this.templateService.loadTemplates();
        
        // Mettre à jour la page d'accueil si elle est ouverte
        if (this.homeWebView && this.homeWebView.isVisible()) {
            const templates = this.templateService.getAllTemplates();
            const userPreferences = this.userPreferencesService.getPreferences();
            this.homeWebView.updateTemplates(templates, userPreferences);
        }
    }
}
