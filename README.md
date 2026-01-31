# GlobalExam Auto Helper

Extension Chrome professionnelle pour automatiser l'entraînement sur GlobalExam (exam.global-exam.com).

## 🎯 Fonctionnalités

- ✅ **Auto-correction automatique** : Sélection automatique des bonnes réponses
- ➡️ **Navigation automatisée** : Passage automatique entre les questions avec les boutons "Next" et "Confirm"
- 👁️ **Affichage des corrections** : Clic automatique sur "View correction" pour révéler les bonnes réponses
- 🔄 **Gestion multi-questions** : Traite automatiquement plusieurs questions par page
- ⏱️ **Délais configurables** : Personnalisez les temps d'attente (Confirm et Next)
- 📊 **Suivi des statistiques** : Compte le nombre de questions traitées
- 🏁 **Détection de fin** : Arrêt automatique sur le bouton "Finish"

## 📦 Installation

### Méthode 1 : Installation en mode développeur

1. Ouvrez Chrome et allez dans `chrome://extensions/`
2. Activez le "Mode développeur" en haut à droite
3. Cliquez sur "Charger l'extension non empaquetée"
4. Sélectionnez le dossier `global-exam-ext`
5. Rechargez la page GlobalExam (F5)

### Méthode 2 : Créer un package

1. Allez dans `chrome://extensions/`
2. Activez le "Mode développeur"
3. Cliquez sur "Empaqueter l'extension"
4. Sélectionnez le dossier de l'extension
5. Installez le fichier `.crx` généré

## 🚀 Utilisation

1. **Ouvrez GlobalExam** : Allez sur https://exam.global-exam.com
2. **Démarrez un exercice** : Commencez n'importe quel exercice TOEIC
3. **Ouvrez l'extension** : Cliquez sur l'icône de l'extension dans la barre d'outils
4. **Configurez les options** :
   - ✅ Auto-correction automatique
   - ✅ Passage automatique (Next/Confirm)
   - ✅ Cliquer sur "View correction"
   - ⏱️ Délai validation (par défaut 1s)
   - ⏱️ Délai question suivante (par défaut 2s)
5. **Lancez l'automatisation** : Cliquez sur "▶️ Démarrer l'automatisation"

### Contrôles disponibles

- **▶️ Démarrer l'automatisation** : Lance le mode automatique
- **⏹️ Arrêter** : Stoppe l'automatisation
- **➡️ Question suivante** : Traite manuellement toutes les questions de la page

## 📁 Structure du projet

```
global-exam-ext/
├── manifest.json                    # Configuration de l'extension Chrome
├── README.md                        # Documentation
├── .gitignore                       # Fichiers à ignorer
└── src/
    ├── content/                     # Scripts de contenu
    │   ├── content.js              # Point d'entrée principal
    │   ├── styles.css              # Styles injectés
    │   └── modules/                # Modules organisés
    │       ├── config.js           # Configuration et constantes
    │       ├── utils.js            # Fonctions utilitaires
    │       ├── domHandler.js       # Gestion du DOM
    │       └── automation.js       # Logique d'automatisation
    └── popup/                       # Interface utilisateur
        ├── popup.html              # Structure HTML
        ├── popup.css               # Styles du popup
        └── popup.js                # Logique du popup
```

## 🏗️ Architecture

L'extension est organisée en modules distincts pour faciliter la maintenance et l'évolution :

### Modules Content Script

- **config.js** : Configuration centrale (constantes, sélecteurs CSS, textes)
- **utils.js** : Fonctions utilitaires réutilisables (wait, sendStatusUpdate, etc.)
- **domHandler.js** : Interactions avec le DOM de GlobalExam (clics, sélections, détection)
- **automation.js** : Logique d'automatisation (cycles, démarrage/arrêt)
- **content.js** : Point d'entrée et gestionnaire de messages

### Interface Popup

- **popup.html** : Interface utilisateur propre et responsive
- **popup.css** : Styles modernes extraits du HTML
- **popup.js** : Logique de contrôle avec fonctions bien organisées

## ⚙️ Configuration

### Délais personnalisables

Les délais peuvent être ajustés depuis l'interface (0 à 10 secondes) :

- **Délai validation** : Temps d'attente après "Confirm" ou "Finish"
- **Délai question suivante** : Temps d'attente après "Next"

### Constantes modifiables

Dans `src/content/modules/config.js` :

```javascript
export const DELAYS = {
  VIEW_CORRECTION: 1000,           // Délai après "View correction"
  SELECT_ANSWER: 400,              // Délai entre chaque sélection
  AFTER_SELECT_ALL: 1000,          // Délai après sélection de toutes les réponses
  BETWEEN_VIEW_CORRECTIONS: 500,   // Délai entre chaque "View correction"
  RETRY_ON_ERROR: 3000,            // Délai avant retry en cas d'erreur
  CYCLE_RETRY: 2000,               // Délai avant le prochain cycle
  NO_ACTION_WAIT: 3000             // Délai quand aucune action n'est disponible
};
```

## 🔧 Développement

### Technologies utilisées

- **JavaScript ES6 Modules** : Code modulaire et moderne
- **Chrome Extension Manifest V3** : Dernière version du standard
- **CSS3** : Styles modernes sans frameworks

### Ajout de nouvelles fonctionnalités

1. Créer un nouveau module dans `src/content/modules/` si nécessaire
2. Exporter les fonctions avec `export`
3. Importer dans `content.js` ou d'autres modules
4. Mettre à jour `config.js` pour les nouvelles constantes

## ⚠️ Avertissement

Cette extension est fournie à des fins éducatives uniquement. L'utilisation d'outils d'automatisation peut violer les conditions d'utilisation de GlobalExam. Utilisez-la à vos risques et périls.

## 📝 Notes techniques

- Utilise ES6 Modules (`type: "module"` dans le manifest)
- Architecture modulaire pour faciliter l'évolution
- Gestion propre des erreurs et de la communication
- Code commenté en JSDoc pour meilleure maintenabilité
- Séparation des responsabilités (DOM, logique, UI)

## 🐛 Dépannage

**L'extension ne se charge pas ?**
- Vérifiez que tous les fichiers sont dans les bons dossiers
- Rechargez l'extension dans `chrome://extensions/`
- Vérifiez la console pour les erreurs de module

**"Rechargez la page GlobalExam" ?**
- Rafraîchissez la page après avoir installé/rechargé l'extension
- Le content script doit être réinjecté

**Les délais ne fonctionnent pas ?**
- Vérifiez que vous avez sauvegardé (changement auto)
- Rechargez l'extension et la page

## 📄 Licence

MIT License - Utilisation libre
