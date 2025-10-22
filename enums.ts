/**
 * Énumérations pour l'extension SmartWaterGuard
 * Définit les menus déroulants des blocs
 */

/**
 * Niveaux de sensibilité du système de détection
 */
enum Sensibilite {
    //% block="faible"
    Faible = 1,
    //% block="normale"
    Normale = 2,
    //% block="élevée"
    Elevee = 3
}

/**
 * États possibles du système
 */
enum EtatSysteme {
    //% block="inactif"
    Inactif = 0,
    //% block="apprentissage"
    Apprentissage = 1,
    //% block="surveillance"
    Surveillance = 2,
    //% block="alerte"
    Alerte = 3
}

/**
 * Types d'alertes disponibles
 */
enum TypeAlerte {
    //% block="complète"
    Complete = 0,
    //% block="visuelle uniquement"
    Visuelle = 1,
    //% block="sonore uniquement"
    Sonore = 2,
    //% block="radio uniquement"
    Radio = 3
}

/**
 * Icônes d'état pour l'affichage
 */
enum IconeEtat {
    //% block="cœur"
    Coeur = 0,
    //% block="OK"
    OK = 1,
    //% block="alerte"
    Alerte = 2,
    //% block="apprentissage"
    Apprentissage = 3,
    //% block="endormi"
    Endormi = 4
}
