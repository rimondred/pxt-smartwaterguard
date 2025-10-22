/**
 * Extension SmartWaterGuard - Détection intelligente de gaspillage d'eau
 * Blocs visuels pour micro:bit v2
 * @author SmartWaterGuard Team
 * @version 1.0.0
 */

//% color=#0080FF icon="\uf043" weight=100 block="SmartWaterGuard"
//% groups=['Configuration', 'Apprentissage', 'Surveillance', 'Alertes', 'Affichage']
namespace SmartWaterGuard {
    
    // ========== VARIABLES GLOBALES INTERNES ==========
    let capteurBroche = AnalogPin.P0
    let sensibiliteNiveau = 2.5
    let etatActuel = EtatSysteme.Inactif
    let groupeRadio = 42
    
    // Variables d'apprentissage
    let echantillons: number[] = []
    let moyenneDebit = 0
    let ecartType = 0
    let seuilAlerte = 0
    let maxEchantillons = 50
    let intervalLecture = 200
    
    // Variables de surveillance
    let estEnApprentissage = false
    let estEnSurveillance = false
    let historiqueDebits: number[] = []
    let maxHistorique = 25
    
    // ========== CONFIGURATION ==========
    
    /**
     * Initialise le système SmartWaterGuard
     */
    //% blockId=smartwater_init
    //% block="⚙️ initialiser SmartWaterGuard"
    //% weight=100
    //% group="Configuration"
    export function initialiser(): void {
        radio.setGroup(groupeRadio)
        etatActuel = EtatSysteme.Inactif
        echantillons = []
        historiqueDebits = []
        moyenneDebit = 0
        ecartType = 0
        seuilAlerte = 0
        estEnApprentissage = false
        estEnSurveillance = false
        
        basic.showIcon(IconNames.Heart)
        basic.pause(500)
        basic.clearScreen()
        
        serial.writeLine("💧 SmartWaterGuard v1.0 - Initialisé")
    }
    
    /**
     * Configure la broche du capteur d'eau
     * @param broche broche analogique pour le capteur
     */
    //% blockId=smartwater_config_pin
    //% block="📍 configurer capteur sur broche %broche"
    //% broche.defl=AnalogPin.P0
    //% weight=95
    //% group="Configuration"
    export function configurerCapteur(broche: AnalogPin): void {
        capteurBroche = broche
        serial.writeLine("📍 Capteur configuré sur " + broche)
    }
    
    /**
     * Règle la sensibilité de détection
     * @param niveau niveau de sensibilité
     */
    //% blockId=smartwater_sensibilite
    //% block="🎚️ régler sensibilité %niveau"
    //% niveau.defl=Sensibilite.Normale
    //% weight=90
    //% group="Configuration"
    export function reglerSensibilite(niveau: Sensibilite): void {
        if (niveau == Sensibilite.Faible) {
            sensibiliteNiveau = 3.0
        } else if (niveau == Sensibilite.Normale) {
            sensibiliteNiveau = 2.5
        } else {
            sensibiliteNiveau = 2.0
        }
        serial.writeLine("🎚️ Sensibilité réglée: " + sensibiliteNiveau)
    }
    
    /**
     * Active la communication radio
     * @param groupe numéro du groupe radio (0-255)
     */
    //% blockId=smartwater_radio_group
    //% block="📻 activer communication radio groupe %groupe"
    //% groupe.min=0 groupe.max=255 groupe.defl=42
    //% weight=85
    //% group="Configuration"
    export function activerRadio(groupe: number): void {
        groupeRadio = groupe
        radio.setGroup(groupe)
        serial.writeLine("📻 Radio activée sur groupe " + groupe)
    }
    
    // ========== APPRENTISSAGE ==========
    
    /**
     * Démarre la phase d'apprentissage
     * @param duree durée en secondes
     */
    //% blockId=smartwater_apprendre
    //% block="🎓 démarrer apprentissage pendant %duree secondes"
    //% duree.min=5 duree.max=30 duree.defl=10
    //% weight=80
    //% group="Apprentissage"
    export function demarrerApprentissage(duree: number): void {
        estEnApprentissage = true
        estEnSurveillance = false
        etatActuel = EtatSysteme.Apprentissage
        echantillons = []
        
        basic.showString("L")
        serial.writeLine("🎓 Début apprentissage - " + duree + "s")
        
        let tempsDebut = input.runningTime()
        let dureeMs = duree * 1000
        let compteur = 0
        
        // Collecte des échantillons
        while (input.runningTime() - tempsDebut < dureeMs && compteur < maxEchantillons) {
            let lecture = pins.analogReadPin(capteurBroche)
            echantillons.push(lecture)
            compteur++
            
            // Animation visuelle
            led.plot(compteur % 5, Math.floor(compteur / 10))
            
            basic.pause(intervalLecture)
        }
        
        // Calcul des statistiques
        calculerStatistiques()
        
        estEnApprentissage = false
        estEnSurveillance = true
        etatActuel = EtatSysteme.Surveillance
        
        basic.showIcon(IconNames.Yes)
        serial.writeLine("✅ Apprentissage terminé")
        serial.writeLine("📊 Moyenne: " + Math.round(moyenneDebit))
        serial.writeLine("📊 Seuil: " + Math.round(seuilAlerte))
        basic.pause(1000)
        basic.clearScreen()
    }
    
    /**
     * Vérifie si l'apprentissage est terminé
     */
    //% blockId=smartwater_apprentissage_termine
    //% block="📊 apprentissage terminé ?"
    //% weight=75
    //% group="Apprentissage"
    export function apprentissageTermine(): boolean {
        return etatActuel == EtatSysteme.Surveillance
    }
    
    /**
     * Obtient la moyenne du débit calculée
     */
    //% blockId=smartwater_get_moyenne
    //% block="📈 obtenir moyenne du débit"
    //% weight=70
    //% group="Apprentissage"
    export function obtenirMoyenne(): number {
        return Math.round(moyenneDebit)
    }
    
    /**
     * Obtient le seuil d'alerte calculé
     */
    //% blockId=smartwater_get_seuil
    //% block="📉 obtenir seuil d'alerte"
    //% weight=65
    //% group="Apprentissage"
    export function obtenirSeuil(): number {
        return Math.round(seuilAlerte)
    }
    
    /**
     * Obtient l'écart-type calculé
     */
    //% blockId=smartwater_get_ecart
    //% block="📊 obtenir écart-type"
    //% weight=60
    //% group="Apprentissage"
    //% advanced=true
    export function obtenirEcartType(): number {
        return Math.round(ecartType)
    }
    
    // ========== SURVEILLANCE ==========
    
    /**
     * Surveille en continu le débit d'eau
     */
    //% blockId=smartwater_surveiller
    //% block="👁️ surveiller en continu"
    //% weight=55
    //% group="Surveillance"
    export function surveillerEnContinu(): void {
        if (!estEnSurveillance) return
        
        let valeur = lireDebit()
        
        // Ajout à l'historique
        historiqueDebits.push(valeur)
        if (historiqueDebits.length > maxHistorique) {
            historiqueDebits.shift()
        }
        
        // Détection de fuite
        if (valeur > seuilAlerte) {
            etatActuel = EtatSysteme.Alerte
        } else {
            // Auto-ajustement progressif
            if (valeur < seuilAlerte * 0.9) {
                moyenneDebit = moyenneDebit * 0.95 + valeur * 0.05
                seuilAlerte = moyenneDebit + (sensibiliteNiveau * ecartType)
            }
        }
    }
    
    /**
     * Lit la valeur actuelle du capteur de débit
     */
    //% blockId=smartwater_lire_debit
    //% block="💧 lire débit actuel"
    //% weight=50
    //% group="Surveillance"
    export function lireDebit(): number {
        return pins.analogReadPin(capteurBroche)
    }
    
    /**
     * Vérifie si une fuite est détectée
     */
    //% blockId=smartwater_fuite_detectee
    //% block="⚠️ fuite détectée ?"
    //% weight=45
    //% group="Surveillance"
    export function fuiteDetectee(): boolean {
        if (!estEnSurveillance) return false
        
        let valeurActuelle = lireDebit()
        return valeurActuelle > seuilAlerte
    }
    
    /**
     * Vérifie si le débit dépasse un pourcentage de la normale
     * @param pourcentage pourcentage de dépassement
     */
    //% blockId=smartwater_debit_depasse
    //% block="📏 débit dépasse de %pourcentage %%"
    //% pourcentage.min=0 pourcentage.max=200 pourcentage.defl=50
    //% weight=40
    //% group="Surveillance"
    export function debitDepasse(pourcentage: number): boolean {
        if (!estEnSurveillance) return false
        
        let valeur = lireDebit()
        let seuilPersonnalise = moyenneDebit * (1 + pourcentage / 100)
        return valeur > seuilPersonnalise
    }
    
    /**
     * Obtient le nombre d'échantillons collectés
     */
    //% blockId=smartwater_nb_echantillons
    //% block="🔢 nombre d'échantillons"
    //% weight=35
    //% group="Surveillance"
    //% advanced=true
    export function nombreEchantillons(): number {
        return echantillons.length
    }
    
    // ========== ALERTES ==========
    
    /**
     * Déclenche une alerte selon le type choisi
     * @param type type d'alerte à déclencher
     */
    //% blockId=smartwater_alerte
    //% block="🚨 déclencher alerte %type"
    //% type.defl=TypeAlerte.Complete
    //% weight=30
    //% group="Alertes"
    export function declencherAlerte(type: TypeAlerte = TypeAlerte.Complete): void {
        etatActuel = EtatSysteme.Alerte
        
        if (type == TypeAlerte.Complete || type == TypeAlerte.Visuelle) {
            afficherAlerteVisuelle()
        }
        if (type == TypeAlerte.Complete || type == TypeAlerte.Sonore) {
            jouerAlerteSonore()
        }
        if (type == TypeAlerte.Complete || type == TypeAlerte.Radio) {
            let message = "FUITE! " + obtenirHorodatage()
            envoyerMessageRadio(message)
        }
        
        serial.writeLine("🚨 ALERTE DÉCLENCHÉE!")
        serial.writeLine("Valeur: " + lireDebit() + " / Seuil: " + Math.round(seuilAlerte))
    }
    
    /**
     * Affiche une alerte visuelle sur l'écran LED
     */
    //% blockId=smartwater_alerte_visuelle
    //% block="💡 afficher alerte visuelle"
    //% weight=25
    //% group="Alertes"
    export function afficherAlerteVisuelle(): void {
        basic.showIcon(IconNames.Skull)
        basic.pause(1000)
        basic.clearScreen()
    }
    
    /**
     * Joue une alerte sonore
     */
    //% blockId=smartwater_alerte_sonore
    //% block="🔊 jouer alerte sonore"
    //% weight=20
    //% group="Alertes"
    export function jouerAlerteSonore(): void {
        music.playTone(262, 200)
        basic.pause(100)
        music.playTone(262, 200)
        basic.pause(100)
        music.playTone(262, 200)
    }
    
    /**
     * Envoie un message via radio
     * @param message texte à envoyer
     */
    //% blockId=smartwater_envoyer_radio
    //% block="📡 envoyer message radio %message"
    //% weight=15
    //% group="Alertes"
    export function envoyerMessageRadio(message: string): void {
        radio.sendString(message)
        serial.writeLine("📡 Message envoyé: " + message)
    }
    
    /**
     * Enregistre un événement dans la console série
     * @param message message à enregistrer
     */
    //% blockId=smartwater_log
    //% block="📝 enregistrer événement %message"
    //% weight=10
    //% group="Alertes"
    export function enregistrerEvenement(message: string): void {
        let horodatage = obtenirHorodatage()
        serial.writeLine("[" + horodatage + "] " + message)
    }
    
    // ========== AFFICHAGE ==========
    
    /**
     * Affiche l'état actuel du système
     */
    //% blockId=smartwater_afficher_etat
    //% block="📺 afficher état du système"
    //% weight=5
    //% group="Affichage"
    export function afficherEtat(): void {
        if (etatActuel == EtatSysteme.Inactif) {
            basic.showIcon(IconNames.Asleep)
        } else if (etatActuel == EtatSysteme.Apprentissage) {
            basic.showString("L")
        } else if (etatActuel == EtatSysteme.Surveillance) {
            basic.showIcon(IconNames.Yes)
        } else if (etatActuel == EtatSysteme.Alerte) {
            basic.showIcon(IconNames.No)
        }
        basic.pause(1000)
        basic.clearScreen()
    }
    
    /**
     * Affiche la valeur actuelle du débit
     */
    //% blockId=smartwater_afficher_debit
    //% block="🔢 afficher débit sur écran"
    //% weight=0
    //% group="Affichage"
    export function afficherDebit(): void {
        basic.showNumber(lireDebit())
    }
    
    /**
     * Affiche un mini graphique de l'historique
     */
    //% blockId=smartwater_afficher_graphique
    //% block="📊 afficher graphique historique"
    //% weight=-5
    //% group="Affichage"
    //% advanced=true
    export function afficherGraphique(): void {
        basic.clearScreen()
        if (historiqueDebits.length < 5) return
        
        // Trouve min et max pour normaliser
        let min = Math.min(...historiqueDebits)
        let max = Math.max(...historiqueDebits)
        let plage = max - min
        if (plage == 0) plage = 1
        
        // Affiche les 5 dernières valeurs
        for (let i = 0; i < 5 && i < historiqueDebits.length; i++) {
            let index = historiqueDebits.length - 5 + i
            if (index < 0) continue
            
            let valeur = historiqueDebits[index]
            let hauteurNormalisee = Math.floor(((valeur - min) / plage) * 4)
            
            // Dessine une colonne
            for (let y = 4; y >= 4 - hauteurNormalisee; y--) {
                led.plot(i, y)
            }
        }
        
        basic.pause(2000)
        basic.clearScreen()
    }
    
    /**
     * Affiche une icône "OK"
     */
    //% blockId=smartwater_afficher_ok
    //% block="✅ afficher OK"
    //% weight=-10
    //% group="Affichage"
    export function afficherOK(): void {
        basic.showIcon(IconNames.Yes)
        basic.pause(500)
        basic.clearScreen()
    }
    
    /**
     * Affiche les statistiques complètes
     */
    //% blockId=smartwater_afficher_stats
    //% block="📊 afficher statistiques"
    //% weight=-15
    //% group="Affichage"
    //% advanced=true
    export function afficherStatistiques(): void {
        serial.writeLine("=== STATISTIQUES ===")
        serial.writeLine("État: " + etatActuel)
        serial.writeLine("Moyenne: " + Math.round(moyenneDebit))
        serial.writeLine("Écart-type: " + Math.round(ecartType))
        serial.writeLine("Seuil: " + Math.round(seuilAlerte))
        serial.writeLine("Échantillons: " + echantillons.length)
        serial.writeLine("Débit actuel: " + lireDebit())
    }
    
    // ========== FONCTIONS INTERNES ==========
    
    /**
     * Calcule la moyenne et l'écart-type des échantillons
     */
    function calculerStatistiques(): void {
        if (echantillons.length === 0) return
        
        // Calcul de la moyenne
        let somme = 0
        for (let valeur of echantillons) {
            somme += valeur
        }
        moyenneDebit = somme / echantillons.length
        
        // Calcul de l'écart-type
        let sommeVariances = 0
        for (let valeur of echantillons) {
            sommeVariances += Math.pow(valeur - moyenneDebit, 2)
        }
        ecartType = Math.sqrt(sommeVariances / echantillons.length)
        
        // Définition du seuil d'alerte
        seuilAlerte = moyenneDebit + (sensibiliteNiveau * ecartType)
    }
    
    /**
     * Génère un horodatage au format HH:MM
     */
    function obtenirHorodatage(): string {
        let totalSecondes = Math.floor(input.runningTime() / 1000)
        let minutes = Math.floor(totalSecondes / 60) % 60
        let heures = Math.floor(totalSecondes / 3600) % 24
        return ajouterZero(heures) + ":" + ajouterZero(minutes)
    }
    
    /**
     * Ajoute un zéro devant si nombre < 10
     */
    function ajouterZero(num: number): string {
        return num < 10 ? "0" + num : "" + num
    }
    
    /**
     * Réinitialise le système
     */
    //% blockId=smartwater_reset
    //% block="🔄 réinitialiser le système"
    //% weight=-20
    //% group="Configuration"
    //% advanced=true
    export function reinitialiser(): void {
        estEnApprentissage = false
        estEnSurveillance = false
        etatActuel = EtatSysteme.Inactif
        echantillons = []
        historiqueDebits = []
        moyenneDebit = 0
        ecartType = 0
        seuilAlerte = 0
        
        basic.showIcon(IconNames.No)
        basic.pause(500)
        basic.clearScreen()
        
        serial.writeLine("🔄 Système réinitialisé")
    }
}
