import React from 'react';
import { TemplateData } from '../../types';
import { Button } from '../common/Button';
import './TemplateCard.css';

export interface TemplateCardProps {
  template: TemplateData;
  isFavorite?: boolean;
  onSelect: (templateId: string) => void;
  onToggleFavorite?: (templateId: string) => void;
  onDelete?: (templateId: string) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  isFavorite = false,
  onSelect,
  onToggleFavorite,
  onDelete
}) => {
  const handleSelect = () => {
    onSelect(template.id);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(template.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce template ?')) {
      onDelete?.(template.id);
    }
  };

  return (
    <div className="template-card" onClick={handleSelect}>
      <div className="template-card__header">
        <div className={`template-card__badge ${template.isCustom ? 'template-card__badge--custom' : ''}`}>
          {template.isCustom ? 'Personnalisé' : 'Défaut'}
        </div>
        {onToggleFavorite && (
          <button
            className={`template-card__favorite ${isFavorite ? 'template-card__favorite--active' : ''}`}
            onClick={handleToggleFavorite}
            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            {isFavorite ? '⭐' : '☆'}
          </button>
        )}
      </div>
      
      <div className="template-card__content">
        <h3 className="template-card__title">{template.name}</h3>
        <p className="template-card__description">{template.description}</p>
        
        {template.useCount && template.useCount > 0 && (
          <div className="template-card__stats">
            Utilisé {template.useCount} fois
          </div>
        )}
        
        {template.tags && template.tags.length > 0 && (
          <div className="template-card__tags">
            {template.tags.map((tag, index) => (
              <span key={index} className="template-card__tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      
      {template.isCustom && onDelete && (
        <div className="template-card__actions">
          <Button
            variant="danger"
            size="small"
            onClick={() => handleDelete({} as React.MouseEvent)}
            icon="🗑️"
          >
            Supprimer
          </Button>
        </div>
      )}
    </div>
  );
};
