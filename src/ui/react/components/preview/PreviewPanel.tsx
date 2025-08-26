import React from 'react';
import { Button } from '../common/Button';
import { FormData } from '../form/TemplateForm';
import './PreviewPanel.css';

export interface PreviewPanelProps {
  preview: string;
  formData: FormData;
  className?: string;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  preview,
  formData,
  className = ''
}) => {
  const hasContent = preview && preview.trim() !== '';

  const handleCopy = async () => {
    if (hasContent) {
      try {
        await navigator.clipboard.writeText(preview);
        // You could add a toast notification here
      } catch (error) {

      }
    }
  };

  return (
    <div className={`preview-panel ${className}`}>
      <div className="preview-panel__header">
        <h3 className="preview-panel__title">📋 Prévisualisation du prompt</h3>
      </div>
      
      <div className="preview-panel__content">
        {hasContent ? (
          <pre className="preview-panel__text">{preview}</pre>
        ) : (
          <div className="preview-panel__placeholder">
            <p>Remplissez le formulaire pour voir la prévisualisation...</p>
          </div>
        )}
      </div>
      
      <div className="preview-panel__actions">
        <Button
          variant="primary"
          onClick={handleCopy}
          disabled={!hasContent}
          icon="📋"
        >
          Copier le prompt
        </Button>
      </div>
    </div>
  );
};
