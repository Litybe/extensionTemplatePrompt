import React from 'react';
import { TemplateData } from '../../types';
import { TemplateCard } from './TemplateCard';
import './TemplateGrid.css';

export interface TemplateGridProps {
  templates: TemplateData[];
  favoriteTemplates?: string[];
  onSelectTemplate: (templateId: string) => void;
  onToggleFavorite?: (templateId: string) => void;
  onDeleteTemplate?: (templateId: string) => void;
  emptyMessage?: string;
  className?: string;
}

export const TemplateGrid: React.FC<TemplateGridProps> = ({
  templates,
  favoriteTemplates = [],
  onSelectTemplate,
  onToggleFavorite,
  onDeleteTemplate,
  emptyMessage = 'Aucun template disponible',
  className = ''
}) => {
  if (templates.length === 0) {
    return (
      <div className={`template-grid-empty ${className}`}>
        <div className="template-grid-empty__content">
          <h3>Aucun résultat</h3>
          <p>{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`template-grid ${className}`}>
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          isFavorite={favoriteTemplates.includes(template.id)}
          onSelect={onSelectTemplate}
          onToggleFavorite={onToggleFavorite}
          onDelete={template.isCustom ? onDeleteTemplate : undefined}
        />
      ))}
    </div>
  );
};
