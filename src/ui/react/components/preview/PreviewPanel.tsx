import React from 'react';
import { Button } from '../common/Button';
import { Select } from '../common/Select';
import { FormData } from '../form/TemplateForm';
import './PreviewPanel.css';

export enum PromptFormat {
  NORMAL = 'normal',
  JSON = 'json'
}

export interface PreviewPanelProps {
  preview: string;
  formData?: FormData;
  format?: PromptFormat;
  onFormatChange?: (format: PromptFormat) => void;
  className?: string;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  preview,
  formData,
  format = PromptFormat.NORMAL,
  onFormatChange,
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="preview-panel__title">📋 Prévisualisation du prompt</h3>
          {onFormatChange && (
            <div style={{ width: '140px', fontSize: '12px' }}>
              <Select
                value={format}
                onChange={(value) => onFormatChange(value as PromptFormat)}
                options={[
                  { value: PromptFormat.NORMAL, label: 'Format normal' },
                  { value: PromptFormat.JSON, label: 'Format JSON' }
                ]}
              />
            </div>
          )}
        </div>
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
