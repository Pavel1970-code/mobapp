import Foundation
import FirebaseAuth

@MainActor
final class AppViewModel: ObservableObject {
    @Published var user: User?
    @Published var isLoading = true
    @Published var authError: String?

    private var handle: AuthStateDidChangeListenerHandle?

    init() {
        observeAuth()
    }

    deinit {
        if let handle {
            Auth.auth().removeStateDidChangeListener(handle)
        }
    }

    func observeAuth() {
        handle = Auth.auth().addStateDidChangeListener { [weak self] _, user in
            self?.user = user
            self?.isLoading = false
        }
    }

    func sendMagicLink(email: String) async {
        do {
            try await AuthService.shared.sendMagicLink(email: email)
            authError = nil
        } catch {
            authError = error.localizedDescription
        }
    }

    func handleIncomingURL(_ url: URL) async {
        do {
            let handled = try await AuthService.shared.completeSignIn(with: url)
            if !handled {
                authError = "Invalid sign-in link"
            }
        } catch {
            authError = error.localizedDescription
        }
    }

    func signOut() {
        do {
            try AuthService.shared.signOut()
        } catch {
            authError = error.localizedDescription
        }
    }
}
