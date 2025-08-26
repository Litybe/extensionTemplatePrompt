# 🔍 Guide de Debug - Extension C# Templates React

## 🚀 **Comment tester l'extension**

### 1. **Lancer l'extension en mode debug**
```bash
# Dans VS Code, ouvrir le projet d'extension
# Appuyer sur F5 pour lancer une nouvelle fenêtre VS Code avec l'extension
```

### 2. **Ouvrir l'interface**
```bash
# Dans la nouvelle fenêtre VS Code
Ctrl+Shift+Alt+T
```

## 🔍 **Logs de debug à surveiller**

### **Console de la webview (F12 dans l'interface)**
```javascript
// Au chargement
ReactHomeWebView: Initializing with data: { templatesCount: X, userPreferences: {...}, promptHistoryCount: Y }

// Au clic sur template
🎯 SimpleHome: Selecting template: use-case-simple
🔌 VS Code API available: true
📤 Sending message to VS Code: {command: "selectTemplate", templateId: "use-case-simple"}
✅ Message sent successfully

// Au clic sur suppression historique
🗑️ SimpleHome: Deleting history item: hist-123
🔌 VS Code API available for delete: true
📤 Sending delete message to VS Code: {command: "deleteHistoryItem", historyId: "hist-123"}
✅ Delete message sent successfully
```

### **Console VS Code (View > Output > Extension Host)**
```javascript
// Réception du message
🔄 ReactHomeWebView: Received message: {command: "selectTemplate", templateId: "use-case-simple"}
📋 ReactHomeWebView: Handling selectTemplate: use-case-simple

// Traitement dans le controller
🎯 ExtensionController: handleTemplateSelection called with: use-case-simple
✅ ExtensionController: Template found, showing form for: Use Case Simple

// Pour la suppression d'historique
🗑️ ExtensionController: handleDeleteHistoryItem called with: hist-123
🔄 ExtensionController: Updating interface...
```

## ❌ **Problèmes possibles et solutions**

### **1. "VS Code API not available"**
**Symptôme**: Alert "Erreur: VS Code API non disponible"
**Cause**: La webview ne peut pas communiquer avec VS Code
**Solutions**:
- Vérifier que l'extension est bien lancée avec F5
- Redémarrer VS Code et relancer l'extension
- Vérifier la console pour des erreurs de sécurité CSP

### **2. "Template not found"**
**Symptôme**: Erreur "Template XXX non trouvé"
**Cause**: Le service de templates ne trouve pas le template
**Solutions**:
```bash
# Vérifier les templates disponibles
console.log('Available templates:', this.templateService.getAllTemplates());
```

### **3. Clic ne fait rien**
**Symptôme**: Aucune réaction au clic sur template
**Debug étape par étape**:
1. **Console webview**: Vérifier les logs `🎯 SimpleHome: Selecting template:`
2. **Si pas de log**: Problème dans React (vérifier onClick)
3. **Si log mais pas de suite**: Problème API VS Code
4. **Console VS Code**: Vérifier `🔄 ReactHomeWebView: Received message:`
5. **Si pas reçu**: Problème communication webview
6. **Si reçu mais pas traité**: Vérifier les handlers

### **4. Suppression historique ne marche pas**
**Debug étape par étape**:
1. **Console webview**: Vérifier `🗑️ SimpleHome: Deleting history item:`
2. **Confirmation dialog**: Vérifier que l'utilisateur confirme
3. **Console VS Code**: Vérifier `🗑️ ExtensionController: handleDeleteHistoryItem`
4. **Service**: Vérifier `userPreferencesService.removeFromHistory()`

## 🛠️ **Commandes de debug utiles**

### **Dans la console webview (F12)**
```javascript
// Vérifier les données initiales
console.log('Initial data:', window.initialData);

// Vérifier l'API VS Code
console.log('VS Code API:', window.acquireVsCodeApi?.());

// Tester manuellement un message
const vscode = window.acquireVsCodeApi?.();
vscode?.postMessage({command: 'selectTemplate', templateId: 'test'});
```

### **Dans la console VS Code**
```javascript
// Lister les templates
console.log('Templates:', this.templateService.getAllTemplates());

// Vérifier les préférences
console.log('Preferences:', this.userPreferencesService.getPreferences());

// Vérifier l'historique
console.log('History:', this.userPreferencesService.getHistory(10));
```

## 🎯 **Tests spécifiques**

### **Test 1: Sélection de template**
1. Ouvrir l'interface (`Ctrl+Shift+Alt+T`)
2. Cliquer sur "Use Case Simple"
3. **Attendu**: Formulaire s'ouvre
4. **Debug**: Suivre les logs de `selectTemplate`

### **Test 2: Suppression historique**
1. Générer un prompt avec un template
2. Retourner à l'accueil
3. Cliquer sur 🗑️ dans l'historique
4. Confirmer la suppression
5. **Attendu**: Élément disparaît de l'historique
6. **Debug**: Suivre les logs de `deleteHistoryItem`

### **Test 3: Expansion prompt**
1. Dans l'historique, cliquer sur 👁️
2. **Attendu**: Prompt complet s'affiche
3. Cliquer sur 🔼 pour réduire
4. **Attendu**: Prompt se réduit

## 🔧 **Mode développement**

### **Watch mode pour développement**
```bash
# Terminal 1: Watch extension TypeScript
npm run watch:extension

# Terminal 2: Watch webviews React
npm run watch:webviews

# Dans VS Code: Rechargement avec Ctrl+R dans la fenêtre d'extension
```

### **Debug React avec source maps**
- Ouvrir F12 dans la webview
- Onglet Sources > webpack://
- Les fichiers TypeScript sont disponibles pour debug

---

## 🎉 **Fonctionnalités ajoutées**

### ✅ **Logs de debug complets**
- Traçage de tous les messages webview ↔ VS Code
- Identification des problèmes de communication
- Feedback visuel avec emojis pour faciliter le debug

### ✅ **Expansion des prompts**
- Bouton 👁️ pour voir le prompt complet
- Bouton 🔼 pour réduire
- Gestion d'état React pour l'expansion

### ✅ **Amélioration UX**
- Confirmations pour les suppressions
- Feedback visuel lors de la copie
- Tooltips sur tous les boutons
- Hover effects sur les boutons

L'extension est maintenant **entièrement debuggable** et prête pour les tests ! 🚀
