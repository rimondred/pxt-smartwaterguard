# SmartWaterGuard - Extension MakeCode pour micro:bit

## 💧 Vue d'ensemble

SmartWaterGuard est une extension MakeCode pour micro:bit qui permet la détection intelligente de gaspillage d'eau grâce à l'intelligence artificielle embarquée. Cette extension éducative combine programmation par blocs, IoT et apprentissage automatique.

## 🎯 Fonctionnalités principales

### 🧠 Intelligence Artificielle
- **Apprentissage automatique** - Le système apprend les patterns de consommation normale
- **Détection de fuites** - Identification automatique des anomalies de débit
- **Auto-ajustement** - Adaptation continue des seuils de détection

### 🔧 25 Blocs de programmation
- **Configuration** - Initialisation et paramétrage du système
- **Apprentissage** - Phase d'entraînement avec collecte de données
- **Surveillance** - Monitoring en temps réel du débit d'eau
- **Alertes** - Notifications visuelles, sonores et radio
- **Affichage** - Visualisation des données et statistiques

### 📡 Communication IoT
- **Radio** - Communication sans fil entre micro:bits
- **Série** - Logs détaillés via console série
- **Capteurs** - Lecture de capteurs de débit analogiques

## 🚀 Installation

### Méthode 1: Via MakeCode (Recommandé)
1. Ouvrir [MakeCode pour micro:bit](https://makecode.microbit.org)
2. Cliquer sur "Extensions"
3. Rechercher "SmartWaterGuard" ou utiliser l'URL:
   ```
   https://makecode.microbit.org/#pub:github:rimondred/pxt-smartwaterguard
   ```

### Méthode 2: Via GitHub
1. Aller sur [GitHub Repository](https://github.com/rimondred/pxt-smartwaterguard)
2. Cliquer sur "Clone or download"
3. Importer dans MakeCode

## 📚 Guide d'utilisation

### 1. Configuration initiale
```blocks
// Initialiser le système
SmartWaterGuard.initialiser()

// Configurer le capteur sur la broche P0
SmartWaterGuard.configurerCapteur(AnalogPin.P0)

// Régler la sensibilité
SmartWaterGuard.reglerSensibilite(Sensibilite.Normale)
```

### 2. Phase d'apprentissage
```blocks
// Démarrer l'apprentissage (10 secondes)
SmartWaterGuard.demarrerApprentissage(10)

// Vérifier si l'apprentissage est terminé
if (SmartWaterGuard.apprentissageTermine()) {
    // Continuer avec la surveillance
}
```

### 3. Surveillance en continu
```blocks
// Surveiller le débit
SmartWaterGuard.surveillerEnContinu()

// Vérifier les fuites
if (SmartWaterGuard.fuiteDetectee()) {
    SmartWaterGuard.declencherAlerte(TypeAlerte.Complete)
}
```

## 🔌 Connexions matérielles

### Capteur de débit d'eau
- **Broche analogique** - Connecter à P0, P1, P2, P3, P4, ou P10
- **Alimentation** - 3.3V ou 5V selon le capteur
- **Masse** - GND

### Exemple de montage
```
micro:bit     Capteur de débit
--------      ----------------
3V/5V    -->  VCC
GND      -->  GND
P0       -->  Signal
```

## 📊 Blocs disponibles

### Configuration (4 blocs)
- `initialiser SmartWaterGuard`
- `configurer capteur sur broche`
- `régler sensibilité`
- `activer communication radio groupe`

### Apprentissage (5 blocs)
- `démarrer apprentissage pendant X secondes`
- `apprentissage terminé ?`
- `obtenir moyenne du débit`
- `obtenir seuil d'alerte`
- `obtenir écart-type`

### Surveillance (5 blocs)
- `surveiller en continu`
- `lire débit actuel`
- `fuite détectée ?`
- `débit dépasse de X %`
- `nombre d'échantillons`

### Alertes (5 blocs)
- `déclencher alerte`
- `afficher alerte visuelle`
- `jouer alerte sonore`
- `envoyer message radio`
- `enregistrer événement`

### Affichage (6 blocs)
- `afficher état du système`
- `afficher débit sur écran`
- `afficher graphique historique`
- `afficher OK`
- `afficher statistiques`
- `réinitialiser le système`

## 🎓 Projets éducatifs

### Projet 1: Détecteur de fuite basique
```blocks
// Au démarrage
SmartWaterGuard.initialiser()
SmartWaterGuard.demarrerApprentissage(15)

// En boucle
SmartWaterGuard.surveillerEnContinu()
if (SmartWaterGuard.fuiteDetectee()) {
    basic.showIcon(IconNames.No)
    music.playTone(262, 200)
}
```

### Projet 2: Station météo de l'eau
```blocks
// Affichage des données
basic.forever(() => {
    SmartWaterGuard.afficherDebit()
    basic.pause(1000)
    SmartWaterGuard.afficherGraphique()
    basic.pause(2000)
})
```

### Projet 3: Réseau de surveillance
```blocks
// Communication entre micro:bits
SmartWaterGuard.activerRadio(42)
if (SmartWaterGuard.fuiteDetectee()) {
    SmartWaterGuard.envoyerMessageRadio("FUITE DETECTEE!")
}
```

## 🔧 Paramètres avancés

### Sensibilité
- **Faible** (3.0) - Détection moins sensible, moins de faux positifs
- **Normale** (2.5) - Équilibre optimal (recommandé)
- **Élevée** (2.0) - Détection très sensible, plus de détections

### Apprentissage
- **Durée** - 5 à 30 secondes (recommandé: 10-15s)
- **Échantillons** - Maximum 50 (automatique)
- **Intervalle** - 200ms entre les lectures

### Surveillance
- **Historique** - 25 dernières valeurs
- **Auto-ajustement** - Adaptation continue des seuils
- **Détection** - Basée sur l'écart-type et la moyenne

## 🐛 Dépannage

### Problèmes courants

#### Le capteur ne répond pas
- Vérifier les connexions (VCC, GND, Signal)
- Tester avec `lire débit actuel`
- Vérifier l'alimentation du capteur

#### L'apprentissage ne fonctionne pas
- S'assurer que l'eau coule pendant l'apprentissage
- Vérifier que le capteur est bien connecté
- Augmenter la durée d'apprentissage

#### Les alertes ne se déclenchent pas
- Vérifier que l'apprentissage est terminé
- Ajuster la sensibilité
- Vérifier les seuils avec `obtenir seuil d'alerte`

### Logs de débogage
```blocks
// Activer les logs série
SmartWaterGuard.enregistrerEvenement("Test du système")
SmartWaterGuard.afficherStatistiques()
```

## 📈 Statistiques et métriques

### Données collectées
- **Moyenne du débit** - Valeur de référence
- **Écart-type** - Variabilité des mesures
- **Seuil d'alerte** - Limite de détection
- **Nombre d'échantillons** - Données d'apprentissage
- **Débit actuel** - Valeur en temps réel

### Visualisation
- **Graphique historique** - 5 dernières valeurs
- **État du système** - Icônes d'état
- **Statistiques complètes** - Console série

## 🤝 Contribution

### Signaler un bug
1. Aller sur [GitHub Issues](https://github.com/rimondred/pxt-smartwaterguard/issues)
2. Créer une nouvelle issue
3. Décrire le problème et les étapes de reproduction

### Proposer une amélioration
1. Fork le repository
2. Créer une branche pour votre fonctionnalité
3. Soumettre une Pull Request

### Traductions
Les traductions sont les bienvenues ! Ajoutez vos fichiers dans `_locales/`

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- **Microsoft MakeCode** - Plateforme de développement
- **micro:bit Foundation** - Matériel éducatif
- **MSM-MEDIAS** - Partenaire éducatif
- **Communauté MakeCode** - Retours et contributions

## 📞 Support

- **GitHub Issues** - [Signaler un problème](https://github.com/rimondred/pxt-smartwaterguard/issues)
- **Email** - contact@msm-medias.com
- **Documentation** - [Guide complet](https://github.com/rimondred/pxt-smartwaterguard/wiki)

---

**💧 SmartWaterGuard** - Protégez l'eau, programmez l'avenir !

*Développé avec ❤️ pour l'éducation et la protection de l'environnement*
