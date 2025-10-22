/**
 * Tests unitaires pour l'extension SmartWaterGuard
 * @author SmartWaterGuard Team
 * @version 1.0.0
 */

// Tests de base
basic.forever(() => {
    // Test 1: Initialisation
    SmartWaterGuard.initialiser()
    basic.pause(1000)
    
    // Test 2: Configuration du capteur
    SmartWaterGuard.configurerCapteur(AnalogPin.P0)
    basic.pause(500)
    
    // Test 3: Lecture du débit
    let debit = SmartWaterGuard.lireDebit()
    serial.writeLine("Débit: " + debit)
    
    // Test 4: Affichage de l'état
    SmartWaterGuard.afficherEtat()
    basic.pause(1000)
    
    // Test 5: Statistiques
    SmartWaterGuard.afficherStatistiques()
    basic.pause(2000)
})
