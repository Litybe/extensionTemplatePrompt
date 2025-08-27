import { Injectable, Inject } from '../di/DIContainer';
import { IPromptGenerator, PromptGenerationOptions } from '../interfaces/IPromptGenerator';
import { IPromptFormatter } from '../interfaces/IPromptFormatter';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateData } from '../types/template';
import { PromptFormat } from '../types';

/**
 * Service responsible for prompt generation operations only
 * Follows Single Responsibility Principle
 */
@Injectable(SERVICE_TOKENS.PromptGenerator)
export class PromptGenerationService implements IPromptGenerator {

    constructor(
        @Inject(SERVICE_TOKENS.IPromptFormatter) private promptFormatter: IPromptFormatter
    ) {}

    /**
     * Generate prompt from template and form data
     */
    generate(template: TemplateData, formData: { [key: string]: string }, options?: PromptGenerationOptions): string {
        let prompt = '';
        
        // Use template prompt or generate default
        if (!template.promptTemplate) {
            prompt = this.generateDefault(template, formData);
        } else {
            prompt = this.processTemplate(template.promptTemplate, formData);
            
            // Process conditional blocks if enabled
            if (options?.processConditionals !== false) {
                prompt = this.processConditionalBlocks(prompt, formData);
            }
        }

        // Add student mode instructions if enabled
        const shouldIncludeStudentMode = options?.includeStudentMode !== false && formData.studentMode === 'true';
        if (shouldIncludeStudentMode) {
            prompt = this.addStudentModeInstructions(prompt);
        }

        return prompt.trim();
    }

    /**
     * Generate prompt with specific format
     */
    generateWithFormat(
        template: TemplateData, 
        formData: { [key: string]: string }, 
        format: PromptFormat = PromptFormat.NORMAL, 
        options?: PromptGenerationOptions
    ): string {
        // Generate base prompt
        const basePrompt = this.generate(template, formData, options);
        
        // Format according to requested format
        return this.promptFormatter.format(basePrompt, template, formData, format);
    }

    /**
     * Generate default prompt when no template provided
     */
    generateDefault(template: TemplateData, formData: { [key: string]: string }): string {
        let prompt = `Créer un ${template.name}.\n\n`;
        
        for (const field of template.fields) {
            const value = formData[field.key];
            if (value && value.trim() !== '' && field.key !== 'studentMode') {
                prompt += `${field.label}: ${value}\n`;
            }
        }
        
        return prompt;
    }

    /**
     * Process template with variable substitution
     */
    private processTemplate(template: string, formData: { [key: string]: string }): string {
        let processed = template;
        
        // Replace variables {{variable}}
        for (const [key, value] of Object.entries(formData)) {
            const regex = new RegExp(`{{${this.escapeRegex(key)}}}`, 'g');
            processed = processed.replace(regex, value || '');
        }

        // Replace variables with transformations {{variable|transform}}
        processed = processed.replace(/{{(\w+)\|(\w+)}}/g, (match, variable, transform) => {
            const value = formData[variable] || '';
            return this.applyTransformation(value, transform);
        });

        return processed;
    }

    /**
     * Process conditional blocks in template
     */
    processConditionalBlocks(prompt: string, formData: { [key: string]: string }): string {
        let processed = prompt;

        // Handle {% if condition %}...{% endif %} blocks
        const ifElseRegex = /{%\s*if\s+(.+?)\s*%}([\s\S]*?)(?:{%\s*else\s*%}([\s\S]*?))?{%\s*endif\s*%}/g;
        
        processed = processed.replace(ifElseRegex, (match, condition, ifBlock, elseBlock = '') => {
            const isConditionTrue = this.evaluateTemplateCondition(condition, formData);
            return isConditionTrue ? ifBlock : elseBlock;
        });

        // Handle {% unless condition %}...{% endunless %} blocks
        const unlessRegex = /{%\s*unless\s+(.+?)\s*%}([\s\S]*?){%\s*endunless\s*%}/g;
        processed = processed.replace(unlessRegex, (match, condition, block) => {
            const isConditionTrue = this.evaluateTemplateCondition(condition, formData);
            return isConditionTrue ? '' : block;
        });

        // Handle {% for item in array %}...{% endfor %} blocks (basic support)
        const forRegex = /{%\s*for\s+(\w+)\s+in\s+(\w+)\s*%}([\s\S]*?){%\s*endfor\s*%}/g;
        processed = processed.replace(forRegex, (match, itemVar, arrayVar, block) => {
            const arrayData = formData[arrayVar];
            if (!arrayData) return '';
            
            try {
                const items = JSON.parse(arrayData);
                if (Array.isArray(items)) {
                    return items.map(item => 
                        block.replace(new RegExp(`{{${itemVar}}}`, 'g'), String(item))
                    ).join('');
                }
            } catch {
                // If not valid JSON, treat as comma-separated string
                const items = arrayData.split(',').map(s => s.trim());
                return items.map(item => 
                    block.replace(new RegExp(`{{${itemVar}}}`, 'g'), item)
                ).join('');
            }
            
            return '';
        });

        return processed;
    }

    /**
     * Add student mode instructions to prompt
     */
    addStudentModeInstructions(prompt: string): string {
        const studentInstructions = `
🎓 **MODE ÉTUDIANT ACTIVÉ** 🎓

Tu es maintenant en mode pédagogique avancé. Voici tes instructions spéciales :

📚 **APPROCHE PÉDAGOGIQUE :**
- Explique CHAQUE étape de ton raisonnement
- Justifie TOUS tes choix techniques
- Donne des exemples concrets et pratiques
- Utilise des analogies simples quand c'est pertinent

🔍 **STRUCTURE DE TA RÉPONSE :**
1. **📋 Analyse de la demande** : Reformule ce qui est demandé
2. **🎯 Plan d'action** : Liste les étapes principales
3. **⚙️ Implémentation détaillée** : Code avec explications ligne par ligne
4. **🧪 Tests et validation** : Comment vérifier que ça fonctionne
5. **💡 Bonnes pratiques** : Conseils et optimisations
6. **🚀 Pour aller plus loin** : Suggestions d'améliorations

📝 **STYLE D'EXPLICATION :**
- Utilise des emojis pour structurer
- Explique le "pourquoi" pas seulement le "comment"
- Mentionne les erreurs courantes à éviter
- Donne des ressources pour approfondir
- Pose des questions pour vérifier la compréhension

---

**DEMANDE ORIGINALE :**
${prompt}

**RÉPONSE DÉTAILLÉE :**`;

        return studentInstructions;
    }

    /**
     * Evaluate template condition
     */
    private evaluateTemplateCondition(condition: string, formData: { [key: string]: string }): boolean {
        // Simple condition parsing: variable == "value" or variable != "value"
        const eqMatch = condition.match(/(\w+)\s*==\s*"([^"]+)"/);
        if (eqMatch) {
            const [, variable, value] = eqMatch;
            return formData[variable] === value;
        }

        const neMatch = condition.match(/(\w+)\s*!=\s*"([^"]+)"/);
        if (neMatch) {
            const [, variable, value] = neMatch;
            return formData[variable] !== value;
        }

        // Boolean evaluation: just variable name
        const boolMatch = condition.match(/^(\w+)$/);
        if (boolMatch) {
            const variable = boolMatch[1];
            const value = formData[variable];
            return Boolean(value && String(value) !== 'false' && String(value) !== '0' && String(value) !== '');
        }

        // Negation: !variable
        const notMatch = condition.match(/^!(\w+)$/);
        if (notMatch) {
            const variable = notMatch[1];
            const value = formData[variable];
            return !value || String(value) === 'false' || String(value) === '0' || String(value) === '';
        }

        return false;
    }

    /**
     * Apply transformation to value
     */
    private applyTransformation(value: string, transform: string): string {
        switch (transform.toLowerCase()) {
            case 'uppercase':
            case 'upper':
                return value.toUpperCase();
            case 'lowercase':
            case 'lower':
                return value.toLowerCase();
            case 'capitalize':
                return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
            case 'title':
                return value.replace(/\w\S*/g, (txt) => 
                    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
            case 'trim':
                return value.trim();
            case 'length':
                return String(value.length);
            case 'reverse':
                return value.split('').reverse().join('');
            default:
                return value;
        }
    }

    /**
     * Escape regex special characters
     */
    private escapeRegex(str: string): string {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
}
