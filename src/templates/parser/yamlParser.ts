import * as vscode from 'vscode';
import { TemplateData, YamlTemplate } from '../../core/types/template';

export class YamlParser {
    /**
     * Parse un contenu YAML en TemplateData
     */
    static parseYamlTemplate(yamlContent: string, filePath: string): TemplateData | null {
        try {
            const yamlData = this.parseSimpleYaml(yamlContent);
            

            
            if (!yamlData.name || !yamlData.id || !yamlData.fields) {
                throw new Error('Template YAML invalide: name, id et fields sont obligatoires');
            }
            
            // Vérifier et ajouter les champs manquants référencés dans dependsOn
            this.addMissingDependentFields(yamlData);
            

            
            const template: TemplateData = {
                id: yamlData.id,
                name: yamlData.name,
                description: yamlData.description || '',
                fields: yamlData.fields.map((field: any) => ({
                    key: field.key,
                    label: field.label,
                    type: field.type,
                    options: field.options,
                    required: field.required || false,
                    placeholder: field.placeholder,
                    dependsOn: field.dependsOn
                })),
                isCustom: true,
                filePath: filePath,
                // Supporter les deux formats : prompt_template et promptTemplate
                promptTemplate: yamlData.prompt_template || yamlData.promptTemplate
            };
            

            
            return template;
        } catch (error) {
            vscode.window.showErrorMessage(`Erreur parsing YAML: ${error}`);
            return null;
        }
    }

    /**
     * Parse YAML simple sans dépendances externes
     */
    private static parseSimpleYaml(yamlContent: string): any {
        
        const lines = yamlContent.split('\n');
        const result: any = {};
        let inMultiline = false;
        let multilineKey = '';
        let multilineValue = '';
        let indentLevel = 0;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            if (trimmed === '' || trimmed.startsWith('#')) continue;
            
            const indent = line.length - line.trimStart().length;
            
            // Gérer les multilignes avec |
            if (inMultiline) {
                if (indent > indentLevel || trimmed === '') {
                    multilineValue += (multilineValue ? '\n' : '') + line.slice(indentLevel + 2);
                    continue;
                } else {
                    result[multilineKey] = multilineValue;
                    inMultiline = false;
                    multilineValue = '';
                }
            }
            
            if (trimmed.includes(': |')) {
                const key = trimmed.split(': |')[0];
                multilineKey = key;
                inMultiline = true;
                indentLevel = indent;
                continue;
            }
            
            // Gérer les champs multilignes qui commencent directement (comme prompt_template)
            if (trimmed === 'prompt_template: |') {
                multilineKey = 'prompt_template';
                inMultiline = true;
                indentLevel = indent;
                continue;
            }
            
            // Gérer aussi promptTemplate (format camelCase)
            if (trimmed === 'promptTemplate: |') {
                multilineKey = 'promptTemplate';
                inMultiline = true;
                indentLevel = indent;
                continue;
            }
            
            // Gérer les champs simples (name, description, id)
            if (trimmed.includes(': ') && !trimmed.startsWith('- ')) {
                const [key, ...valueParts] = trimmed.split(': ');
                const value = valueParts.join(': ').replace(/^["']|["']$/g, '');
                
                if (key === 'fields') {
                    result.fields = [];
                } else {
                    result[key] = value;
                }
            }
            
            // Gérer les éléments de tableau fields
            if (trimmed.startsWith('- key:')) {
                if (!result.fields) result.fields = [];
                
                const fieldData: any = {};
                result.fields.push(fieldData);
                
                // Indentation de la ligne du field courant (ex: "  - key: ...")
                const fieldIndent = indent;
                
                // Parser le field object
                let j = i;
                while (j < lines.length) {
                    const rawFieldLine = lines[j];
                    const fieldLine = rawFieldLine.trim();
                    const currentIndent = rawFieldLine.length - rawFieldLine.trimStart().length;
                    
                    if (fieldLine === '' || fieldLine.startsWith('#')) {
                        j++;
                        continue;
                    }
                    
                    // Si on revient à une indentation <= à celle du field, on sort (fin de l'objet field)
                    if (j > i && currentIndent <= fieldIndent) {
                        break;
                    }
                    
                    // Nouveau field au même niveau
                    if (j > i && fieldLine.startsWith('- ')) break;
                    
                    if (fieldLine.includes(': ')) {
                        const [key, ...valueParts] = fieldLine.replace('- ', '').split(': ');
                        let value: any = valueParts.join(': ').replace(/^["']|["']$/g, '');
                        
                        if (key === 'options' && typeof value === 'string' && value.startsWith('[')) {
                            try {
                                value = JSON.parse(value);
                            } catch (e) {
                                const strValue = value as string;
                                const parsedValue = strValue.replace(/[\[\]"]/g, '').split(',').map((s: string) => s.trim());
                                value = parsedValue;
                            }
                        } else if (key === 'required') {
                            fieldData[key.trim()] = value === 'true';
                            j++;
                            continue;
                        } else if (key === 'dependsOn') {
                            // Gérer dependsOn (objet imbriqué)
                            const dependsOn: any = {};
                            j++;
                            while (j < lines.length) {
                                const depRaw = lines[j];
                                const depTrim = depRaw.trim();
                                const depIndent = depRaw.length - depRaw.trimStart().length;
                                
                                // Reste dans le bloc dependsOn tant que l'indentation est plus grande
                                if (!depTrim || depTrim.startsWith('- ') || depIndent <= currentIndent) break;
                                
                                if (depTrim.includes(': ')) {
                                    const [depKey, depValue] = depTrim.split(': ');
                                    dependsOn[depKey] = depValue.replace(/^["']|["']$/g, '');
                                }
                                j++;
                            }
                            value = dependsOn;
                            j--; // Revenir en arrière car la boucle va incrémenter
                        }
                        
                        fieldData[key.trim()] = value;
                    }
                    j++;
                }
                i = j - 1;
            }
        }
        
        // Finir le multiline si on était dedans
        if (inMultiline) {
            result[multilineKey] = multilineValue;
        }
        

        
        return result;
    }

    /**
     * Ajoute les champs manquants référencés dans dependsOn
     */
    private static addMissingDependentFields(yamlData: any): void {
        const referencedFields = new Set<string>();
        yamlData.fields.forEach((field: any) => {
            if (field.dependsOn && field.dependsOn.field) {
                referencedFields.add(field.dependsOn.field);
            }
        });
        
        // Ajouter les champs manquants comme des champs select avec les valeurs trouvées
        const existingFieldKeys = new Set(yamlData.fields.map((f: any) => f.key));
        referencedFields.forEach(fieldKey => {
            if (!existingFieldKeys.has(fieldKey)) {
                // Trouver les valeurs possibles en analysant les dependsOn
                const possibleValues = new Set<string>();
                yamlData.fields.forEach((field: any) => {
                    if (field.dependsOn && field.dependsOn.field === fieldKey) {
                        possibleValues.add(field.dependsOn.value);
                    }
                });
                
                // Ajouter une option "Non" par défaut
                possibleValues.add('Non');
                
                const newField = {
                    key: fieldKey,
                    label: fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1).replace(/([A-Z])/g, ' $1'),
                    type: 'select',
                    options: Array.from(possibleValues),
                    required: false
                };
                
                yamlData.fields.unshift(newField); // Ajouter au début pour que les dépendances soient résolues
            }
        });
    }
}
