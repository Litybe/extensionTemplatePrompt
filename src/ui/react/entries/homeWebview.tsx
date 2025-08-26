import React from 'react';
import { createRoot } from 'react-dom/client';
import SimpleHome from '../components/SimpleHome';

// Initialiser l'application React
const container = document.getElementById('root');

if (container) {
  const root = createRoot(container);

  // Récupérer les données initiales depuis VS Code (déjà acquise dans le HTML)
  const initialData = (window as any).initialData || {};

  root.render(
    <React.StrictMode>
      <SimpleHome
        templates={initialData.templates || []}
        userPreferences={initialData.userPreferences || { favoriteTemplates: [], recentTemplates: [], theme: 'dark' }}
        promptHistory={initialData.promptHistory || []}
      />
    </React.StrictMode>
  );

} else {
  document.body.innerHTML = '<h1 style="color: red;">ERROR: Root element not found</h1>';
}