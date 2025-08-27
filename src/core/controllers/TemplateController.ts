import * as vscode from 'vscode';
import { Injectable, Inject } from '../di/DIContainer';
import { SERVICE_TOKENS, Result } from '../interfaces';
import { GeneratePromptUseCase, GeneratePromptRequest } from '../usecases/GeneratePromptUseCase';
import { ManageTemplatesUseCase } from '../usecases/ManageTemplatesUseCase';
import { PromptFormat } from '../types';

/**
 * Controller for template-related operations
 * Follows Single Responsibility Principle
 */
@Injectable('TemplateController')
export class TemplateController {
    constructor(
        @Inject(SERVICE_TOKENS.GeneratePromptUseCase) private generatePromptUseCase: GeneratePromptUseCase,
        @Inject(SERVICE_TOKENS.ManageTemplatesUseCase) private manageTemplatesUseCase: ManageTemplatesUseCase
    ) {}

    /**
     * Handle form submission for prompt generation
     */
    async handleSubmitForm(templateId: string, formData: { [key: string]: string }, format: PromptFormat = PromptFormat.NORMAL): Promise<void> {
        try {
            const request: GeneratePromptRequest = {
                templateId,
                formData,
                format,
                saveToHistory: true
            };

            const result = await this.generatePromptUseCase.execute(request);

            if (result.isFailure) {
                await this.showValidationErrors(result.error!);
                return;
            }

            const response = result.value!;
            
            // Display the prompt in a new document
            const document = await vscode.workspace.openTextDocument({
                content: response.prompt,
                language: format === PromptFormat.JSON ? 'json' : 'markdown'
            });
            
            await vscode.window.showTextDocument(document);
            
            // Copy to clipboard
            await vscode.env.clipboard.writeText(response.prompt);
            
            // Show success message
            const wordCount = response.metadata.wordCount;
            const hasStudentMode = response.metadata.hasStudentMode ? ' (Mode étudiant activé)' : '';
            
            const formatMessage = format === PromptFormat.JSON ? ' (Format JSON)' : '';
            vscode.window.showInformationMessage(
                `✅ Prompt généré avec succès ! (${wordCount} mots)${hasStudentMode}${formatMessage}\n` +
                `Il est affiché dans un nouvel onglet et copié dans le presse-papier.`
            );

        } catch (error) {
            console.error('Error in TemplateController.handleSubmitForm:', error);
            vscode.window.showErrorMessage(`Erreur lors de la génération du prompt: ${error}`);
        }
    }

    /**
     * Handle real-time preview updates
     */
    async handlePreviewUpdate(templateId: string, formData: { [key: string]: string }, format: PromptFormat = PromptFormat.NORMAL): Promise<string> {
        try {
            const result = await this.generatePromptUseCase.preview({
                templateId,
                formData,
                format
            });

            if (result.isFailure) {
                return `Erreur lors de la génération de la prévisualisation: ${result.error}`;
            }

            return result.value || '';

        } catch (error) {
            console.error('Error in TemplateController.handlePreviewUpdate:', error);
            return 'Erreur lors de la génération de la prévisualisation';
        }
    }

    /**
     * Handle template selection
     */
    async handleTemplateSelection(templateId: string): Promise<Result<any>> {
        try {
            const result = await this.manageTemplatesUseCase.getTemplate(templateId);
            
            if (result.isFailure) {
                vscode.window.showErrorMessage(`Template ${templateId} non trouvé`);
                return Result.fail(result.error!);
            }

            return Result.ok(result.value);

        } catch (error) {
            console.error('Error in TemplateController.handleTemplateSelection:', error);
            vscode.window.showErrorMessage(`Erreur lors de la sélection du template: ${error}`);
            return Result.fail(`Erreur lors de la sélection du template: ${error}`);
        }
    }

    /**
     * Handle toggle favorite
     */
    async handleToggleFavorite(templateId: string): Promise<void> {
        try {
            const templateResult = await this.manageTemplatesUseCase.getTemplate(templateId);
            if (templateResult.isFailure) {
                vscode.window.showErrorMessage(`Template ${templateId} non trouvé`);
                return;
            }

            const favoriteResult = await this.manageTemplatesUseCase.toggleFavorite(templateId);
            if (favoriteResult.isFailure) {
                vscode.window.showErrorMessage(`Erreur lors de la mise à jour des favoris: ${favoriteResult.error}`);
                return;
            }

            const template = templateResult.value!;
            const isFavorite = favoriteResult.value!;
            
            const message = isFavorite 
                ? `⭐ "${template.name}" ajouté aux favoris`
                : `💫 "${template.name}" retiré des favoris`;
            
            vscode.window.showInformationMessage(message);

        } catch (error) {
            console.error('Error in TemplateController.handleToggleFavorite:', error);
            vscode.window.showErrorMessage(`Erreur lors de la mise à jour des favoris: ${error}`);
        }
    }

    /**
     * Handle custom template loading
     */
    async handleLoadCustomTemplate(yamlContent: string, fileName: string): Promise<void> {
        try {
            const result = await this.manageTemplatesUseCase.importTemplate(yamlContent, fileName);
            
            if (result.isFailure) {
                vscode.window.showErrorMessage(`Erreur lors du chargement du template: ${result.error}`);
                return;
            }

            const template = result.value!;
            vscode.window.showInformationMessage(`Template "${template.name}" chargé avec succès !`);

        } catch (error) {
            console.error('Error in TemplateController.handleLoadCustomTemplate:', error);
            vscode.window.showErrorMessage(`Erreur lors du chargement du template: ${error}`);
        }
    }

    /**
     * Handle template deletion
     */
    async handleDeleteTemplate(templateId: string): Promise<boolean> {
        try {
            // Confirm deletion
            const answer = await vscode.window.showWarningMessage(
                'Êtes-vous sûr de vouloir supprimer ce template personnalisé ?',
                { modal: true },
                'Oui',
                'Non'
            );

            if (answer !== 'Oui') {
                return false;
            }

            const result = await this.manageTemplatesUseCase.deleteCustomTemplate(templateId);
            
            if (result.isFailure) {
                vscode.window.showErrorMessage(`Erreur lors de la suppression: ${result.error}`);
                return false;
            }

            vscode.window.showInformationMessage('Template supprimé avec succès !');
            return true;

        } catch (error) {
            console.error('Error in TemplateController.handleDeleteTemplate:', error);
            vscode.window.showErrorMessage(`Erreur lors de la suppression: ${error}`);
            return false;
        }
    }

    /**
     * Get all templates for display
     */
    async getAllTemplates(): Promise<any[]> {
        try {
            const result = await this.manageTemplatesUseCase.getAllTemplates();
            
            if (result.isFailure) {
                console.error('Error getting templates:', result.error);
                return [];
            }

            return result.value!.templates;

        } catch (error) {
            console.error('Error in TemplateController.getAllTemplates:', error);
            return [];
        }
    }

    /**
     * Search templates
     */
    async searchTemplates(query: string, filters?: any): Promise<any[]> {
        try {
            const result = await this.manageTemplatesUseCase.searchTemplates(query, filters);
            
            if (result.isFailure) {
                console.error('Error searching templates:', result.error);
                return [];
            }

            return result.value!;

        } catch (error) {
            console.error('Error in TemplateController.searchTemplates:', error);
            return [];
        }
    }

    /**
     * Validate form data in real-time
     */
    async validateForm(templateId: string, formData: { [key: string]: string }): Promise<any> {
        try {
            const result = await this.generatePromptUseCase.validateOnly({
                templateId,
                formData
            });

            if (result.isFailure) {
                return { isValid: false, errors: [result.error] };
            }

            return result.value;

        } catch (error) {
            console.error('Error in TemplateController.validateForm:', error);
            return { isValid: false, errors: [`Validation error: ${error}`] };
        }
    }

    /**
     * Show validation errors to user
     */
    private async showValidationErrors(errorMessage: string): Promise<void> {
        // Extract individual errors if the error message contains validation details
        if (errorMessage.includes('Validation failed:')) {
            const errors = errorMessage.replace('Validation failed: ', '');
            await vscode.window.showErrorMessage(
                `Erreurs de validation:\n${errors}`,
                { modal: true }
            );
        } else {
            await vscode.window.showErrorMessage(errorMessage);
        }
    }
}
