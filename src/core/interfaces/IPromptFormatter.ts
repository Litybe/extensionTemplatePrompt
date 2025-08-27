import { TemplateData } from '../types/template';
import { PromptFormat } from '../types';

/**
 * Interface pour les services de formatage de prompts
 * Suit le principe de responsabilité unique et d'inversion de dépendance
 */
export interface IPromptFormatter {
    /**
     * Formate un prompt selon le format spécifié
     */
    format(
        prompt: string, 
        template: TemplateData, 
        formData: { [key: string]: string }, 
        format: PromptFormat
    ): string;

    /**
     * Vérifie si le format est supporté par ce formatter
     */
    supports(format: PromptFormat): boolean;
}

