import { TemplateData, TemplateField } from '../../core/types/template';

export class HtmlGenerator {
    /**
     * Génère le HTML pour la page d'accueil
     */
    static generateHomeHtml(webview: any, templates: TemplateData[], userPreferences: any = {}, promptHistory: any[] = []): string {
        const defaultTemplates = templates.filter(t => !t.isCustom);
        const customTemplates = templates.filter(t => t.isCustom);
        const favoriteTemplates = templates.filter(t => userPreferences.favoriteTemplates?.includes(t.id));
        const recentTemplates = templates.filter(t => userPreferences.recentTemplates?.includes(t.id))
            .sort((a, b) => {
                const aIndex = userPreferences.recentTemplates.indexOf(a.id);
                const bIndex = userPreferences.recentTemplates.indexOf(b.id);
                return aIndex - bIndex;
            });
        const theme = userPreferences.theme || 'dark';

        return `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>C# Templates Generator</title>
                <style>
                    ${this.getCommonStyles()}
                    ${this.getUIStyles()}
                    .template-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                        gap: 20px;
                        margin-top: 20px;
                    }
                    .template-card {
                        background: #2d3748;
                        border: 1px solid #4a5568;
                        border-radius: 12px;
                        padding: 24px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        position: relative;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    }
                    .template-card:hover {
                        transform: translateY(-4px);
                        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
                        border-color: #63b3ed;
                    }
                    .template-card h3 {
                        margin: 0 0 12px 0;
                        color: #f7fafc;
                        font-size: 18px;
                        font-weight: 600;
                    }
                    .template-card p {
                        margin: 0;
                        color: #a0aec0;
                        font-size: 14px;
                        line-height: 1.5;
                    }
                    .template-badge {
                        position: absolute;
                        top: 16px;
                        right: 16px;
                        background: #3182ce;
                        color: white;
                        padding: 6px 12px;
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: 500;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }
                    .custom-badge {
                        background: #e53e3e;
                    }
                    .upload-area {
                        border: 2px dashed #4a5568;
                        border-radius: 12px;
                        padding: 48px;
                        text-align: center;
                        margin: 24px 0;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        background: #2d3748;
                    }
                    .upload-area:hover {
                        border-color: #63b3ed;
                        background: #1a202c;
                    }
                    .upload-area.dragover {
                        border-color: #63b3ed;
                        background: #1a202c;
                        box-shadow: 0 0 0 3px rgba(99, 179, 237, 0.1);
                    }
                    .upload-area h3 {
                        color: #f7fafc;
                        margin-bottom: 8px;
                    }
                    .upload-area p {
                        color: #a0aec0;
                    }
                </style>
            </head>
            <body>
                <div class="container" data-theme="${theme}">
                    <header>
                        <div class="header-controls">
                            <button class="theme-toggle" onclick="toggleTheme()" title="Basculer le thème">
                                ${theme === 'dark' ? '☀️' : '🌙'}
                            </button>
                        </div>
                        <h1>🎯 C# Templates Generator</h1>
                        <p>Générez facilement vos Use Cases, Repositories et Controllers</p>
                        
                        <div class="search-controls">
                            <div class="search-bar">
                                <input type="text" id="searchInput" placeholder="🔍 Rechercher des templates..." />
                                <button class="clear-search" onclick="clearSearch()" id="clearBtn">✕</button>
                            </div>
                            <div class="filters">
                                <select id="categoryFilter">
                                    <option value="">Toutes les catégories</option>
                                    <option value="web">Web API</option>
                                    <option value="console">Console</option>
                                    <option value="desktop">Desktop</option>
                                    <option value="mobile">Mobile</option>
                                </select>
                                <label class="filter-checkbox">
                                    <input type="checkbox" id="favoritesOnly" />
                                    <span>Favoris uniquement</span>
                                </label>
                            </div>
                        </div>
                    </header>

                    <div class="upload-area" id="uploadArea">
                        <h3>📁 Charger un template personnalisé</h3>
                        <p>Glissez-déposez un fichier YAML ou cliquez pour sélectionner</p>
                        <input type="file" id="fileInput" accept=".yaml,.yml" style="display: none;">
                    </div>

                    ${recentTemplates.length > 0 ? `
                        <section id="recent-section">
                            <h2>🕒 Récemment utilisés</h2>
                            <div class="template-grid">
                                ${recentTemplates.slice(0, 6).map(template => this.generateTemplateCard(template, template.isCustom, userPreferences)).join('')}
                            </div>
                        </section>
                    ` : ''}

                    ${favoriteTemplates.length > 0 ? `
                        <section id="favorites-section">
                            <h2>⭐ Favoris</h2>
                            <div class="template-grid">
                                ${favoriteTemplates.map(template => this.generateTemplateCard(template, template.isCustom, userPreferences)).join('')}
                            </div>
                        </section>
                    ` : ''}

                    ${promptHistory.length > 0 ? `
                        <section id="history-section">
                            <h2>📚 Historique des prompts</h2>
                            <div class="history-list">
                                ${promptHistory.slice(0, 10).map(historyItem => this.generateHistoryCard(historyItem)).join('')}
                            </div>
                        </section>
                    ` : ''}

                    <section id="default-section">
                        <h2>📋 Templates par défaut</h2>
                        <div class="template-grid">
                            ${defaultTemplates.map(template => this.generateTemplateCard(template, false, userPreferences)).join('')}
                        </div>
                    </section>

                    ${customTemplates.length > 0 ? `
                        <section id="custom-section">
                            <h2>🔧 Templates personnalisés</h2>
                            <div class="template-grid">
                                ${customTemplates.map(template => this.generateTemplateCard(template, true, userPreferences)).join('')}
                            </div>
                        </section>
                    ` : ''}

                    <footer>
                        <p>Utilisez Ctrl+Shift+Alt+T pour ouvrir rapidement le sélecteur de templates</p>
                    </footer>
                </div>

                <script>
                    ${this.getHomeScript()}
                </script>
            </body>
            </html>
        `;
    }

    /**
     * Génère le HTML pour le formulaire de template
     */
    static generateFormHtml(webview: any, template: TemplateData): string {
        return `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${template.name} - Formulaire</title>
                <style>
                    ${this.getCommonStyles()}
                    .form-layout {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 24px;
                        max-width: 1400px;
                        margin: 0 auto;
                    }
                    @media (max-width: 1200px) {
                        .form-layout {
                            grid-template-columns: 1fr;
                            max-width: 800px;
                        }
                    }
                    .form-container {
                        background: #2d3748;
                        border-radius: 12px;
                        padding: 32px;
                        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
                        border: 1px solid #4a5568;
                        height: fit-content;
                    }
                    .preview-container {
                        background: #2d3748;
                        border-radius: 12px;
                        padding: 32px;
                        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
                        border: 1px solid #4a5568;
                        height: fit-content;
                        position: sticky;
                        top: 24px;
                    }
                    .preview-container h3 {
                        color: #f7fafc;
                        margin-bottom: 16px;
                        font-size: 18px;
                        font-weight: 600;
                    }
                    .preview-content {
                        background: #1a202c;
                        border: 1px solid #4a5568;
                        border-radius: 8px;
                        padding: 20px;
                        margin-bottom: 16px;
                        min-height: 200px;
                        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                        font-size: 14px;
                        line-height: 1.5;
                        white-space: pre-wrap;
                        overflow-y: auto;
                        max-height: 400px;
                    }
                    .preview-placeholder {
                        color: #718096;
                        font-style: italic;
                        text-align: center;
                        margin: 60px 0;
                    }
                    .preview-actions {
                        display: flex;
                        justify-content: center;
                    }
                    .copy-btn {
                        background: #3182ce;
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 8px;
                        font-size: 14px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        font-weight: 500;
                    }
                    .copy-btn:hover:not(:disabled) {
                        background: #2c5282;
                        transform: translateY(-1px);
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                    }
                    .copy-btn:disabled {
                        background: #4a5568;
                        cursor: not-allowed;
                        transform: none;
                        box-shadow: none;
                    }
                    .form-group {
                        margin-bottom: 24px;
                    }
                    .form-group label {
                        display: block;
                        margin-bottom: 8px;
                        font-weight: 600;
                        color: #f7fafc;
                        font-size: 14px;
                    }
                    .form-group input,
                    .form-group select,
                    .form-group textarea {
                        width: 100%;
                        padding: 14px;
                        border: 1px solid #4a5568;
                        border-radius: 8px;
                        font-size: 14px;
                        transition: all 0.3s ease;
                        background: #1a202c;
                        color: #f7fafc;
                        box-sizing: border-box;
                    }
                    .form-group input:focus,
                    .form-group select:focus,
                    .form-group textarea:focus {
                        outline: none;
                        border-color: #63b3ed;
                        box-shadow: 0 0 0 3px rgba(99, 179, 237, 0.1);
                        background: #2d3748;
                    }
                    .form-group input::placeholder,
                    .form-group textarea::placeholder {
                        color: #718096;
                    }
                    .form-group select option {
                        background: #1a202c;
                        color: #f7fafc;
                    }
                    .form-group textarea {
                        min-height: 120px;
                        resize: vertical;
                    }
                    .required {
                        color: #fc8181;
                    }
                    .hidden {
                        display: none;
                    }
                    .button-group {
                        display: flex;
                        gap: 16px;
                        justify-content: space-between;
                        align-items: center;
                        margin-top: 32px;
                    }
                    .back-btn {
                        background: #4a5568;
                        color: #f7fafc;
                        border: none;
                        padding: 14px 24px;
                        border-radius: 8px;
                        font-size: 14px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        text-decoration: none;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        font-weight: 500;
                    }
                    .back-btn:hover {
                        background: #2d3748;
                        transform: translateY(-1px);
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                    }
                    .generate-btn {
                        background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
                        color: white;
                        border: none;
                        padding: 14px 28px;
                        border-radius: 8px;
                        font-size: 14px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        font-weight: 600;
                        position: relative;
                        overflow: hidden;
                    }
                    .generate-btn:hover {
                        background: linear-gradient(135deg, #45a049 0%, #4CAF50 100%);
                        transform: translateY(-2px);
                        box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
                    }
                    .generate-btn:active {
                        transform: translateY(0);
                    }
                    .generate-btn::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: -100%;
                        width: 100%;
                        height: 100%;
                        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                        transition: left 0.5s;
                    }
                    .generate-btn:hover::before {
                        left: 100%;
                    }
                    .error {
                        color: #fc8181;
                        font-size: 13px;
                        margin-top: 6px;
                        font-weight: 500;
                    }
                    .help-text {
                        color: #a0aec0;
                        font-size: 12px;
                        margin-top: 4px;
                        font-style: italic;
                    }
                    .checkbox-group, .radio-group {
                        display: flex;
                        flex-direction: column;
                        gap: 8px;
                    }
                    .checkbox-label, .radio-label {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        cursor: pointer;
                        padding: 8px;
                        border-radius: 6px;
                        transition: background-color 0.2s ease;
                    }
                    .checkbox-label:hover, .radio-label:hover {
                        background-color: #1a202c;
                    }
                    .checkbox-text, .radio-text {
                        color: #f7fafc;
                        font-size: 14px;
                    }
                    input[type="checkbox"], input[type="radio"] {
                        width: auto !important;
                        margin: 0;
                        accent-color: #63b3ed;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <header>
                        <h1>📝 ${template.name}</h1>
                        <p>${template.description}</p>
                    </header>

                    <div class="form-layout">
                        <div class="form-container">
                            <form id="templateForm">
                                ${template.fields.map(field => this.generateFormField(field)).join('')}
                                
                                <div class="button-group">
                                    <button type="button" class="back-btn" onclick="goBack()">
                                        ← Retour à l'accueil
                                    </button>
                                    <button type="submit" class="generate-btn">
                                        🚀 Générer le prompt
                                    </button>
                                </div>
                            </form>
                        </div>
                        
                        <div class="preview-container">
                            <h3>📋 Prévisualisation du prompt</h3>
                            <div class="preview-content" id="previewContent">
                                <p class="preview-placeholder">Remplissez le formulaire pour voir la prévisualisation...</p>
                            </div>
                            <div class="preview-actions">
                                <button type="button" class="copy-btn" onclick="copyPreview()" disabled id="copyBtn">
                                    📋 Copier le prompt
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <script>
                    ${this.getFormScript(template)}
                </script>
            </body>
            </html>
        `;
    }

    /**
     * Génère une carte de template
     */
    private static generateTemplateCard(template: TemplateData, isCustom: boolean = false, userPreferences: any = {}): string {
        const isFavorite = userPreferences.favoriteTemplates?.includes(template.id) || false;
        const useCount = template.useCount || 0;
        
        return `
            <div class="template-card" onclick="selectTemplate('${template.id}')" data-template-id="${template.id}">
                <div class="template-header">
                    <div class="template-badge ${isCustom ? 'custom-badge' : ''}">
                        ${isCustom ? 'Personnalisé' : 'Défaut'}
                    </div>
                    <button class="favorite-btn ${isFavorite ? 'favorited' : ''}" 
                            onclick="event.stopPropagation(); toggleFavorite('${template.id}')"
                            title="${isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}">
                        ${isFavorite ? '⭐' : '☆'}
                    </button>
                </div>
                <h3>${template.name}</h3>
                <p>${template.description}</p>
                ${useCount > 0 ? `<div class="usage-stats">Utilisé ${useCount} fois</div>` : ''}
                <div class="card-actions">
                    ${isCustom ? `<button onclick="event.stopPropagation(); deleteTemplate('${template.id}')" class="delete-btn">🗑️ Supprimer</button>` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Génère une carte d'historique de prompt
     */
    private static generateHistoryCard(historyItem: any): string {
        const date = new Date(historyItem.timestamp);
        const formattedDate = date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Tronquer le prompt s'il est trop long
        const truncatedPrompt = historyItem.prompt.length > 150 
            ? historyItem.prompt.substring(0, 150) + '...' 
            : historyItem.prompt;
        
        return `
            <div class="history-card" data-history-id="${historyItem.id}">
                <div class="history-header">
                    <div class="history-info">
                        <h4>${historyItem.templateName}</h4>
                        <span class="history-date">${formattedDate}</span>
                    </div>
                    <div class="history-actions">
                        <button class="copy-history-btn" onclick="copyHistoryPrompt('${historyItem.id}')" title="Copier le prompt">
                            📋
                        </button>
                        <button class="view-history-btn" onclick="viewHistoryPrompt('${historyItem.id}')" title="Voir le prompt complet">
                            👁️
                        </button>
                        <button class="delete-history-btn" onclick="window.deleteHistoryItem('${historyItem.id}')" title="Supprimer" data-history-id="${historyItem.id}">
                            🗑️
                        </button>
                    </div>
                </div>
                <div class="history-preview">
                    ${truncatedPrompt.replace(/\n/g, '<br>')}
                </div>
                <div class="history-prompt" style="display: none;">
                    ${historyItem.prompt.replace(/\n/g, '<br>')}
                </div>
            </div>
        `;
    }

    /**
     * Génère un champ de formulaire
     */
    private static generateFormField(field: TemplateField): string {
        const requiredClass = field.required ? 'required' : '';
        const requiredMark = field.required ? ' *' : '';
        const defaultValue = field.defaultValue || '';
        
        let inputHtml = '';
        
        switch (field.type) {
            case 'select':
                inputHtml = `
                    <select id="${field.key}" name="${field.key}" ${field.required ? 'required' : ''}>
                        <option value="">Sélectionnez...</option>
                        ${field.options?.map(option => `<option value="${option}" ${defaultValue === option ? 'selected' : ''}>${option}</option>`).join('') || ''}
                    </select>
                `;
                break;
            case 'multiline':
                inputHtml = `
                    <textarea id="${field.key}" name="${field.key}" 
                        placeholder="${field.placeholder || ''}"
                        ${field.required ? 'required' : ''}>${defaultValue}</textarea>
                `;
                break;
            case 'number':
                inputHtml = `
                    <input type="number" id="${field.key}" name="${field.key}" 
                        placeholder="${field.placeholder || ''}"
                        value="${defaultValue}"
                        ${field.min !== undefined ? `min="${field.min}"` : ''}
                        ${field.max !== undefined ? `max="${field.max}"` : ''}
                        ${field.step !== undefined ? `step="${field.step}"` : ''}
                        ${field.required ? 'required' : ''}>
                `;
                break;
            case 'date':
                inputHtml = `
                    <input type="date" id="${field.key}" name="${field.key}" 
                        value="${defaultValue}"
                        ${field.required ? 'required' : ''}>
                `;
                break;
            case 'email':
                inputHtml = `
                    <input type="email" id="${field.key}" name="${field.key}" 
                        placeholder="${field.placeholder || 'exemple@email.com'}"
                        value="${defaultValue}"
                        ${field.pattern ? `pattern="${field.pattern}"` : ''}
                        ${field.required ? 'required' : ''}>
                `;
                break;
            case 'url':
                inputHtml = `
                    <input type="url" id="${field.key}" name="${field.key}" 
                        placeholder="${field.placeholder || 'https://exemple.com'}"
                        value="${defaultValue}"
                        ${field.pattern ? `pattern="${field.pattern}"` : ''}
                        ${field.required ? 'required' : ''}>
                `;
                break;
            case 'checkbox':
                if (field.options && field.options.length > 0) {
                    // Checkboxes multiples avec options
                    inputHtml = `
                        <div class="checkbox-group">
                            ${field.options.map(option => `
                                <label class="checkbox-label">
                                    <input type="checkbox" name="${field.key}" value="${option}" 
                                        ${defaultValue.includes && defaultValue.includes(option) ? 'checked' : ''}>
                                    <span class="checkbox-text">${option}</span>
                                </label>
                            `).join('')}
                        </div>
                    `;
                } else {
                    // Checkbox simple (true/false)
                    const isChecked = defaultValue === 'true';
                    inputHtml = `
                        <div class="checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" id="${field.key}" name="${field.key}" value="true" 
                                    ${isChecked ? 'checked' : ''}>
                                <span class="checkbox-text">${field.placeholder || 'Activer cette option'}</span>
                            </label>
                        </div>
                    `;
                }
                break;
            case 'radio':
                inputHtml = `
                    <div class="radio-group">
                        ${field.options?.map(option => `
                            <label class="radio-label">
                                <input type="radio" name="${field.key}" value="${option}" 
                                    ${defaultValue === option ? 'checked' : ''}
                                    ${field.required ? 'required' : ''}>
                                <span class="radio-text">${option}</span>
                            </label>
                        `).join('') || ''}
                    </div>
                `;
                break;
            default:
                inputHtml = `
                    <input type="text" id="${field.key}" name="${field.key}" 
                        placeholder="${field.placeholder || ''}"
                        value="${defaultValue}"
                        ${field.pattern ? `pattern="${field.pattern}"` : ''}
                        ${field.required ? 'required' : ''}>
                `;
        }
        
        return `
            <div class="form-group" id="field-${field.key}">
                <label for="${field.key}">
                    ${field.label}${requiredMark}
                </label>
                ${inputHtml}
                <div class="error" id="error-${field.key}"></div>
                ${field.validationMessage ? `<div class="help-text">${field.validationMessage}</div>` : ''}
            </div>
        `;
    }

    /**
     * Styles CSS pour les améliorations UI
     */
    private static getUIStyles(): string {
        return `
            .header-controls {
                position: absolute;
                top: 20px;
                right: 20px;
                display: flex;
                gap: 10px;
            }
            .theme-toggle {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                width: 40px;
                height: 40px;
                cursor: pointer;
                font-size: 18px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            .theme-toggle:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: scale(1.1);
            }
            .search-controls {
                margin-top: 20px;
                max-width: 600px;
                margin-left: auto;
                margin-right: auto;
            }
            .search-bar {
                position: relative;
                margin-bottom: 15px;
            }
            .search-bar input {
                width: 100%;
                padding: 12px 40px 12px 16px;
                border: 1px solid #4a5568;
                border-radius: 25px;
                background: #2d3748;
                color: #f7fafc;
                font-size: 14px;
                outline: none;
                transition: all 0.3s ease;
            }
            .search-bar input:focus {
                border-color: #63b3ed;
                box-shadow: 0 0 0 3px rgba(99, 179, 237, 0.1);
            }
            .search-bar input::placeholder {
                color: #a0aec0;
            }
            .clear-search {
                position: absolute;
                right: 12px;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: #a0aec0;
                cursor: pointer;
                font-size: 16px;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            .search-bar:hover .clear-search,
            .search-bar input:not(:placeholder-shown) + .clear-search {
                opacity: 1;
            }
            .filters {
                display: flex;
                gap: 15px;
                align-items: center;
                justify-content: center;
                flex-wrap: wrap;
            }
            .filters select {
                padding: 8px 12px;
                border: 1px solid #4a5568;
                border-radius: 6px;
                background: #2d3748;
                color: #f7fafc;
                font-size: 14px;
            }
            .filter-checkbox {
                display: flex;
                align-items: center;
                gap: 6px;
                cursor: pointer;
                color: #f7fafc;
                font-size: 14px;
            }
            .filter-checkbox input[type="checkbox"] {
                accent-color: #63b3ed;
            }
            .template-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 12px;
            }
            .favorite-btn {
                background: none;
                border: none;
                font-size: 18px;
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                transition: all 0.2s ease;
                opacity: 0.6;
            }
            .favorite-btn:hover {
                opacity: 1;
                transform: scale(1.2);
            }
            .favorite-btn.favorited {
                opacity: 1;
                color: #ffd700;
            }
            .usage-stats {
                font-size: 12px;
                color: #a0aec0;
                margin: 8px 0;
                font-style: italic;
            }
            .card-actions {
                margin-top: 12px;
                display: flex;
                gap: 8px;
            }
            .delete-btn {
                background: #e53e3e;
                color: white;
                border: none;
                padding: 6px 12px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: background 0.2s ease;
            }
            .delete-btn:hover {
                background: #c53030;
            }
            
            /* Styles pour l'historique */
            .history-list {
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-top: 20px;
            }
            .history-card {
                background: #2d3748;
                border: 1px solid #4a5568;
                border-radius: 8px;
                padding: 16px;
                transition: all 0.3s ease;
            }
            .history-card:hover {
                border-color: #63b3ed;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            }
            .history-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 12px;
            }
            .history-info h4 {
                margin: 0 0 4px 0;
                color: #f7fafc;
                font-size: 14px;
                font-weight: 600;
            }
            .history-date {
                color: #a0aec0;
                font-size: 12px;
            }
            .history-actions {
                display: flex;
                gap: 8px;
            }
            .history-actions button {
                background: #4a5568;
                color: white;
                border: none;
                padding: 6px 8px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                transition: background 0.2s ease;
            }
            .copy-history-btn:hover {
                background: #38a169;
            }
            .view-history-btn:hover {
                background: #3182ce;
            }
            .delete-history-btn:hover {
                background: #e53e3e;
            }
            .history-preview {
                color: #e2e8f0;
                font-size: 13px;
                line-height: 1.4;
                background: #1a202c;
                padding: 12px;
                border-radius: 6px;
                border-left: 3px solid #63b3ed;
            }
            .history-prompt {
                color: #e2e8f0;
                font-size: 13px;
                line-height: 1.4;
                background: #1a202c;
                padding: 12px;
                border-radius: 6px;
                border-left: 3px solid #38a169;
                white-space: pre-wrap;
            }
            
            .section-hidden {
                display: none;
            }
            /* Thème clair */
            [data-theme="light"] {
                background: #ffffff;
                color: #2d3748;
            }
            [data-theme="light"] .template-card {
                background: #ffffff;
                border-color: #e2e8f0;
                color: #2d3748;
            }
            [data-theme="light"] .template-card h3 {
                color: #2d3748;
            }
            [data-theme="light"] .template-card p {
                color: #4a5568;
            }
            [data-theme="light"] .search-bar input {
                background: #ffffff;
                border-color: #e2e8f0;
                color: #2d3748;
            }
            [data-theme="light"] .filters select {
                background: #ffffff;
                border-color: #e2e8f0;
                color: #2d3748;
            }
            [data-theme="light"] .upload-area {
                background: #f7fafc;
                border-color: #cbd5e0;
            }
            [data-theme="light"] .upload-area h3 {
                color: #2d3748;
            }
            [data-theme="light"] .upload-area p {
                color: #4a5568;
            }
            [data-theme="light"] footer {
                background: #f7fafc;
                border-color: #e2e8f0;
                color: #4a5568;
            }
        `;
    }

    /**
     * Styles CSS communs
     */
    private static getCommonStyles(): string {
        return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                background: #1a202c;
                color: #f7fafc;
                line-height: 1.6;
                min-height: 100vh;
            }
            .container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 24px;
            }
            header {
                text-align: center;
                margin-bottom: 48px;
                padding: 32px 0;
            }
            header h1 {
                color: #f7fafc;
                margin-bottom: 12px;
                font-size: 2.5rem;
                font-weight: 700;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            }
            header p {
                color: #a0aec0;
                font-size: 1.1rem;
                font-weight: 400;
            }
            section {
                margin-bottom: 48px;
            }
            section h2 {
                color: #f7fafc;
                margin-bottom: 24px;
                border-bottom: 2px solid #63b3ed;
                padding-bottom: 12px;
                font-size: 1.5rem;
                font-weight: 600;
            }
            footer {
                text-align: center;
                margin-top: 48px;
                padding: 24px;
                background: #2d3748;
                border-radius: 12px;
                color: #a0aec0;
                border: 1px solid #4a5568;
            }
        `;
    }

    /**
     * Script JavaScript pour la page d'accueil
     */
    private static getHomeScript(): string {
        return `
            const vscode = acquireVsCodeApi();
            let searchTimeout;
            
            function selectTemplate(templateId) {
                vscode.postMessage({
                    command: 'selectTemplate',
                    templateId: templateId
                });
            }
            
            function deleteTemplate(templateId) {
                if (confirm('Êtes-vous sûr de vouloir supprimer ce template ?')) {
                    vscode.postMessage({
                        command: 'deleteTemplate',
                        templateId: templateId
                    });
                }
            }
            
            function toggleFavorite(templateId) {
                vscode.postMessage({
                    command: 'toggleFavorite',
                    templateId: templateId
                });
                
                // Mise à jour visuelle immédiate
                const btn = document.querySelector(\`[data-template-id="\${templateId}"] .favorite-btn\`);
                if (btn) {
                    btn.classList.toggle('favorited');
                    btn.textContent = btn.classList.contains('favorited') ? '⭐' : '☆';
                    btn.title = btn.classList.contains('favorited') ? 'Retirer des favoris' : 'Ajouter aux favoris';
                }
            }
            
            function toggleTheme() {
                vscode.postMessage({
                    command: 'toggleTheme'
                });
                
                // Mise à jour visuelle immédiate
                const container = document.querySelector('.container');
                const themeBtn = document.querySelector('.theme-toggle');
                const currentTheme = container.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                
                container.setAttribute('data-theme', newTheme);
                themeBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            }
            
            function searchTemplates() {
                const query = document.getElementById('searchInput').value;
                const category = document.getElementById('categoryFilter').value;
                const onlyFavorites = document.getElementById('favoritesOnly').checked;
                
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    filterTemplates(query, category, onlyFavorites);
                }, 300);
            }
            
            function filterTemplates(query, category, onlyFavorites) {
                const cards = document.querySelectorAll('.template-card');
                const sections = document.querySelectorAll('section[id$="-section"]');
                
                let hasVisibleCards = false;
                
                cards.forEach(card => {
                    const templateId = card.getAttribute('data-template-id');
                    const title = card.querySelector('h3').textContent.toLowerCase();
                    const description = card.querySelector('p').textContent.toLowerCase();
                    const isFavorite = card.querySelector('.favorite-btn').classList.contains('favorited');
                    
                    let visible = true;
                    
                    // Filtrer par recherche
                    if (query && !title.includes(query.toLowerCase()) && !description.includes(query.toLowerCase())) {
                        visible = false;
                    }
                    
                    // Filtrer par favoris
                    if (onlyFavorites && !isFavorite) {
                        visible = false;
                    }
                    
                    // Filtrer par catégorie (basé sur le nom du template)
                    if (category) {
                        const matchesCategory = 
                            (category === 'web' && (title.includes('api') || title.includes('web'))) ||
                            (category === 'console' && title.includes('console')) ||
                            (category === 'desktop' && title.includes('desktop')) ||
                            (category === 'mobile' && title.includes('mobile'));
                        
                        if (!matchesCategory) {
                            visible = false;
                        }
                    }
                    
                    card.style.display = visible ? 'block' : 'none';
                    if (visible) hasVisibleCards = true;
                });
                
                // Masquer les sections vides
                sections.forEach(section => {
                    const visibleCards = section.querySelectorAll('.template-card[style*="block"], .template-card:not([style*="none"])');
                    section.style.display = visibleCards.length > 0 ? 'block' : 'none';
                });
                
                // Afficher message si aucun résultat
                showNoResultsMessage(!hasVisibleCards);
            }
            
            function showNoResultsMessage(show) {
                let messageEl = document.getElementById('no-results');
                
                if (show && !messageEl) {
                    messageEl = document.createElement('div');
                    messageEl.id = 'no-results';
                    messageEl.innerHTML = \`
                        <div style="text-align: center; padding: 40px; color: #a0aec0;">
                            <h3>Aucun template trouvé</h3>
                            <p>Essayez de modifier vos critères de recherche</p>
                        </div>
                    \`;
                    document.querySelector('.container').appendChild(messageEl);
                } else if (!show && messageEl) {
                    messageEl.remove();
                }
            }
            
            function clearSearch() {
                document.getElementById('searchInput').value = '';
                document.getElementById('categoryFilter').value = '';
                document.getElementById('favoritesOnly').checked = false;
                filterTemplates('', '', false);
            }
            
            // Fonctions pour l'historique (globales)
            window.copyHistoryPrompt = function(historyId) {
                const historyCard = document.querySelector('[data-history-id="' + historyId + '"]');
                if (historyCard) {
                    const promptElement = historyCard.querySelector('.history-prompt');
                    if (promptElement) {
                        const promptText = promptElement.textContent;
                        navigator.clipboard.writeText(promptText).then(() => {
                            const button = historyCard.querySelector('.copy-history-btn');
                            const originalText = button.textContent;
                            button.textContent = '✅';
                            setTimeout(() => {
                                button.textContent = originalText;
                            }, 2000);
                        });
                    }
                }
            };
            
            window.viewHistoryPrompt = function(historyId) {
                const historyCard = document.querySelector('[data-history-id="' + historyId + '"]');
                if (historyCard) {
                    const previewElement = historyCard.querySelector('.history-preview');
                    const promptElement = historyCard.querySelector('.history-prompt');
                    const button = historyCard.querySelector('.view-history-btn');
                    
                    if (promptElement.style.display === 'none') {
                        // Afficher le prompt complet
                        previewElement.style.display = 'none';
                        promptElement.style.display = 'block';
                        button.textContent = '🔼';
                        button.title = 'Réduire';
                    } else {
                        // Afficher l'aperçu
                        previewElement.style.display = 'block';
                        promptElement.style.display = 'none';
                        button.textContent = '👁️';
                        button.title = 'Voir le prompt complet';
                    }
                }
            };
            
            window.deleteHistoryItem = function(historyId) {

                alert('Test: deleteHistoryItem appelée avec ID: ' + historyId);
                if (confirm('Êtes-vous sûr de vouloir supprimer cet élément de l\\'historique ?')) {

                    vscode.postMessage({
                        command: 'deleteHistoryItem',
                        historyId: historyId
                    });

                } else {

                }
            };
            
            // Alternative avec event listener
            document.addEventListener('DOMContentLoaded', function() {

                
                // Ajouter des event listeners pour tous les boutons de suppression
                document.addEventListener('click', function(e) {
                    if (e.target && e.target.classList.contains('delete-history-btn')) {

                        const historyId = e.target.getAttribute('data-history-id');
                        if (historyId) {

                            window.deleteHistoryItem(historyId);
                        } else {

                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                });
            });
            
            // Événements de recherche
            document.getElementById('searchInput').addEventListener('input', searchTemplates);
            document.getElementById('categoryFilter').addEventListener('change', searchTemplates);
            document.getElementById('favoritesOnly').addEventListener('change', searchTemplates);
            
            // Gestion du drag & drop
            const uploadArea = document.getElementById('uploadArea');
            const fileInput = document.getElementById('fileInput');
            
            uploadArea.addEventListener('click', () => fileInput.click());
            
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        vscode.postMessage({
                            command: 'loadCustomTemplate',
                            yamlContent: e.target.result,
                            fileName: file.name
                        });
                    };
                    reader.readAsText(file);
                }
            });
            
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                
                const file = e.dataTransfer.files[0];
                if (file && (file.name.endsWith('.yaml') || file.name.endsWith('.yml'))) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        vscode.postMessage({
                            command: 'loadCustomTemplate',
                            yamlContent: e.target.result,
                            fileName: file.name
                        });
                    };
                    reader.readAsText(file);
                }
            });
        `;
    }

    /**
     * Script JavaScript pour le formulaire
     */
    private static getFormScript(template: TemplateData): string {
        return `
            const vscode = acquireVsCodeApi();
            const templateData = ${JSON.stringify(template)};
            let previewTimeout;
            
            // Fonction pour retourner à l'accueil
            function goBack() {
                vscode.postMessage({
                    command: 'goBack'
                });
            }
            
            // Fonction pour copier la prévisualisation
            function copyPreview() {
                const previewContent = document.getElementById('previewContent');
                const text = previewContent.textContent;
                
                if (text && text.trim() !== '') {
                    navigator.clipboard.writeText(text).then(() => {
                        const copyBtn = document.getElementById('copyBtn');
                        const originalText = copyBtn.textContent;
                        copyBtn.textContent = '✅ Copié !';
                        setTimeout(() => {
                            copyBtn.textContent = originalText;
                        }, 2000);
                    });
                }
            }
            

            
            // Gestion des champs conditionnels avec opérateurs avancés
            function evaluateCondition(condition, dependentValue) {
                const operator = condition.operator || '==';
                const value = condition.value;
                
                switch (operator) {
                    case '!=':
                        return dependentValue !== value;
                    case '>':
                        return parseFloat(dependentValue) > parseFloat(value);
                    case '<':
                        return parseFloat(dependentValue) < parseFloat(value);
                    case 'contains':
                        return dependentValue && dependentValue.includes(value);
                    case 'startsWith':
                        return dependentValue && dependentValue.startsWith(value);
                    case 'endsWith':
                        return dependentValue && dependentValue.endsWith(value);
                    case '==':
                    default:
                        return dependentValue === value;
                }
            }
            
            function updateVisibleFields() {
                const formData = getFormData();
                
                templateData.fields.forEach(field => {
                    const fieldElement = document.getElementById('field-' + field.key);
                    if (field.dependsOn) {
                        const dependentValue = formData[field.dependsOn.field];
                        const isVisible = evaluateCondition(field.dependsOn, dependentValue);
                        
                        if (isVisible) {
                            fieldElement.classList.remove('hidden');
                        } else {
                            fieldElement.classList.add('hidden');
                            // Réinitialiser la valeur du champ caché
                            const element = getFieldElement(field);
                            if (element) {
                                if (field.type === 'checkbox') {
                                    element.forEach(cb => cb.checked = false);
                                } else {
                                    element.value = '';
                                }
                            }
                        }
                    }
                });
            }
            
            function getFieldElement(field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    return document.querySelectorAll(\`input[name="\${field.key}"]\`);
                } else {
                    return document.getElementById(field.key);
                }
            }
            
            function getFormData() {
                const formData = {};
                templateData.fields.forEach(field => {
                    if (field.type === 'checkbox') {
                        if (field.options && field.options.length > 0) {
                            // Checkboxes multiples avec options
                            const checkboxes = document.querySelectorAll(\`input[name="\${field.key}"]:checked\`);
                            formData[field.key] = Array.from(checkboxes).map(cb => cb.value).join(', ');
                        } else {
                            // Checkbox simple (true/false)
                            const checkbox = document.getElementById(field.key);
                            formData[field.key] = checkbox && checkbox.checked ? 'true' : 'false';
                        }
                    } else if (field.type === 'radio') {
                        const radio = document.querySelector(\`input[name="\${field.key}"]:checked\`);
                        formData[field.key] = radio ? radio.value : '';
                    } else {
                        const element = document.getElementById(field.key);
                        formData[field.key] = element ? element.value : '';
                    }
                });
                return formData;
            }
            
            function validateField(field, value) {
                const errors = [];
                
                // Validation required
                if (field.required && (!value || value.trim() === '')) {
                    errors.push('Ce champ est obligatoire');
                }
                
                // Validation pattern
                if (field.pattern && value && !new RegExp(field.pattern).test(value)) {
                    errors.push(field.validationMessage || 'Format invalide');
                }
                
                // Validation numérique
                if (field.type === 'number' && value) {
                    const numValue = parseFloat(value);
                    if (field.min !== undefined && numValue < field.min) {
                        errors.push(\`La valeur doit être supérieure ou égale à \${field.min}\`);
                    }
                    if (field.max !== undefined && numValue > field.max) {
                        errors.push(\`La valeur doit être inférieure ou égale à \${field.max}\`);
                    }
                }
                
                return errors;
            }
            
            function validateForm() {
                const formData = getFormData();
                let isValid = true;
                
                templateData.fields.forEach(field => {
                    const fieldElement = document.getElementById('field-' + field.key);
                    if (fieldElement && !fieldElement.classList.contains('hidden')) {
                        const value = formData[field.key];
                        const errors = validateField(field, value);
                        const errorElement = document.getElementById('error-' + field.key);
                        
                        if (errors.length > 0) {
                            isValid = false;
                            errorElement.textContent = errors[0];
                            
                            // Mettre en évidence le champ en erreur
                            const inputElement = getFieldElement(field);
                            if (inputElement) {
                                if (field.type === 'checkbox' || field.type === 'radio') {
                                    inputElement.forEach(el => el.style.outline = '2px solid #fc8181');
                                } else {
                                    inputElement.style.borderColor = '#fc8181';
                                }
                            }
                        } else {
                            errorElement.textContent = '';
                            
                            // Réinitialiser le style
                            const inputElement = getFieldElement(field);
                            if (inputElement) {
                                if (field.type === 'checkbox' || field.type === 'radio') {
                                    inputElement.forEach(el => el.style.outline = '');
                                } else {
                                    inputElement.style.borderColor = '#4a5568';
                                }
                            }
                        }
                    }
                });
                
                return isValid;
            }
            
            function updatePreview() {
                const formData = getFormData();
                const previewContent = document.getElementById('previewContent');
                const copyBtn = document.getElementById('copyBtn');
                
                // Débounce pour éviter trop de requêtes
                clearTimeout(previewTimeout);
                previewTimeout = setTimeout(() => {
                    vscode.postMessage({
                        command: 'previewUpdate',
                        formData: formData
                    });
                }, 300);
            }
            
            // Écouter les messages de retour pour la prévisualisation
            window.addEventListener('message', event => {
                const message = event.data;
                if (message.command === 'updatePreview') {
                    const previewContent = document.getElementById('previewContent');
                    const copyBtn = document.getElementById('copyBtn');
                    
                    if (message.preview && message.preview.trim()) {
                        previewContent.innerHTML = \`<pre>\${message.preview}</pre>\`;
                        copyBtn.disabled = false;
                    } else {
                        previewContent.innerHTML = '<p class="preview-placeholder">Remplissez le formulaire pour voir la prévisualisation...</p>';
                        copyBtn.disabled = true;
                    }
                }
            });
            
            // Écouter les changements pour tous les champs
            templateData.fields.forEach(field => {
                const elements = getFieldElement(field);
                if (elements) {
                    if (field.type === 'checkbox' || field.type === 'radio') {
                        elements.forEach(element => {
                            element.addEventListener('change', () => {
                                updateVisibleFields();
                                updatePreview();
                                validateForm();
                            });
                        });
                    } else {
                        elements.addEventListener('change', () => {
                            updateVisibleFields();
                            updatePreview();
                        });
                        elements.addEventListener('input', () => {
                            updateVisibleFields();
                            updatePreview();
                        });
                        elements.addEventListener('blur', () => {
                            validateForm();
                        });
                    }
                }
            });
            
            // Empêcher la soumission traditionnelle du formulaire
            document.getElementById('templateForm').addEventListener('submit', (e) => {
                e.preventDefault();
                if (validateForm()) {
                    const formData = getFormData();
                    vscode.postMessage({
                        command: 'submit',
                        formData: formData
                    });
                }
            });
            
            // Initialiser
            updateVisibleFields();
            updatePreview();
        `;
    }
}
