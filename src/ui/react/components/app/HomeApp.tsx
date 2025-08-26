import React, { useState, useEffect, useMemo } from 'react';
import { TemplateData, UserPreferences, PromptHistory } from '../../types';
import { Header } from '../layout/Header';
import { Container } from '../layout/Container';
import { SearchBar } from '../search/SearchBar';
import { FilterControls, FilterState } from '../search/FilterControls';
import { TemplateGrid } from '../templates/TemplateGrid';
import { useVSCodeApi } from '../../hooks/useVSCodeApi';
import { useTheme } from '../../hooks/useTheme';
import './HomeApp.css';

export interface HomeAppProps {
  initialTemplates?: TemplateData[];
  initialUserPreferences?: UserPreferences;
  initialPromptHistory?: PromptHistory[];
}

export const HomeApp: React.FC<HomeAppProps> = ({
  initialTemplates = [],
  initialUserPreferences = {
    theme: 'dark',
    autoSave: true,
    showPreview: true,
    favoriteTemplates: [],
    recentTemplates: [],
    formData: {}
  },
  initialPromptHistory = []
}) => {
  const { postMessage } = useVSCodeApi();
  const { theme, toggleTheme, setTheme } = useTheme(initialUserPreferences.theme);
  
  const [templates, setTemplates] = useState<TemplateData[]>(initialTemplates);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(initialUserPreferences);
  const [promptHistory, setPromptHistory] = useState<PromptHistory[]>(initialPromptHistory);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    category: '',
    onlyFavorites: false
  });

  // Update theme in preferences when it changes
  useEffect(() => {
    setUserPreferences(prev => ({ ...prev, theme }));
  }, [theme]);

  // Filter templates based on search and filters
  const filteredTemplates = useMemo(() => {
    return templates.filter(template => {
      // Search filter
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        const matchesName = template.name.toLowerCase().includes(searchLower);
        const matchesDescription = template.description.toLowerCase().includes(searchLower);
        const matchesTags = template.tags?.some(tag => 
          tag.toLowerCase().includes(searchLower)
        ) || false;
        
        if (!matchesName && !matchesDescription && !matchesTags) {
          return false;
        }
      }
      
      // Category filter
      if (filters.category) {
        const matchesCategory = template.category === filters.category ||
          (template.tags && template.tags.includes(filters.category));
        if (!matchesCategory) {
          return false;
        }
      }
      
      // Favorites filter
      if (filters.onlyFavorites) {
        if (!userPreferences.favoriteTemplates.includes(template.id)) {
          return false;
        }
      }
      
      return true;
    });
  }, [templates, searchQuery, filters, userPreferences.favoriteTemplates]);

  // Group filtered templates
  const defaultTemplates = filteredTemplates.filter(t => !t.isCustom);
  const customTemplates = filteredTemplates.filter(t => t.isCustom);
  const favoriteTemplates = filteredTemplates.filter(t => 
    userPreferences.favoriteTemplates.includes(t.id)
  );
  const recentTemplates = templates
    .filter(t => userPreferences.recentTemplates.includes(t.id))
    .sort((a, b) => {
      const aIndex = userPreferences.recentTemplates.indexOf(a.id);
      const bIndex = userPreferences.recentTemplates.indexOf(b.id);
      return aIndex - bIndex;
    })
    .slice(0, 6);

  const handleSelectTemplate = (templateId: string) => {
    postMessage({
      command: 'selectTemplate',
      templateId
    });
  };

  const handleToggleFavorite = (templateId: string) => {
    postMessage({
      command: 'toggleFavorite',
      templateId
    });
    
    // Optimistic update
    setUserPreferences(prev => {
      const favorites = [...prev.favoriteTemplates];
      const index = favorites.indexOf(templateId);
      
      if (index > -1) {
        favorites.splice(index, 1);
      } else {
        favorites.push(templateId);
      }
      
      return { ...prev, favoriteTemplates: favorites };
    });
  };

  const handleDeleteTemplate = (templateId: string) => {
    postMessage({
      command: 'deleteTemplate',
      templateId
    });
    
    // Optimistic update
    setTemplates(prev => prev.filter(t => t.id !== templateId));
  };

  const handleToggleThemeClick = () => {
    toggleTheme();
    postMessage({
      command: 'toggleTheme'
    });
  };

  const handleLoadCustomTemplate = (yamlContent: string, fileName: string) => {
    postMessage({
      command: 'loadCustomTemplate',
      yamlContent,
      fileName
    });
  };

  const clearSearch = () => {
    setSearchQuery('');
    setFilters({ category: '', onlyFavorites: false });
  };

  return (
    <div className="home-app">
      <Container>
        <Header
          title="🎯 C# Templates Generator"
          subtitle="Générez facilement vos Use Cases, Repositories et Controllers"
          onToggleTheme={handleToggleThemeClick}
          currentTheme={theme}
        >
          <div className="home-app__search">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={clearSearch}
            />
            <FilterControls
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>
        </Header>

        <div className="home-app__upload">
          <div className="upload-area">
            <h3>📁 Charger un template personnalisé</h3>
            <p>Glissez-déposez un fichier YAML ou cliquez pour sélectionner</p>
            <input
              type="file"
              accept=".yaml,.yml"
              style={{ display: 'none' }}
              id="fileInput"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const content = event.target?.result as string;
                    handleLoadCustomTemplate(content, file.name);
                  };
                  reader.readAsText(file);
                }
              }}
            />
            <label htmlFor="fileInput" className="upload-button">
              Choisir un fichier
            </label>
          </div>
        </div>

        {recentTemplates.length > 0 && (
          <section className="home-app__section">
            <h2>🕒 Récemment utilisés</h2>
            <TemplateGrid
              templates={recentTemplates}
              favoriteTemplates={userPreferences.favoriteTemplates}
              onSelectTemplate={handleSelectTemplate}
              onToggleFavorite={handleToggleFavorite}
              onDeleteTemplate={handleDeleteTemplate}
            />
          </section>
        )}

        {favoriteTemplates.length > 0 && (
          <section className="home-app__section">
            <h2>⭐ Favoris</h2>
            <TemplateGrid
              templates={favoriteTemplates}
              favoriteTemplates={userPreferences.favoriteTemplates}
              onSelectTemplate={handleSelectTemplate}
              onToggleFavorite={handleToggleFavorite}
              onDeleteTemplate={handleDeleteTemplate}
            />
          </section>
        )}

        {promptHistory.length > 0 && (
          <section className="home-app__section">
            <h2>📚 Historique des prompts</h2>
            <div className="home-app__history">
              {promptHistory.slice(0, 10).map((historyItem) => (
                <div key={historyItem.id} className="history-card">
                  <div className="history-header">
                    <div className="history-info">
                      <h4>{historyItem.templateName}</h4>
                      <span className="history-date">
                        {new Date(historyItem.timestamp).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="history-actions">
                      <button
                        className="history-action-btn"
                        onClick={() => navigator.clipboard.writeText(historyItem.prompt)}
                        title="Copier le prompt"
                      >
                        📋
                      </button>
                      <button
                        className="history-action-btn history-action-btn--danger"
                        onClick={() => {
                          postMessage({
                            command: 'deleteHistoryItem',
                            historyId: historyItem.id
                          });
                          setPromptHistory(prev => prev.filter(h => h.id !== historyItem.id));
                        }}
                        title="Supprimer"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <div className="history-preview">
                    {historyItem.prompt.length > 150
                      ? `${historyItem.prompt.substring(0, 150)}...`
                      : historyItem.prompt
                    }
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="home-app__section">
          <h2>📋 Templates par défaut</h2>
          <TemplateGrid
            templates={defaultTemplates}
            favoriteTemplates={userPreferences.favoriteTemplates}
            onSelectTemplate={handleSelectTemplate}
            onToggleFavorite={handleToggleFavorite}
            onDeleteTemplate={handleDeleteTemplate}
            emptyMessage="Aucun template par défaut trouvé"
          />
        </section>

        {customTemplates.length > 0 && (
          <section className="home-app__section">
            <h2>🔧 Templates personnalisés</h2>
            <TemplateGrid
              templates={customTemplates}
              favoriteTemplates={userPreferences.favoriteTemplates}
              onSelectTemplate={handleSelectTemplate}
              onToggleFavorite={handleToggleFavorite}
              onDeleteTemplate={handleDeleteTemplate}
            />
          </section>
        )}

        <footer className="home-app__footer">
          <p>Utilisez Ctrl+Shift+Alt+T pour ouvrir rapidement le sélecteur de templates</p>
        </footer>
      </Container>
    </div>
  );
};
