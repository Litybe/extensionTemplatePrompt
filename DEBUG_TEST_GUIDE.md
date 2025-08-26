# 🔍 Debug Test Guide - Aperçu en Live et Génération

## 🚨 **Problème Identifié :**
- ❌ L'affichage en live du prompt ne fonctionne pas
- ❌ Le bouton de génération ne fonctionne pas

## 🔧 **Debug Ajouté :**

### **1. Logs de Debug dans generateLivePrompt()**
- ✅ Logs pour `selectedTemplate`
- ✅ Logs pour `selectedTemplate?.promptTemplate`
- ✅ Logs pour `formValues`
- ✅ Logs pour chaque remplacement de placeholder
- ✅ Logs pour le prompt final

### **2. Logs de Debug dans generateCode()**
- ✅ Logs pour `selectedTemplate`
- ✅ Logs pour les champs manquants
- ✅ Logs pour le `promptTemplate` original
- ✅ Logs pour chaque remplacement
- ✅ Logs pour l'API VS Code
- ✅ Logs pour les messages envoyés

### **3. Template de Test Créé**
- ✅ `templates/test-simple.yaml` avec prompt_template

## 🧪 **Test de Debug :**

### **1. Lancez l'extension**
```bash
F5 → Ctrl+Shift+Alt+T
```

### **2. Ouvrez la Console F12**
- **F12** → **Console** tab
- Vérifiez que les logs apparaissent

### **3. Cliquez sur "Test Simple"**
- Cherchez le template "Test Simple" dans la liste
- Cliquez dessus
- **Logs attendus :**
  ```
  🎯 SimpleHome: Selecting template: test-simple
  🔍 generateLivePrompt called
  🔍 selectedTemplate: {id: "test-simple", name: "Test Simple", ...}
  🔍 selectedTemplate?.promptTemplate: "Bonjour {{nom}}, vous avez {{age}} ans..."
  ```

### **4. Tapez dans les champs**
- Tapez "John" dans le champ "Nom"
- **Logs attendus :**
  ```
  🔍 Replacing {{nom}} with "John"
  🔍 Replacing {{age}} with "[age]"
  🔍 Final prompt: "Bonjour John, vous avez [age] ans..."
  ```

### **5. Testez le bouton Générer**
- Remplissez tous les champs requis
- Cliquez "Générer le Code"
- **Logs attendus :**
  ```
  🚀 generateCode called
  🚀 selectedTemplate: {id: "test-simple", ...}
  🚀 Original promptTemplate: "Bonjour {{nom}}, vous avez {{age}} ans..."
  🚀 Replacing {{nom}} with "John"
  🚀 Replacing {{age}} with "25"
  🚀 Final generated prompt: "Bonjour John, vous avez 25 ans..."
  🚀 VS Code API available: true/false
  🚀 Sending message: {command: "generateCode", prompt: "...", templateName: "Test Simple"}
  ```

## 🔍 **Points de Vérification :**

### **1. Template Loading**
- ✅ Les templates YAML sont-ils chargés ?
- ✅ Le `promptTemplate` est-il présent ?
- ✅ Les `fields` sont-ils corrects ?

### **2. React State**
- ✅ `selectedTemplate` est-il défini ?
- ✅ `formValues` se met-il à jour ?
- ✅ `currentView` passe-t-il à 'template' ?

### **3. API Communication**
- ✅ L'API VS Code est-elle disponible ?
- ✅ Les messages sont-ils envoyés ?
- ✅ Le handler backend reçoit-il les messages ?

## 📋 **Template de Test :**

```yaml
name: "Test Simple"
description: "Template de test pour vérifier l'affichage en live"
id: "test-simple"
fields:
  - key: "nom"
    label: "Nom"
    type: "text"
    required: true
    placeholder: "Votre nom"
  - key: "age"
    label: "Âge"
    type: "number"
    required: true
    placeholder: "Votre âge"
  - key: "description"
    label: "Description"
    type: "multiline"
    placeholder: "Description..."
prompt_template: |
  Bonjour {{nom}}, vous avez {{age}} ans.
  
  Description: {{description}}
  
  Ceci est un test de l'affichage en live du prompt.
```

## 🎯 **Résultats Attendus :**

### **Aperçu en Live :**
```
Bonjour [nom], vous avez [age] ans.

Description: [description]

Ceci est un test de l'affichage en live du prompt.
```

### **Après saisie :**
```
Bonjour John, vous avez 25 ans.

Description: Test de l'affichage en live

Ceci est un test de l'affichage en live du prompt.
```

## 🚨 **Si les logs n'apparaissent pas :**

1. **Vérifiez la compilation** : `npm run compile`
2. **Vérifiez l'extension** : Redémarrez avec F5
3. **Vérifiez la console** : F12 → Console
4. **Vérifiez les erreurs** : F12 → Console (erreurs en rouge)

---

**Testez et partagez les logs de la console pour identifier le problème !** 🔍

