# 🔍 Guide de Debug pour CURSOR

## 🚨 **IMPORTANT: Vous êtes sur Cursor, pas VS Code**

Cursor a quelques différences avec VS Code pour les extensions et les logs.

## 🎯 **Étapes de test dans Cursor**

### **1. Lancer l'extension dans Cursor**
```bash
1. Ouvrir ce dossier dans Cursor
2. Appuyer sur F5 (lance une nouvelle fenêtre avec l'extension)
3. Dans la nouvelle fenêtre, appuyer sur Ctrl+Shift+Alt+T
```

### **2. Vérifications visuelles immédiates**

Vous devriez voir en haut à droite un **badge rouge** avec :
```
🔍 CURSOR DEBUG
Templates: X
Clicks: 0
```

### **3. Tests des boutons (dans l'ordre)**

#### **🧪 Bouton rouge "TEST REACT"**
- **Cliquer dessus**
- **Attendu** : Le compteur "(0)" doit changer à "(1)", "(2)", etc.
- **Si ça marche** : React fonctionne ✅
- **Si ça ne marche pas** : React ne se charge pas ❌

#### **🔌 Bouton bleu "TEST API"**  
- **Cliquer dessus**
- **Attendu** : Message dans le badge "✅ VS Code API OK" ou "✅ NO VS Code API"
- **Si "VS Code API OK"** : Communication possible ✅
- **Si "NO VS Code API"** : Problème avec Cursor ❌

#### **📋 Bouton vert "TEST DATA"**
- **Cliquer dessus**
- **Attendu** : Message dans le badge "✅ Templates: X"
- **Si X > 0** : Données chargées ✅
- **Si X = 0** : Pas de templates ❌

### **4. Test des templates**
- **Cliquer sur une carte de template**
- **Attendu** : Le badge doit changer pour montrer "✅ Clicked: NomTemplate"
- **Si ça marche** : Les clics sont détectés ✅

## 🔍 **Comment voir les logs dans Cursor**

### **Option 1: Console de la webview**
1. Dans la fenêtre d'extension, faire **F12**
2. Aller dans l'onglet **Console**
3. Chercher les messages avec 🚀🔍✅❌

### **Option 2: Output de Cursor**
1. **View** → **Output** (ou Ctrl+Shift+U)
2. Sélectionner **"Extension Host"** dans le dropdown
3. Chercher les messages avec "CURSOR"

### **Option 3: Notifications**
- Les messages de test apparaissent comme notifications Cursor
- Chercher les popups "Cursor Debug: ..."

## 🧪 **Diagnostic selon les résultats**

### **Cas 1: Aucun badge visible**
**Problème** : L'extension ne se lance pas ou React ne se charge pas
**Solutions** :
```bash
# Recompiler
npm run compile

# Redémarrer Cursor complètement
# Relancer avec F5
```

### **Cas 2: Badge visible mais boutons ne marchent pas**
**Problème** : React se charge mais les événements ne fonctionnent pas
**Solutions** :
- Vérifier la console F12 pour les erreurs JavaScript
- Vérifier les permissions de la webview dans Cursor

### **Cas 3: Boutons marchent mais "NO VS Code API"**
**Problème** : Cursor ne fournit pas l'API VS Code standard
**Solutions** :
- Vérifier si Cursor a une API différente
- Regarder dans la console les erreurs d'API

### **Cas 4: API OK mais pas de templates**
**Problème** : Les données ne sont pas transmises
**Solutions** :
- Vérifier les logs "CURSOR: Templates data" dans F12
- Vérifier le service de templates

### **Cas 5: Tout marche sauf les clics sur templates**
**Problème** : Handler spécifique au template
**Solutions** :
- Vérifier les logs de clic dans F12
- Vérifier les messages envoyés à Cursor

## 🔧 **Actions correctives spécifiques à Cursor**

### **Si F12 ne marche pas dans Cursor**
```bash
# Essayer ces alternatives :
- Ctrl+Shift+I
- View → Developer → Toggle Developer Tools
- Help → Toggle Developer Tools
```

### **Si les logs n'apparaissent pas**
```bash
# Vérifier ces endroits :
1. F12 → Console (dans la webview)
2. View → Output → Extension Host (dans Cursor)
3. Help → Show All Commands → "Developer: Reload Window"
```

### **Si l'extension ne se lance pas**
```bash
# Diagnostics Cursor :
1. Help → Show All Commands → "Extensions: Show Running Extensions"
2. Vérifier que l'extension est active
3. Redémarrer Cursor si nécessaire
```

## 📋 **Checklist spécifique Cursor**

- [ ] Badge debug visible en haut à droite
- [ ] Bouton TEST REACT incrémente le compteur
- [ ] Bouton TEST API montre le statut de l'API
- [ ] Bouton TEST DATA montre le nombre de templates
- [ ] F12 ou Developer Tools accessible
- [ ] Console montre les logs avec emojis
- [ ] Clic sur template met à jour le badge
- [ ] Notifications "Cursor Debug" apparaissent

---

**Testez dans cet ordre et dites-moi exactement ce que vous voyez à chaque étape !** 🎯
