import Foundation

@MainActor
final class SettingsViewModel: ObservableObject {
    @Published var silenceMode = false
    @Published var isLoading = false
    @Published var error: String?

    func load(uid: String) async {
        isLoading = true
        defer { isLoading = false }
        do {
            silenceMode = try await FirestoreService.shared.fetchSilenceMode(uid: uid)
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }

    func save(uid: String) async {
        do {
            try await FirestoreService.shared.updateSilenceMode(uid: uid, enabled: silenceMode)
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }
}
