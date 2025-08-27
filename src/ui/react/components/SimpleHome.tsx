import React, { useState } from 'react';
import { postMessage } from '../utils/vscode';
import CustomTemplateUploader from './upload/CustomTemplateUploader';

// Plus besoin de l'API VS Code - on utilise postMessage qui fonctionne avec Cursor

// Styles CSS pour les animations
const styles = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;

// Injecter les styles dans le document
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}

interface Template {
  id: string;
  name: string;
  description: string;
  fields?: TemplateField[];
  isCustom?: boolean;
  promptTemplate?: string;
}

interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'multiline' | 'number' | 'date' | 'checkbox' | 'radio' | 'email' | 'url';
  options?: string[];
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  pattern?: string;
  validationMessage?: string;
  dependsOn?: {
    field: string;
    value: string;
    operator?: '==' | '!=' | '>' | '<' | 'contains' | 'startsWith' | 'endsWith';
  };
}

interface UserPreferences {
  favoriteTemplates: string[];
  recentTemplates: string[];
  theme: 'dark' | 'light';
}

interface PromptHistory {
  id: string;
  templateName: string;
  prompt: string;
  timestamp: string;
}

interface SimpleHomeProps {
  templates?: Template[];
  userPreferences?: UserPreferences;
  promptHistory?: PromptHistory[];
}

const SimpleHome: React.FC<SimpleHomeProps> = ({ 
  templates = [], 
  userPreferences = { favoriteTemplates: [], recentTemplates: [], theme: 'dark' },
  promptHistory = []
}) => {

  // États locaux pour gérer les données
  const [localTemplates, setLocalTemplates] = useState<Template[]>(templates);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(userPreferences.favoriteTemplates);
  const [expandedPrompts, setExpandedPrompts] = useState<Set<string>>(new Set());
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);
  const [historyToDelete, setHistoryToDelete] = useState<string | null>(null);

  // État local pour l'historique des prompts
  const [localPromptHistory, setLocalPromptHistory] = useState<PromptHistory[]>(promptHistory);


  
  // Navigation state - 100% React
  const [currentView, setCurrentView] = useState<'home' | 'template'>('home');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Test basique pour vérifier que React fonctionne
  React.useEffect(() => {
    // Test d'un clic programmatique après 2 secondes
    setTimeout(() => {
    }, 2000);
  }, [localTemplates]);

  // Gestionnaire de messages pour recevoir les mises à jour depuis VS Code
  React.useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      
      if (message.command === 'updateData') {
        // Mettre à jour les données locales avec les nouvelles données
        if (message.data && message.data.templates) {
          setLocalTemplates(message.data.templates);
        }
        if (message.data && message.data.promptHistory) {
          setLocalPromptHistory(message.data.promptHistory);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleSelectTemplate = (templateId: string) => {
    // Trouver le template
    const template = localTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setCurrentView('template');
      setTestMessage(`Opened: ${template.name}`);
      
      // Réinitialiser les valeurs du formulaire avec les valeurs par défaut
      const defaultValues: Record<string, any> = {};
      if (template.fields) {
        template.fields.forEach(field => {
          if (field.defaultValue !== undefined) {
            defaultValues[field.key] = field.defaultValue;
          }
        });
      }
      setFormValues(defaultValues);
    }
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedTemplate(null);
    
    // Demander une mise à jour des données quand on revient à l'accueil
    postMessage({
      command: 'refreshData'
    });
    setTestMessage('Back to home');
  };

  const handleToggleFavorite = (templateId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    const newFavorites = favorites.includes(templateId)
      ? favorites.filter(id => id !== templateId)
      : [...favorites, templateId];
    
    setFavorites(newFavorites);
    
    postMessage({
        command: 'toggleFavorite',
        templateId
      });
  };

  const handleDeleteHistoryItem = (historyId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet élément de l\'historique ?')) {
      postMessage({
          command: 'deleteHistoryItem',
          historyId
      });
    }
  };

  const handleLoadCustomTemplate = (yamlContent: string, fileName: string) => {
    postMessage({
      command: 'loadCustomTemplate',
      yamlContent,
      fileName
    });
  };

  const handleDeleteTemplate = (templateId: string) => {
    // Déclencher la demande de confirmation
    setTemplateToDelete(templateId);
  };

  const confirmDeleteTemplate = () => {
    if (templateToDelete) {
      // Approche React pure - suppression directe de l'état local
      setLocalTemplates(prev => {
        const updatedTemplates = prev.filter(t => t.id !== templateToDelete);
        
        // Communication avec Cursor via postMessage
        postMessage({
          command: 'deleteTemplate',
          templateId: templateToDelete
        });
        
        return updatedTemplates;
      });
      
      // Réinitialiser l'état de confirmation
      setTemplateToDelete(null);
    }
  };

  const cancelDeleteTemplate = () => {
    setTemplateToDelete(null);
  };

  const handleDeleteHistory = (historyId: string) => {
    setHistoryToDelete(historyId);
  };

  const confirmDeleteHistory = () => {
    if (historyToDelete) {
      setLocalPromptHistory(prev => {
        const updatedHistory = prev.filter(h => h.id !== historyToDelete);
        
        // Communication avec Cursor via postMessage
        postMessage({
          command: 'deleteHistoryItem',
          historyId: historyToDelete
        });
        
        return updatedHistory;
      });
      
      // Réinitialiser l'état de confirmation
      setHistoryToDelete(null);
    }
  };

  const cancelDeleteHistory = () => {
    setHistoryToDelete(null);
  };

  const copyHistoryPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt).then(() => {
      // Feedback visuel
      alert('Prompt copié dans le presse-papier !');
    });
  };

  const togglePromptExpansion = (historyId: string) => {
    setExpandedPrompts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(historyId)) {
        newSet.delete(historyId);
      } else {
        newSet.add(historyId);
      }
      return newSet;
    });
  };

  const filteredTemplates = localTemplates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Séparer les templates par catégorie
  const favoriteTemplates = localTemplates.filter(t => favorites.includes(t.id));
  const recentTemplates = localTemplates.filter(t => userPreferences.recentTemplates.includes(t.id));
  const defaultTemplates = filteredTemplates.filter(t => !t.isCustom);
  const customTemplates = filteredTemplates.filter(t => t.isCustom);

  // Fonction pour rendre la grille de templates
  const renderTemplateGrid = (templatesToRender: Template[]) => {
    if (templatesToRender.length === 0) {
      return (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#a0aec0'
        }}>
          <h3>Aucun template trouvé</h3>
          <p>Essayez de modifier votre recherche</p>
        </div>
      );
    }

    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px'
      }}>
        {templatesToRender.map((template) => {
          const isFavorite = favorites.includes(template.id);
          return (
            <div
              key={template.id}
              onClick={() => {
                setClickCount(prev => prev + 1);
                setTestMessage(`Clicked: ${template.name}`);

                handleSelectTemplate(template.id);
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.3)';
                e.currentTarget.style.borderColor = '#63b3ed';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = '#4a5568';
              }}
              style={{
                background: '#2d3748',
                border: '1px solid #4a5568',
                borderRadius: '12px',
                padding: '24px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                position: 'relative'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <div style={{
                  background: template.isCustom ? '#e53e3e' : '#3182ce',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {template.isCustom ? 'Personnalisé' : 'Défaut'}
                </div>
                
                {/* Boutons d'action */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {/* Bouton favori */}
                <button
                  onClick={(e) => handleToggleFavorite(template.id, e)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '18px',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'all 0.2s ease',
                    opacity: isFavorite ? 1 : 0.6,
                    color: isFavorite ? '#ffd700' : '#a0aec0'
                  }}
                  title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                >
                  {isFavorite ? '⭐' : '☆'}
                </button>
                  
                  {/* Bouton supprimer pour les templates personnalisés */}
                  {template.isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTemplate(template.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '16px',
                        cursor: 'pointer',
                        padding: '4px',
                        borderRadius: '4px',
                        transition: 'all 0.2s ease',
                        color: '#e53e3e',
                        opacity: 0.7
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = '1';
                        e.currentTarget.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = '0.7';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                      title="Supprimer ce template personnalisé"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
              
              <h3 style={{
                margin: '0 0 12px 0',
                color: '#f7fafc',
                fontSize: '18px',
                fontWeight: '600'
              }}>
                {template.name}
              </h3>
              
              <p style={{
                margin: '0',
                color: '#a0aec0',
                fontSize: '14px',
                lineHeight: '1.5'
              }}>
                {template.description}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  // État pour les tests visuels
  const [testMessage, setTestMessage] = React.useState('');
  const [clickCount, setClickCount] = React.useState(0);

  // État pour les valeurs du formulaire
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  
  // État pour le format du prompt
  const [promptFormat, setPromptFormat] = useState<'normal' | 'json'>('normal');
  
  // État pour les notifications
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Fonction pour afficher une notification temporaire
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000); // Disparaît après 3 secondes
  };

  // Fonction pour rendre un champ de formulaire dynamiquement
  const renderFormField = (field: TemplateField) => {
    const value = formValues[field.key] || field.defaultValue || '';

    const commonInputStyle = {
      width: '100%',
      padding: '12px',
      borderRadius: '6px',
      border: '1px solid #4a5568',
      background: '#1a202c',
      color: '#f7fafc',
      fontSize: '14px'
    };

    const labelStyle = {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#e2e8f0'
    };

    const handleFieldChange = (newValue: any) => {
      setFormValues(prev => ({
        ...prev,
        [field.key]: newValue
      }));
    };

    // Vérifier les dépendances
    const isVisible = () => {
      if (!field.dependsOn) return true;
      const dependentValue = formValues[field.dependsOn.field];
      const targetValue = field.dependsOn.value;
      const operator = field.dependsOn.operator || '==';

      switch (operator) {
        case '==':
          return dependentValue === targetValue;
        case '!=':
          return dependentValue !== targetValue;
        case 'contains':
          return String(dependentValue).includes(targetValue);
        default:
          return dependentValue === targetValue;
      }
    };

    if (!isVisible()) return null;

    return (
      <div key={field.key} style={{ marginBottom: '24px' }}>
        <label style={labelStyle as React.CSSProperties}>
          {field.label}
          {field.required && <span style={{ color: '#f56565' }}> *</span>}
        </label>
        
        {field.type === 'text' && (
          <input
            type="text"
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => handleFieldChange(e.target.value)}
            style={commonInputStyle}
          />
        )}
        
        {field.type === 'multiline' && (
          <textarea
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => handleFieldChange(e.target.value)}
            rows={4}
            style={{
              ...commonInputStyle,
              resize: 'vertical',
              minHeight: '100px'
            }}
          />
        )}
        
        {field.type === 'select' && field.options && (
          <select
            value={value}
            onChange={(e) => handleFieldChange(e.target.value)}
            style={commonInputStyle}
          >
            <option value="">-- Sélectionnez --</option>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}
        
        {field.type === 'number' && (
          <input
            type="number"
            value={value}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={(e) => handleFieldChange(Number(e.target.value))}
            style={commonInputStyle}
          />
        )}
        
        {field.type === 'checkbox' && (
          <label style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            color: '#a0aec0'
          }}>
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => handleFieldChange(e.target.checked)}
              style={{
                marginRight: '8px',
                transform: 'scale(1.2)'
              }}
            />
            {field.placeholder || 'Cocher cette option'}
          </label>
        )}
        
        {field.type === 'radio' && field.options && (
          <div>
            {field.options.map((option) => (
              <label key={option} style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                color: '#a0aec0',
                marginBottom: '8px'
              }}>
                <input
                  type="radio"
                  name={field.key}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleFieldChange(e.target.value)}
                  style={{
                    marginRight: '8px',
                    transform: 'scale(1.2)'
                  }}
                />
                {option}
              </label>
            ))}
          </div>
        )}
        
        {field.type === 'date' && (
          <input
            type="date"
            value={value}
            onChange={(e) => handleFieldChange(e.target.value)}
            style={commonInputStyle}
          />
        )}
        
        {field.type === 'email' && (
          <input
            type="email"
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => handleFieldChange(e.target.value)}
            style={commonInputStyle}
          />
        )}
        
        {field.type === 'url' && (
          <input
            type="url"
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => handleFieldChange(e.target.value)}
            style={commonInputStyle}
          />
        )}
      </div>
    );
  };

  // Fonction centralisée pour générer le prompt (utilisée pour l'aperçu ET la génération finale)
  const generatePrompt = (forPreview = false, format = promptFormat) => {
    if (!selectedTemplate || !selectedTemplate.promptTemplate) {
      return '';
    }
    
    // Pour l'aperçu, vérifier si au moins un champ est rempli
    if (forPreview) {
      const hasAnyValue = Object.values(formValues).some(value => 
        value && String(value).trim() !== '' && String(value) !== 'false'
      );
      
      if (!hasAnyValue) {
        return '';
      }
    }
    
    let prompt = selectedTemplate.promptTemplate;
    
    // 1. Remplacer les variables {{variable}}
    Object.entries(formValues).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      const replacement = value && String(value).trim() !== '' && String(value) !== 'false' 
        ? String(value) 
        : '';
      prompt = prompt.replace(regex, replacement);
    });
    
    // 2. Traiter les conditions {% if condition %}...{% endif %}
    
    // Traiter les conditions simples {% if variable %}...{% endif %}
    const simpleConditionalRegex = /{%\s*if\s+(\w+)\s*%}([\s\S]*?){%\s*endif\s*%}/g;
    prompt = prompt.replace(simpleConditionalRegex, (match, field, content) => {
      const fieldValue = formValues[field];
      const hasValue = fieldValue && String(fieldValue).trim() !== '' && String(fieldValue) !== 'false';
      
      if (hasValue) {
        return content;
      } else {
        return '';
      }
    });
    
    // Traiter les conditions avec comparaison {% if variable == "value" %}...{% endif %}
    const comparisonConditionalRegex = /{%\s*if\s+(\w+)\s*==\s*"([^"]+)"\s*%}([\s\S]*?){%\s*endif\s*%}/g;
    prompt = prompt.replace(comparisonConditionalRegex, (match, field, value, content) => {
      const fieldValue = formValues[field];
      if (fieldValue === value) {
        return content;
      } else {
        return '';
      }
    });
    
    // Traiter les conditions avec 'contains' {% if variable contains "value" %}...{% endif %}
    const containsConditionalRegex = /{%\s*if\s+(\w+)\s+contains\s+"([^"]+)"\s*%}([\s\S]*?){%\s*endif\s*%}/g;
    prompt = prompt.replace(containsConditionalRegex, (match, field, value, content) => {
      const fieldValue = formValues[field];
      
      if (fieldValue) {
        // Si c'est un array (checkbox multiple)
        if (Array.isArray(fieldValue)) {
          return fieldValue.includes(value) ? content : '';
        }
        // Si c'est une string
        if (typeof fieldValue === 'string') {
          return fieldValue.includes(value) ? content : '';
        }
      }
      
      return '';
    });
    
    // Traiter les conditions avec 'différent de' {% if variable != "value" %}...{% endif %}
    const notEqualConditionalRegex = /{%\s*if\s+(\w+)\s*!=\s*"([^"]+)"\s*%}([\s\S]*?){%\s*endif\s*%}/g;
    prompt = prompt.replace(notEqualConditionalRegex, (match, field, value, content) => {
      const fieldValue = formValues[field];
      return fieldValue !== value ? content : '';
    });
    
    // 3. Supprimer les variables non remplacées ({{variable}} restantes)
    prompt = prompt.replace(/{{[^}]+}}/g, '');
    
    // 4. Nettoyer les lignes vides multiples et les espaces en trop
    prompt = prompt
      .split('\n')
      .map(line => line.trim()) // Nettoyer chaque ligne
      .filter((line, index, arr) => {
        // Garder les lignes non vides ET éviter plus de 2 lignes vides consécutives
        return line !== '' || (index > 0 && arr[index - 1] !== '');
      })
      .join('\n')
      .replace(/^\n+|\n+$/g, '') // Supprimer lignes vides début/fin
      .replace(/\n{3,}/g, '\n\n'); // Max 2 lignes vides consécutives
    
    // 5. Formater selon le format demandé
    if (format === 'json') {
      return formatAsJSON(prompt);
    }
    
    return prompt;
  };

  // Fonction pour formater en JSON
  const formatAsJSON = (prompt: string) => {
    // Extraire les informations pertinentes du formData (exclure les champs vides et studentMode)
    const formattedData: { [key: string]: string } = {};
    
    Object.entries(formValues).forEach(([key, value]) => {
      if (value && String(value).trim() !== '' && String(value) !== 'false' && key !== 'studentMode') {
        formattedData[key] = String(value);
      }
    });

    // Construire l'objet JSON structuré
    const jsonOutput = {
      template: {
        id: selectedTemplate?.id || '',
        name: selectedTemplate?.name || '',
        description: selectedTemplate?.description || ''
      },
      input_data: formattedData,
      generated_prompt: prompt,
      metadata: {
        student_mode: formValues.studentMode === 'true',
        generated_at: new Date().toISOString(),
        word_count: prompt.split(/\s+/).length
      }
    };

    return JSON.stringify(jsonOutput, null, 2);
  };

  // Fonction pour générer le prompt final (copie + historique)
  const generateFinalPrompt = async () => {
    if (!selectedTemplate || !selectedTemplate.promptTemplate) {
      alert('Aucun template de prompt disponible');
      return;
    }

    // Vérifier les champs requis
    const missingFields = selectedTemplate.fields
      ?.filter(field => field.required && !formValues[field.key])
      .map(field => field.label) || [];

    if (missingFields.length > 0) {
      alert(`Veuillez remplir les champs obligatoires : ${missingFields.join(', ')}`);
      return;
    }

    // Utiliser la fonction centralisée pour générer le prompt
    const prompt = generatePrompt(false, promptFormat);

    if (!prompt.trim()) {
      alert('Le prompt généré est vide');
      return;
    }

    // Copier dans le presse-papier
    const formatMessage = promptFormat === 'json' ? ' (Format JSON)' : '';
    navigator.clipboard.writeText(prompt).then(() => {
      setTestMessage(`✅ Prompt copié dans le presse-papier et ajouté à l'historique !${formatMessage}`);
    }).catch(() => {
      // Fallback si clipboard ne fonctionne pas
      setTestMessage(`✅ Prompt généré !${formatMessage} (Impossible de copier automatiquement)`);
    });
    
    // Ajouter à l'historique via le backend
    const historyId = Date.now().toString();
    postMessage({
      command: 'addToHistory',
      templateId: selectedTemplate.id,
      templateName: selectedTemplate.name,
      prompt: prompt,
      formData: formValues,
      historyId
    });

    // Mise à jour immédiate de l'historique local pour un feedback instantané
    const newHistoryItem: PromptHistory = {
      id: historyId,
      templateName: selectedTemplate.name,
      prompt: prompt,
      timestamp: new Date().toISOString()
    };
    
    setLocalPromptHistory(prev => [newHistoryItem, ...prev]);
    
    // Retourner à la page d'accueil après 2 secondes
    setTimeout(() => {
      handleBackToHome();
    }, 2000);
  };

  // Fonction pour rendre le formulaire de template
  const renderTemplateForm = () => {
    if (!selectedTemplate) return null;

    return (
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        background: '#1a202c',
        color: '#f7fafc',
        minHeight: '100vh',
        padding: '24px',
        position: 'relative'
      }}>
        {/* Notification */}
        {notification && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: notification.type === 'success' ? '#38a169' : '#e53e3e',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            zIndex: 1000,
            fontSize: '14px',
            fontWeight: '500',
            maxWidth: '300px',
            animation: 'slideIn 0.3s ease-out'
          }}>
            {notification.message}
          </div>
        )}

        {/* Header avec bouton retour */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '32px',
          paddingBottom: '16px',
          borderBottom: '1px solid #4a5568'
        }}>
          <button
            onClick={handleBackToHome}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#2d3748';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#4a5568';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'translateY(1px)';
              e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.2)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.3)';
            }}
            style={{
              background: '#4a5568',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              marginRight: '16px',
              fontSize: '14px',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
          >
            ← Retour
          </button>
          <h1 style={{
            fontSize: '1.8rem',
            fontWeight: '600',
            margin: 0,
            color: '#f7fafc'
          }}>
            {selectedTemplate.name}
          </h1>
        </div>

        {/* Layout à deux colonnes */}
        <div style={{
          display: 'flex',
          gap: '24px',
          alignItems: 'flex-start'
        }}>
          {/* Colonne gauche - Formulaire */}
          <div style={{
            flex: '1',
          background: '#2d3748',
          border: '1px solid #4a5568',
          borderRadius: '12px',
            padding: '32px'
        }}>
          <div style={{
            textAlign: 'center',
            marginBottom: '32px'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              color: '#63b3ed',
              marginBottom: '16px'
            }}>
              Configuration du Template
            </h2>
            <p style={{
              color: '#a0aec0',
              fontSize: '1rem'
            }}>
              {selectedTemplate.description || 'Configurez les paramètres pour générer votre code.'}
            </p>
          </div>

          {/* Formulaire dynamique basé sur les champs YAML */}
          <div>
            {selectedTemplate.fields && selectedTemplate.fields.length > 0 ? (
              selectedTemplate.fields.map(field => renderFormField(field))
            ) : (
              <div style={{
                textAlign: 'center',
                color: '#a0aec0',
                padding: '20px'
              }}>
                Aucun champ configuré pour ce template.
              </div>
            )}
            </div>
          </div>

          {/* Colonne droite - Aperçu du prompt */}
           <div style={{
            flex: '1',
             background: '#1a202c',
             border: '1px solid #4a5568',
            borderRadius: '12px',
            padding: '32px',
            position: 'sticky',
            top: '24px'
           }}>
             <div style={{
               display: 'flex',
               justifyContent: 'space-between',
               alignItems: 'center',
               marginBottom: '16px'
             }}>
               <h3 style={{
                 color: '#63b3ed',
                 margin: 0,
                 fontSize: '1.5rem',
                 fontWeight: '600'
               }}>
                 📝 Aperçu du Prompt
               </h3>
               
               <select
                 value={promptFormat}
                 onChange={(e) => setPromptFormat(e.target.value as 'normal' | 'json')}
                 style={{
                   padding: '8px 12px',
                   borderRadius: '6px',
                   border: '1px solid #4a5568',
                   background: '#1a202c',
                   color: '#f7fafc',
                   fontSize: '14px',
                   minWidth: '140px'
                 }}
               >
                 <option value="normal">Format normal</option>
                 <option value="json">Format JSON</option>
               </select>
             </div>
             
             <div style={{
               background: '#2d3748',
               border: '1px solid #4a5568',
               borderRadius: '6px',
               padding: '16px',
               color: '#e2e8f0',
               fontSize: '14px',
               lineHeight: '1.5',
               whiteSpace: 'pre-wrap',
               fontFamily: 'monospace',
              minHeight: '200px',
              maxHeight: '400px',
               overflow: 'auto'
             }}>
              {generatePrompt(true, promptFormat) || 'Commencez à remplir les champs pour voir l\'aperçu du prompt...'}
             </div>
             
             <div style={{
               marginTop: '12px',
               fontSize: '12px',
              color: '#a0aec0',
              textAlign: 'center'
             }}>
               💡 Les placeholders {'{{nom}}'} seront remplacés par vos valeurs
           </div>

            {/* Boutons d'action sous l'aperçu */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
              marginTop: '24px'
          }}>
            <button
              onClick={handleBackToHome}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#2d3748';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#4a5568';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.1)';
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(1px)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.2)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
                }}
              style={{
                background: '#4a5568',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '6px',
                cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)'
              }}
            >
              Annuler
            </button>
            <button
              onClick={generateFinalPrompt}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#2f855a';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(56, 161, 105, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#38a169';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(56, 161, 105, 0.2)';
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(1px)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(56, 161, 105, 0.3)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(56, 161, 105, 0.4)';
                }}
              style={{
                background: '#38a169',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 6px rgba(56, 161, 105, 0.2)'
              }}
            >
                📋 Générer le Prompt
            </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Si on est sur la vue template, afficher le formulaire
  if (currentView === 'template') {
    return renderTemplateForm();
  }

  // Sinon, afficher la vue d'accueil
  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      background: '#1a202c',
      color: '#f7fafc',
      minHeight: '100vh',
      padding: '24px'
    }}>
      
      <header style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: '700', 
          margin: '0 0 12px 0',
          color: '#f7fafc'
        }}>
          🎯 C# Templates Generator (React Debug Mode)
        </h1>
        <p style={{ 
          fontSize: '1.1rem', 
          color: '#a0aec0',
          margin: '0 0 24px 0'
        }}>
          Générez facilement vos Use Cases, Repositories et Controllers
        </p>
        
        {/* Message d'accueil simple */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '32px',
          background: '#2d3748',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #4a5568'
        }}>
          <h2 style={{
            color: '#63b3ed',
            fontSize: '1.3rem',
            marginBottom: '12px'
          }}>
            🚀 Navigation React Pure
          </h2>
          <p style={{
            color: '#a0aec0',
            fontSize: '1rem'
          }}>
            Cliquez sur un template pour ouvrir son formulaire directement dans cette interface !
          </p>
        </div>
        
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <input
            type="text"
            placeholder="🔍 Rechercher des templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '25px',
              border: '1px solid #4a5568',
              background: '#2d3748',
              color: '#f7fafc',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </header>

      {/* Section d'upload de template personnalisé */}
      <CustomTemplateUploader onLoadCustomTemplate={handleLoadCustomTemplate} />

      {/* Modal de confirmation de suppression */}
      {templateToDelete && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#2d3748',
            border: '1px solid #4a5568',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <h3 style={{
              color: '#f7fafc',
              marginBottom: '16px',
              fontSize: '18px'
            }}>
              Confirmer la suppression
            </h3>
            <p style={{
              color: '#a0aec0',
              marginBottom: '24px',
              fontSize: '14px'
            }}>
              Êtes-vous sûr de vouloir supprimer ce template personnalisé ?
              Cette action est irréversible.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                onClick={cancelDeleteTemplate}
                style={{
                  background: '#4a5568',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#2d3748'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#4a5568'}
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteTemplate}
                style={{
                  background: '#e53e3e',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#c53030'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#e53e3e'}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation pour suppression d'historique */}
      {historyToDelete && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#2d3748',
            border: '1px solid #4a5568',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <h3 style={{
              color: '#f7fafc',
              marginBottom: '16px',
              fontSize: '18px'
            }}>
              Confirmer la suppression
            </h3>
            <p style={{
              color: '#a0aec0',
              marginBottom: '24px',
              fontSize: '14px'
            }}>
              Êtes-vous sûr de vouloir supprimer cet élément de l'historique ?
              Cette action est irréversible.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                onClick={cancelDeleteHistory}
                style={{
                  background: '#4a5568',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#2d3748'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#4a5568'}
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteHistory}
                style={{
                  background: '#e53e3e',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#c53030'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#e53e3e'}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {/* Section des templates récents */}
        {recentTemplates.length > 0 && (
          <section style={{ marginBottom: '48px' }}>
            <h2 style={{
              color: '#f7fafc',
              marginBottom: '24px',
              borderBottom: '2px solid #63b3ed',
              paddingBottom: '12px',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              🕒 Récemment utilisés
            </h2>
            {renderTemplateGrid(recentTemplates.slice(0, 6))}
          </section>
        )}

        {/* Section des favoris */}
        {favoriteTemplates.length > 0 && (
          <section style={{ marginBottom: '48px' }}>
            <h2 style={{
              color: '#f7fafc',
              marginBottom: '24px',
              borderBottom: '2px solid #63b3ed',
              paddingBottom: '12px',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              ⭐ Favoris
            </h2>
            {renderTemplateGrid(favoriteTemplates)}
          </section>
        )}

        {/* Section de l'historique */}
        {localPromptHistory.length > 0 && (
          <section style={{ marginBottom: '48px' }}>
            <h2 style={{
              color: '#f7fafc',
              marginBottom: '24px',
              borderBottom: '2px solid #63b3ed',
              paddingBottom: '12px',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              📚 Historique des prompts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {localPromptHistory.slice(0, 10).map((historyItem) => {
                const isExpanded = expandedPrompts.has(historyItem.id);
                const shouldTruncate = historyItem.prompt.length > 150;
                
                return (
                  <div key={historyItem.id} style={{
                    background: '#2d3748',
                    border: '1px solid #4a5568',
                    borderRadius: '8px',
                    padding: '16px',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '12px'
                    }}>
                      <div>
                        <h4 style={{
                          margin: '0 0 4px 0',
                          color: '#f7fafc',
                          fontSize: '14px',
                          fontWeight: '600'
                        }}>
                          {historyItem.templateName}
                        </h4>
                        <span style={{
                          color: '#a0aec0',
                          fontSize: '12px'
                        }}>
                          {new Date(historyItem.timestamp).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => copyHistoryPrompt(historyItem.prompt)}
                          style={{
                            background: '#4a5568',
                            color: 'white',
                            border: 'none',
                            padding: '6px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            transition: 'background 0.2s ease'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#38a169'}
                          onMouseLeave={(e) => e.currentTarget.style.background = '#4a5568'}
                          title="Copier le prompt"
                        >
                          📋
                        </button>
                          <button
                          onClick={() => handleDeleteHistory(historyItem.id)}
                            style={{
                            background: '#4a5568',
                              color: 'white',
                              border: 'none',
                              padding: '6px 8px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              transition: 'background 0.2s ease'
                            }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#e53e3e'}
                          onMouseLeave={(e) => e.currentTarget.style.background = '#4a5568'}
                          title="Supprimer de l'historique"
                        >
                          🗑️
                          </button>
                        {shouldTruncate && (
                        <button
                            onClick={() => togglePromptExpansion(historyItem.id)}
                          style={{
                              background: '#3182ce',
                            color: 'white',
                            border: 'none',
                            padding: '6px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            transition: 'background 0.2s ease'
                          }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#2c5282'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#3182ce'}
                            title={isExpanded ? 'Réduire' : 'Voir le prompt complet'}
                          >
                            {isExpanded ? '🔼' : '👁️'}
                        </button>
                        )}
                      </div>
                    </div>
                    <div style={{
                      color: '#e2e8f0',
                      fontSize: '13px',
                      lineHeight: '1.4',
                      background: '#1a202c',
                      padding: '12px',
                      borderRadius: '6px',
                      borderLeft: '3px solid #63b3ed',
                      whiteSpace: 'pre-wrap',
                      maxHeight: isExpanded ? 'none' : '200px',
                      overflow: isExpanded ? 'visible' : 'hidden',
                      position: 'relative'
                    }}>
                      {isExpanded || !shouldTruncate
                        ? historyItem.prompt
                        : `${historyItem.prompt.substring(0, 150)}...`
                      }
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section des templates par défaut */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            color: '#f7fafc',
            marginBottom: '24px',
            borderBottom: '2px solid #63b3ed',
            paddingBottom: '12px',
            fontSize: '1.5rem',
            fontWeight: '600'
          }}>
            📋 Templates par défaut
          </h2>
          {renderTemplateGrid(defaultTemplates)}
        </section>

        {/* Section des templates personnalisés */}
        {customTemplates.length > 0 && (
          <section style={{ marginBottom: '48px' }}>
            <h2 style={{
              color: '#f7fafc',
              marginBottom: '24px',
              borderBottom: '2px solid #63b3ed',
              paddingBottom: '12px',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              🔧 Templates personnalisés
            </h2>
            {renderTemplateGrid(customTemplates)}
          </section>
        )}
      </main>

      <footer style={{
        textAlign: 'center',
        marginTop: '48px',
        padding: '24px',
        background: '#2d3748',
        borderRadius: '12px',
        color: '#a0aec0',
        border: '1px solid #4a5568'
      }}>
        <p style={{ margin: '0', fontSize: '14px' }}>
          Utilisez Ctrl+Shift+Alt+T pour ouvrir rapidement le sélecteur de templates
        </p>
      </footer>
    </div>
  );
};

export default SimpleHome;
