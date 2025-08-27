import { Injectable } from '../di/DIContainer';
import { IPromptFormatter } from '../interfaces/IPromptFormatter';
import { TemplateData } from '../types/template';
import { SERVICE_TOKENS } from '../interfaces';
import { PromptFormat } from '../types';

/**
 * Service de formatage JSON pour les prompts
 * Suit le principe de responsabilité unique
 */
@Injectable(SERVICE_TOKENS.JSONPromptFormatter)
export class JSONPromptFormatter implements IPromptFormatter {

    /**
     * Formate un prompt selon le format spécifié
     */
    format(
        prompt: string, 
        template: TemplateData, 
        formData: { [key: string]: string }, 
        format: PromptFormat
    ): string {
        if (format === PromptFormat.NORMAL) {
            return prompt;
        }

        if (format === PromptFormat.JSON) {
            return this.formatAsJSON(prompt, template, formData);
        }

        return prompt;
    }

    /**
     * Vérifie si le format est supporté par ce formatter
     */
    supports(format: PromptFormat): boolean {
        return format === PromptFormat.JSON || format === PromptFormat.NORMAL;
    }

    /**
     * Formate le prompt au format JSON
     */
    private formatAsJSON(
        prompt: string, 
        template: TemplateData, 
        formData: { [key: string]: string }
    ): string {
        // Extraire les informations pertinentes du formData (exclure les champs vides et studentMode)
        const formattedData: { [key: string]: string } = {};
        
        Object.entries(formData).forEach(([key, value]) => {
            if (value && String(value).trim() !== '' && String(value) !== 'false' && key !== 'studentMode') {
                formattedData[key] = String(value);
            }
        });

        // Construire l'objet JSON structuré
        const jsonOutput = {
            template: {
                id: template.id,
                name: template.name,
                description: template.description
            },
            input_data: formattedData,
            generated_prompt: prompt,
            metadata: {
                student_mode: formData.studentMode === 'true',
                generated_at: new Date().toISOString(),
                word_count: prompt.split(/\s+/).length
            }
        };

        return JSON.stringify(jsonOutput, null, 2);
    }
}
