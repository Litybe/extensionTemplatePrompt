# 🔍 Live Prompt Debug Guide

## ✅ **Affichage en Live Forcé pour Debug**

J'ai **forcé l'affichage** de la section "Aperçu du Prompt" pour identifier le problème.

### 🎯 **Ce qui a été modifié :**

#### **1. Affichage Forcé**
- ✅ **Suppression de la condition** `{selectedTemplate.promptTemplate && ...}`
- ✅ **Affichage permanent** de la section aperçu
- ✅ **Debug info visible** en rouge

#### **2. Informations de Debug Ajoutées**
- ✅ **promptTemplate** : PRÉSENT ou ABSENT
- ✅ **formValues** : Valeurs actuelles du formulaire
- ✅ **Section toujours visible** même si pas de prompt

### 🧪 **Test Maintenant :**

#### **1. Lancez l'extension**
```bash
F5 → Ctrl+Shift+Alt+T
```

#### **2. Cliquez sur un template**
- Cherchez "Test Simple" ou n'importe quel template
- Cliquez dessus pour ouvrir le formulaire

#### **3. Vérifiez l'affichage**
Vous devriez voir **TOUJOURS** cette section :

```
📝 Aperçu du Prompt (en temps réel) - DEBUG

🔍 DEBUG: promptTemplate = PRÉSENT/ABSENT
🔍 DEBUG: formValues = {}

[Zone d'affichage du prompt]
```

### 🔍 **Diagnostic :**

#### **Si vous voyez la section :**
- ✅ L'affichage fonctionne
- ❌ Le problème vient du `promptTemplate` manquant

#### **Si vous ne voyez toujours rien :**
- ❌ Problème de rendu React
- ❌ Problème de compilation
- ❌ Problème de navigation

#### **Si promptTemplate = ABSENT :**
- ❌ Le parser YAML ne lit pas le `prompt_template`
- ❌ Le mapping vers `promptTemplate` ne fonctionne pas

### 📋 **Vérifications à faire :**

#### **1. Console F12**
- Ouvrez **F12** → **Console**
- Vérifiez les logs de debug
- Cherchez les erreurs en rouge

#### **2. Template YAML**
- Vérifiez que `templates/test-simple.yaml` existe
- Vérifiez qu'il contient `prompt_template:`

#### **3. Parser YAML**
- Vérifiez que le parser lit bien le champ
- Vérifiez le mapping vers `promptTemplate`

### 🎯 **Résultats Attendus :**

#### **Avec le template de test :**
```
🔍 DEBUG: promptTemplate = PRÉSENT
🔍 DEBUG: formValues = {}

Bonjour [nom], vous avez [age] ans.

Description: [description]

Ceci est un test de l'affichage en live du prompt.
```

#### **Après saisie :**
```
🔍 DEBUG: promptTemplate = PRÉSENT
🔍 DEBUG: formValues = {"nom":"John","age":"25"}

Bonjour John, vous avez 25 ans.

Description: [description]

Ceci est un test de l'affichage en live du prompt.
```

---

**Testez maintenant et dites-moi ce que vous voyez !** 🔍

