import React, { useState, useEffect } from 'react';
import { TemplateData } from '../../types';
import { Header } from '../layout/Header';
import { Container } from '../layout/Container';
import { TemplateForm, FormData } from '../form/TemplateForm';
import { PreviewPanel } from '../preview/PreviewPanel';
import { useVSCodeApi } from '../../hooks/useVSCodeApi';
import { useTheme } from '../../hooks/useTheme';
import './FormApp.css';

export interface FormAppProps {
  template: TemplateData;
  initialFormData?: FormData;
  initialTheme?: 'dark' | 'light';
}

export const FormApp: React.FC<FormAppProps> = ({
  template,
  initialFormData = {},
  initialTheme = 'dark'
}) => {
  const { postMessage, onMessage } = useVSCodeApi();
  const { theme, toggleTheme } = useTheme(initialTheme);
  
  const [preview, setPreview] = useState<string>('');
  const [formData, setFormData] = useState<FormData>(initialFormData);

  useEffect(() => {
    const unsubscribe = onMessage((message) => {
      if (message.command === 'updatePreview') {
        setPreview(message.preview || '');
      }
    });

    return unsubscribe;
  }, [onMessage]);

  const handleSubmit = (data: FormData) => {
    postMessage({
      command: 'submit',
      formData: data
    });
  };

  const handlePreviewUpdate = (data: FormData) => {
    setFormData(data);
    postMessage({
      command: 'previewUpdate',
      formData: data
    });
  };

  const handleGoBack = () => {
    postMessage({
      command: 'goBack'
    });
  };

  const handleToggleTheme = () => {
    toggleTheme();
    postMessage({
      command: 'toggleTheme'
    });
  };

  return (
    <div className="form-app">
      <Container maxWidth="xl">
        <Header
          title={`📝 ${template.name}`}
          subtitle={template.description}
          onToggleTheme={handleToggleTheme}
          currentTheme={theme}
        />

        <div className="form-app__layout">
          <div className="form-app__form">
            <TemplateForm
              template={template}
              initialData={initialFormData}
              onSubmit={handleSubmit}
              onPreviewUpdate={handlePreviewUpdate}
              onGoBack={handleGoBack}
            />
          </div>
          
          <div className="form-app__preview">
            <PreviewPanel
              preview={preview}
              formData={formData}
            />
          </div>
        </div>
      </Container>
    </div>
  );
};
