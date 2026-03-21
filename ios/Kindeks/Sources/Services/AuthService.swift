import Foundation
import FirebaseAuth

final class AuthService {
    static let shared = AuthService()
    private init() {}

    private let storageKey = "kindeks.emailForSignIn"

    var currentUser: User? { Auth.auth().currentUser }

    func sendMagicLink(email: String) async throws {
        let actionCodeSettings = ActionCodeSettings()
        actionCodeSettings.handleCodeInApp = true
        actionCodeSettings.url = URL(string: "https://kindeks.page.link/login")
        actionCodeSettings.setIOSBundleID(Bundle.main.bundleIdentifier ?? "")

        try await Auth.auth().sendSignInLink(toEmail: email, actionCodeSettings: actionCodeSettings)
        UserDefaults.standard.set(email, forKey: storageKey)
    }

    func completeSignIn(with url: URL) async throws -> Bool {
        let link = url.absoluteString
        guard Auth.auth().isSignIn(withEmailLink: link) else { return false }
        guard let email = UserDefaults.standard.string(forKey: storageKey) else {
            throw NSError(domain: "Kindeks", code: 401, userInfo: [NSLocalizedDescriptionKey: "Missing saved email for sign in"])
        }
        _ = try await Auth.auth().signIn(withEmail: email, link: link)
        return true
    }

    func signOut() throws {
        try Auth.auth().signOut()
    }
}
