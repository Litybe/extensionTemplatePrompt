import React, { useState, useEffect } from 'react';

interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'multiline' | 'number' | 'date' | 'checkbox' | 'radio' | 'email' | 'url';
  options?: string[];
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  fields: TemplateField[];
}

interface SimpleFormProps {
  template?: Template;
}

const SimpleForm: React.FC<SimpleFormProps> = ({ template }) => {
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [preview, setPreview] = useState<string>('');

  // Initialiser les données du formulaire
  useEffect(() => {
    if (!template || !template.fields) return;
    const initialData: { [key: string]: string } = {};
    template.fields.forEach(field => {
      initialData[field.key] = field.defaultValue || '';
    });
    setFormData(initialData);
  }, [template]);

  // Mettre à jour la prévisualisation
  useEffect(() => {
    const vscode = (window as any).acquireVsCodeApi?.();
    if (vscode) {
      vscode.postMessage({
        command: 'previewUpdate',
        formData
      });
    }
  }, [formData]);

  // Écouter les messages de VS Code
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      if (message.command === 'updatePreview') {
        setPreview(message.preview || '');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleInputChange = (fieldKey: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldKey]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vscode = (window as any).acquireVsCodeApi?.();
    if (vscode) {
      vscode.postMessage({
        command: 'submit',
        formData
      });
    }
  };

  const handleGoBack = () => {
    const vscode = (window as any).acquireVsCodeApi?.();
    if (vscode) {
      vscode.postMessage({
        command: 'goBack'
      });
    }
  };

  const renderField = (field: TemplateField) => {
    const commonStyle = {
      width: '100%',
      padding: '14px',
      border: '1px solid #4a5568',
      borderRadius: '8px',
      fontSize: '14px',
      background: '#1a202c',
      color: '#f7fafc',
      boxSizing: 'border-box' as const
    };

    const value = formData[field.key] || '';

    switch (field.type) {
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            style={commonStyle}
            required={field.required}
          >
            <option value="">Sélectionnez...</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'multiline':
        return (
          <textarea
            value={value}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            style={{ ...commonStyle, minHeight: '120px', resize: 'vertical' as const }}
            required={field.required}
          />
        );
      
      case 'checkbox':
        return (
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={value === 'true'}
              onChange={(e) => handleInputChange(field.key, e.target.checked ? 'true' : 'false')}
              style={{ accentColor: '#63b3ed' }}
            />
            <span>{field.placeholder || 'Activer cette option'}</span>
          </label>
        );
      
      default:
        return (
          <input
            type={field.type}
            value={value}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            style={commonStyle}
            required={field.required}
          />
        );
    }
  };

  if (!template) {
    return (
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        background: '#1a202c',
        color: '#f7fafc',
        minHeight: '100vh',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ color: '#f7fafc', marginBottom: '16px' }}>⏳ Chargement...</h1>
          <p style={{ color: '#a0aec0' }}>Chargement du template...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      background: '#1a202c',
      color: '#f7fafc',
      minHeight: '100vh',
      padding: '24px'
    }}>
      <header style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: '700', 
          margin: '0 0 12px 0',
          color: '#f7fafc'
        }}>
          📝 {template?.name || 'Template'}
        </h1>
        <p style={{ 
          fontSize: '1rem', 
          color: '#a0aec0',
          margin: '0'
        }}>
          {template?.description || 'Description du template'}
        </p>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Formulaire */}
        <div style={{
          background: '#2d3748',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #4a5568'
        }}>
          <form onSubmit={handleSubmit}>
            {(template?.fields || []).map((field) => (
              <div key={field.key} style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#f7fafc',
                  fontSize: '14px'
                }}>
                  {field.label}
                  {field.required && <span style={{ color: '#fc8181' }}>*</span>}
                </label>
                {renderField(field)}
              </div>
            ))}
            
            <div style={{
              display: 'flex',
              gap: '16px',
              justifyContent: 'space-between',
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '1px solid #4a5568'
            }}>
              <button
                type="button"
                onClick={handleGoBack}
                style={{
                  background: '#4a5568',
                  color: '#f7fafc',
                  border: 'none',
                  padding: '14px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                ← Retour à l'accueil
              </button>
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                🚀 Générer le prompt
              </button>
            </div>
          </form>
        </div>
        
        {/* Prévisualisation */}
        <div style={{
          background: '#2d3748',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #4a5568',
          position: 'sticky' as const,
          top: '24px'
        }}>
          <h3 style={{
            color: '#f7fafc',
            marginBottom: '16px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            📋 Prévisualisation du prompt
          </h3>
          
          <div style={{
            background: '#1a202c',
            border: '1px solid #4a5568',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '16px',
            minHeight: '200px',
            maxHeight: '400px',
            overflowY: 'auto' as const,
            fontFamily: '"Consolas", "Monaco", "Courier New", monospace',
            fontSize: '14px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap' as const
          }}>
            {preview || (
              <div style={{
                color: '#718096',
                fontStyle: 'italic',
                textAlign: 'center',
                margin: '60px 0'
              }}>
                Remplissez le formulaire pour voir la prévisualisation...
              </div>
            )}
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(preview)}
              disabled={!preview}
              style={{
                background: preview ? '#3182ce' : '#4a5568',
                color: 'white',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: preview ? 'pointer' : 'not-allowed',
                fontWeight: '500'
              }}
            >
              📋 Copier le prompt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleForm;
