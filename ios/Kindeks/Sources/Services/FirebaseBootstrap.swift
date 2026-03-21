import Foundation
import FirebaseCore
import FirebaseFunctions
import FirebaseAuth
import FirebaseFirestore

enum FirebaseBootstrap {
    static func configure() {
        guard FirebaseApp.app() == nil else { return }
        FirebaseApp.configure()

        #if DEBUG
        if ProcessInfo.processInfo.environment["K_USE_EMULATORS"] == "1" {
            Auth.auth().useEmulator(withHost: "127.0.0.1", port: 9099)
            let db = Firestore.firestore()
            let settings = db.settings
            settings.host = "127.0.0.1:8080"
            settings.isSSLEnabled = false
            settings.isPersistenceEnabled = false
            db.settings = settings
            Functions.functions().useEmulator(withHost: "127.0.0.1", port: 5001)
        }
        #endif
    }
}
