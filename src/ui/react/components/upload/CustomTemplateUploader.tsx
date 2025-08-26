import React from 'react';
import './CustomTemplateUploader.css';

interface CustomTemplateUploaderProps {
  onLoadCustomTemplate: (yamlContent: string, fileName: string) => void;
  className?: string;
}

export const CustomTemplateUploader: React.FC<CustomTemplateUploaderProps> = ({
  onLoadCustomTemplate,
  className = ''
}) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onLoadCustomTemplate(content, file.name);
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.currentTarget.classList.remove('dragover');
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const file = event.dataTransfer.files[0];
    if (file && (file.name.endsWith('.yaml') || file.name.endsWith('.yml'))) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onLoadCustomTemplate(content, file.name);
      };
      reader.readAsText(file);
    }
  };

  const handleClick = () => {
    const fileInput = document.getElementById('customTemplateFileInput') as HTMLInputElement;
    fileInput?.click();
  };

  return (
    <div className={`custom-template-uploader ${className}`}>
      <div 
        className="upload-area"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <h3>📁 Charger un template personnalisé</h3>
        <p>Glissez-déposez un fichier YAML ou cliquez pour sélectionner</p>
        <input
          type="file"
          accept=".yaml,.yml"
          style={{ display: 'none' }}
          id="customTemplateFileInput"
          onChange={handleFileChange}
        />
        <div className="upload-button">
          Choisir un fichier
        </div>
      </div>
    </div>
  );
};

export default CustomTemplateUploader;
