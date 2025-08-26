import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { TemplateData } from '../../core/types/template';
import { YamlParser } from '../parser/yamlParser';

export class TemplateLoader {
    private templates: TemplateData[] = [];
    private defaultTemplatesPath: string;
    private customTemplatesPath: string;

    constructor(context: vscode.ExtensionContext) {
        this.defaultTemplatesPath = path.join(context.extensionPath, 'templates');
        this.customTemplatesPath = path.join(context.globalStorageUri?.fsPath || context.extensionPath, 'custom-templates');
        
        // Créer le dossier des templates personnalisés s'il n'existe pas
        if (!fs.existsSync(this.customTemplatesPath)) {
            fs.mkdirSync(this.customTemplatesPath, { recursive: true });
        }
    }

    /**
     * Charge tous les templates (par défaut + personnalisés)
     */
    loadAllTemplates(): TemplateData[] {
        this.templates = [];
        
        // Charger les templates par défaut
        this.loadDefaultTemplates();
        
        // Charger les templates personnalisés
        this.loadCustomTemplates();
        
        return this.templates;
    }

    /**
     * Charge les templates par défaut depuis les fichiers YAML
     */
    private loadDefaultTemplates(): void {
        try {
            if (!fs.existsSync(this.defaultTemplatesPath)) {
                console.warn('Dossier des templates par défaut non trouvé:', this.defaultTemplatesPath);
                return;
            }
            
            const files = fs.readdirSync(this.defaultTemplatesPath);
            const yamlFiles = files.filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
            
            for (const file of yamlFiles) {
                try {
                    const filePath = path.join(this.defaultTemplatesPath, file);
                    const yamlContent = fs.readFileSync(filePath, 'utf8');
                    const template = YamlParser.parseYamlTemplate(yamlContent, filePath);
                    
                    if (template) {
                        template.isCustom = false; // Marquer comme template par défaut
                        this.templates.push(template);
                    }
                } catch (error) {
                    console.error(`Erreur lors du chargement du template par défaut ${file}:`, error);
                    vscode.window.showWarningMessage(`Erreur dans le template par défaut ${file}: ${error}`);
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des templates par défaut:', error);
        }
    }

    /**
     * Charge les templates personnalisés depuis les fichiers YAML
     */
    private loadCustomTemplates(): void {
        try {
            if (!fs.existsSync(this.customTemplatesPath)) {
                return;
            }
            
            const files = fs.readdirSync(this.customTemplatesPath);
            const yamlFiles = files.filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
            
            for (const file of yamlFiles) {
                try {
                    const filePath = path.join(this.customTemplatesPath, file);
                    const yamlContent = fs.readFileSync(filePath, 'utf8');
                    const template = YamlParser.parseYamlTemplate(yamlContent, filePath);
                    
                    if (template) {
                        template.isCustom = true; // Marquer comme template personnalisé
                        // Vérifier si le template existe déjà (pour éviter les doublons)
                        const existingIndex = this.templates.findIndex(t => t.id === template.id);
                        if (existingIndex >= 0) {
                            this.templates[existingIndex] = template;
                        } else {
                            this.templates.push(template);
                        }
                    }
                } catch (error) {
                    console.error(`Erreur lors du chargement du template personnalisé ${file}:`, error);
                    vscode.window.showWarningMessage(`Erreur dans le template personnalisé ${file}: ${error}`);
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des templates personnalisés:', error);
        }
    }

    /**
     * Charge un template depuis un contenu YAML
     */
    loadTemplateFromContent(yamlContent: string, fileName: string): TemplateData | null {
        return YamlParser.parseYamlTemplate(yamlContent, fileName);
    }

    /**
     * Sauvegarde un template personnalisé
     */
    saveCustomTemplate(template: TemplateData): boolean {
        try {
            const fileName = `${template.id}.yaml`;
            const filePath = path.join(this.customTemplatesPath, fileName);
            
            const yamlContent = this.templateToYaml(template);
            fs.writeFileSync(filePath, yamlContent, 'utf8');
            
            // Recharger les templates
            this.loadAllTemplates();
            
            return true;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde du template:', error);
            return false;
        }
    }

    /**
     * Supprime un template personnalisé
     */
    deleteCustomTemplate(templateId: string): boolean {
        try {
            // Trouver le template pour obtenir son filePath
            const template = this.templates.find(t => t.id === templateId && t.isCustom);
            let filePath: string;
            
            if (template && template.filePath) {
                // Utiliser le filePath du template s'il existe
                filePath = template.filePath;
            } else {
                // Fallback: reconstituer le nom du fichier
                const fileName = `${templateId}.yaml`;
                filePath = path.join(this.customTemplatesPath, fileName);
            }
            
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                
                // Recharger les templates
                this.loadAllTemplates();
                
                return true;
            } else {
                return false;
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du template:', error);
            return false;
        }
    }

    /**
     * Convertit un TemplateData en YAML
     */
    private templateToYaml(template: TemplateData): string {
        let yaml = `name: "${template.name}"\n`;
        yaml += `description: "${template.description}"\n`;
        yaml += `id: "${template.id}"\n`;
        yaml += `fields:\n`;
        
        template.fields.forEach(field => {
            yaml += `  - key: "${field.key}"\n`;
            yaml += `    label: "${field.label}"\n`;
            yaml += `    type: "${field.type}"\n`;
            
            if (field.options) {
                yaml += `    options: ${JSON.stringify(field.options)}\n`;
            }
            
            if (field.required) {
                yaml += `    required: true\n`;
            }
            
            if (field.placeholder) {
                yaml += `    placeholder: "${field.placeholder}"\n`;
            }
            
            if (field.dependsOn) {
                yaml += `    dependsOn:\n`;
                yaml += `      field: "${field.dependsOn.field}"\n`;
                yaml += `      value: "${field.dependsOn.value}"\n`;
            }
        });
        
        if (template.promptTemplate) {
            yaml += `prompt_template: |\n`;
            yaml += `  ${template.promptTemplate.split('\n').join('\n  ')}\n`;
        }
        
        return yaml;
    }

    /**
     * Obtient tous les templates chargés
     */
    getTemplates(): TemplateData[] {
        return this.templates;
    }

    /**
     * Obtient un template par son ID
     */
    getTemplateById(id: string): TemplateData | undefined {
        return this.templates.find(t => t.id === id);
    }

    /**
     * Obtient le chemin des templates personnalisés
     */
    getCustomTemplatesPath(): string {
        return this.customTemplatesPath;
    }
}
