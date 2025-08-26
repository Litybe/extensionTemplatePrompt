import * as vscode from 'vscode';
import { TemplateData, TemplateField } from '../types/template';
import { TemplateLoader } from '../../templates/loader/templateLoader';

export class TemplateService {
    private templateLoader: TemplateLoader;
    private templates: TemplateData[] = [];

    constructor(context: vscode.ExtensionContext) {
        this.templateLoader = new TemplateLoader(context);
        this.loadTemplates();
    }

    /**
     * Charge tous les templates
     */
    loadTemplates(): void {
        this.templates = this.templateLoader.loadAllTemplates();
    }

    /**
     * Obtient tous les templates
     */
    getAllTemplates(): TemplateData[] {
        return this.templates.map(template => this.addStudentModeField(template));
    }

    /**
     * Obtient un template par son ID
     */
    getTemplateById(id: string): TemplateData | undefined {
        const template = this.templates.find(t => t.id === id);
        return template ? this.addStudentModeField(template) : undefined;
    }

    /**
     * Obtient les templates par défaut
     */
    getDefaultTemplates(): TemplateData[] {
        return this.templates.filter(t => !t.isCustom);
    }

    /**
     * Obtient les templates personnalisés
     */
    getCustomTemplates(): TemplateData[] {
        return this.templates.filter(t => t.isCustom);
    }

    /**
     * Charge un template depuis un contenu YAML
     */
    loadTemplateFromContent(yamlContent: string, fileName: string): TemplateData | null {
        return this.templateLoader.loadTemplateFromContent(yamlContent, fileName);
    }

    /**
     * Sauvegarde un template personnalisé
     */
    saveCustomTemplate(template: TemplateData): boolean {
        const success = this.templateLoader.saveCustomTemplate(template);
        if (success) {
            this.loadTemplates(); // Recharger les templates
        }
        return success;
    }

    /**
     * Supprime un template personnalisé
     */
    deleteCustomTemplate(templateId: string): boolean {
        const success = this.templateLoader.deleteCustomTemplate(templateId);
        if (success) {
            this.loadTemplates(); // Recharger les templates
        }
        return success;
    }

    /**
     * Valide les données d'un formulaire de template
     */
    validateFormData(template: TemplateData, formData: { [key: string]: string }): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];
        const visibleFields = this.getVisibleFields(template, formData);

        for (const field of visibleFields) {
            const value = formData[field.key];
            const fieldErrors = this.validateField(field, value);
            errors.push(...fieldErrors.map(error => `${field.label}: ${error}`));
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Valide un champ individuel
     */
    private validateField(field: TemplateField, value: string): string[] {
        const errors: string[] = [];

        // Validation required
        if (field.required && (!value || value.trim() === '')) {
            errors.push('Ce champ est obligatoire');
        }

        if (value && value.trim() !== '') {
            // Validation pattern
            if (field.pattern && !new RegExp(field.pattern).test(value)) {
                errors.push(field.validationMessage || 'Format invalide');
            }

            // Validation numérique
            if (field.type === 'number') {
                const numValue = parseFloat(value);
                if (isNaN(numValue)) {
                    errors.push('Doit être un nombre valide');
                } else {
                    if (field.min !== undefined && numValue < field.min) {
                        errors.push(`Doit être supérieur ou égal à ${field.min}`);
                    }
                    if (field.max !== undefined && numValue > field.max) {
                        errors.push(`Doit être inférieur ou égal à ${field.max}`);
                    }
                }
            }

            // Validation email
            if (field.type === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    errors.push('Adresse email invalide');
                }
            }

            // Validation URL
            if (field.type === 'url') {
                try {
                    new URL(value);
                } catch {
                    errors.push('URL invalide');
                }
            }
        }

        return errors;
    }

    /**
     * Filtre les champs visibles selon les dépendances avec opérateurs avancés
     */
    getVisibleFields(template: TemplateData, formData: { [key: string]: string }): TemplateField[] {
        return template.fields.filter(field => {
            if (!field.dependsOn) {
                return true;
            }

            const dependentValue = formData[field.dependsOn.field];
            return this.evaluateCondition(field.dependsOn, dependentValue);
        });
    }

    /**
     * Évalue une condition avec opérateurs avancés
     */
    private evaluateCondition(condition: any, dependentValue: string | undefined): boolean {
        const operator = condition.operator || '==';
        const value = condition.value;
        const depValue = dependentValue || '';

        switch (operator) {
            case '!=':
                return depValue !== value;
            case '>':
                return parseFloat(depValue) > parseFloat(value);
            case '<':
                return parseFloat(depValue) < parseFloat(value);
            case 'contains':
                return depValue.includes(value);
            case 'startsWith':
                return depValue.startsWith(value);
            case 'endsWith':
                return depValue.endsWith(value);
            case '==':
            default:
                return depValue === value;
        }
    }

    /**
     * Génère le prompt final à partir du template et des données du formulaire
     */
    generatePrompt(template: TemplateData, formData: { [key: string]: string }): string {
        let prompt = '';
        
        if (!template.promptTemplate) {
            prompt = this.generateDefaultPrompt(template, formData);
        } else {
            // Remplacer les variables dans le template
            prompt = template.promptTemplate;
            
            // Remplacer les variables {{variable}}
            for (const [key, value] of Object.entries(formData)) {
                const regex = new RegExp(`{{${key}}}`, 'g');
                prompt = prompt.replace(regex, value || '');
            }

            // Gérer les conditions {% if condition %}...{% endif %}
            prompt = this.processConditionalBlocks(prompt, formData);
        }

        // Ajouter les instructions du mode étudiant si activé
        if (formData.studentMode === 'true') {
            prompt = this.addStudentModeInstructions(prompt);
        }

        return prompt;
    }

    /**
     * Génère un prompt par défaut si aucun template n'est défini
     */
    private generateDefaultPrompt(template: TemplateData, formData: { [key: string]: string }): string {
        let prompt = `Créer un ${template.name}.\n\n`;
        
        for (const field of template.fields) {
            const value = formData[field.key];
            if (value && value.trim() !== '') {
                prompt += `${field.label}: ${value}\n`;
            }
        }
        
        return prompt;
    }

    /**
     * Traite les blocs conditionnels dans le prompt
     */
    private processConditionalBlocks(prompt: string, formData: { [key: string]: string }): string {
        // Gérer les conditions {% if field == "value" %}...{% endif %}
        const conditionalRegex = /{%\s*if\s+(\w+)\s*==\s*"([^"]+)"\s*%}([\s\S]*?){%\s*endif\s*%}/g;
        
        return prompt.replace(conditionalRegex, (match, field, value, content) => {
            const fieldValue = formData[field];
            return fieldValue === value ? content : '';
        });
    }

    /**
     * Ajoute les instructions du mode étudiant au prompt
     */
    private addStudentModeInstructions(prompt: string): string {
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
     * Ajoute automatiquement le champ "Mode étudiant" à un template
     */
    private addStudentModeField(template: TemplateData): TemplateData {
        // Vérifier si le champ existe déjà
        const hasStudentMode = template.fields.some(field => field.key === 'studentMode');
        
        if (!hasStudentMode) {
            // Créer une copie du template avec le nouveau champ
            const studentModeField: TemplateField = {
                key: 'studentMode',
                label: '🎓 Mode étudiant',
                type: 'checkbox',
                required: false,
                defaultValue: 'false',
                placeholder: 'Activer pour des explications détaillées étape par étape'
            };
            
            return {
                ...template,
                fields: [...template.fields, studentModeField]
            };
        }
        
        return template;
    }

    /**
     * Obtient le chemin des templates personnalisés
     */
    getCustomTemplatesPath(): string {
        return this.templateLoader.getCustomTemplatesPath();
    }
}
