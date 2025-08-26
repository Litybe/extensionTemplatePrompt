# 🎯 Aperçu en Live du Prompt - Guide de Test

## ✅ **Nouvelles Fonctionnalités Ajoutées :**

### **1. Aperçu en Temps Réel du Prompt**
- ✅ **Affichage live** du prompt pendant la saisie
- ✅ **Remplacement automatique** des placeholders `{{key}}` par les valeurs
- ✅ **Placeholders vides** affichés comme `[key]` pour guider l'utilisateur
- ✅ **Zone de prévisualisation** avec scroll et formatage monospace

### **2. Bouton de Génération Fonctionnel**
- ✅ **Validation** des champs requis avant génération
- ✅ **Envoi du prompt** à VS Code/Cursor via API
- ✅ **Ouverture automatique** d'un nouvel éditeur avec le prompt
- ✅ **Fallback** : copie dans le presse-papier si API non disponible
- ✅ **Notification** de succès avec nom du template

### **3. Interface Améliorée**
- ✅ **Section dédiée** pour l'aperçu du prompt
- ✅ **Style monospace** pour une meilleure lisibilité
- ✅ **Hauteur limitée** avec scroll pour les prompts longs
- ✅ **Indicateur visuel** pour les placeholders

## 🧪 **Test maintenant :**

### **1. Lancez l'extension**
```bash
F5 → Ctrl+Shift+Alt+T
```

### **2. Cliquez sur un template avec des champs**
- Le formulaire s'ouvre avec les champs YAML
- **L'aperçu du prompt apparaît en bas** avec les placeholders

### **3. Testez l'aperçu en live**
- **Tapez dans les champs** → Le prompt se met à jour instantanément
- **Les placeholders vides** s'affichent comme `[nomDuChamp]`
- **Les valeurs saisies** remplacent les placeholders `{{nomDuChamp}}`

### **4. Testez la génération**
- **Remplissez les champs requis** (marqués avec *)
- **Cliquez "Générer le Code"**
- **Résultat attendu** :
  - ✅ Nouvel éditeur s'ouvre avec le prompt généré
  - ✅ Notification de succès
  - ✅ Prompt formaté en Markdown

### **5. Testez les différents types de champs**
- **Text** : Remplace `{{textField}}`
- **Select** : Remplace `{{selectField}}` par l'option choisie
- **Checkbox** : Remplace `{{checkboxField}}` par true/false
- **Multiline** : Remplace `{{multilineField}}` avec saut de ligne

## 🔍 **Debug :**

### **Console F12**
- Logs de changement de valeurs : `handleFieldChange`
- Logs de génération : `Generated prompt:`
- Logs d'envoi : `📤 Prompt sent to VS Code/Cursor`

### **Badge Debug**
- Affiche "Code généré !" après génération
- Affiche "Opened: [nom]" quand template sélectionné

## 📋 **Exemple de Test :**

### **Template YAML :**
```yaml
name: "Use Case Simple"
id: "use-case-simple"
description: "Génère un Use Case basique"
fields:
  - key: "entityName"
    label: "Nom de l'entité"
    type: "text"
    required: true
    placeholder: "Ex: User, Product"
    
  - key: "includeValidation"
    label: "Inclure la validation"
    type: "checkbox"
    defaultValue: true
    
  - key: "description"
    label: "Description"
    type: "multiline"
    placeholder: "Description du Use Case..."

prompt_template: |
  Crée un Use Case pour {{entityName}}.
  
  Inclure validation: {{includeValidation}}
  
  Description: {{description}}
  
  Génère le code C# correspondant.
```

### **Résultat Attendu :**

1. **Aperçu initial** :
```
Crée un Use Case pour [entityName].

Inclure validation: true

Description: [description]

Génère le code C# correspondant.
```

2. **Après saisie** :
```
Crée un Use Case pour User.

Inclure validation: true

Description: Gestion des utilisateurs avec validation

Génère le code C# correspondant.
```

## 🎯 **Fonctionnalités Avancées :**

### **Gestion des Erreurs**
- **Champs requis manquants** → Alert avec liste des champs
- **API non disponible** → Fallback vers presse-papier
- **Template sans prompt** → Message "Aucun template de prompt défini"

### **Performance**
- **Mise à jour instantanée** du prompt à chaque changement
- **Optimisation** avec React pour éviter les re-renders inutiles
- **Scroll fluide** pour les prompts longs

---

**Testez et dites-moi si l'aperçu en live et la génération fonctionnent parfaitement !** 🚀
