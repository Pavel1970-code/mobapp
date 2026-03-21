import Foundation

@MainActor
final class HomeViewModel: ObservableObject {
    @Published var userState = UserState()
    @Published var isLoading = false
    @Published var error: String?

    func load(uid: String) async {
        isLoading = true
        defer { isLoading = false }
        do {
            userState = try await FirestoreService.shared.fetchUserState(uid: uid)
            error = nil
        } catch {
            error = error.localizedDescription
        }
    }

    func clear(uid: String) async {
        do {
            try await FirestoreService.shared.clearHasNewThanks(uid: uid)
            await load(uid: uid)
        } catch {
            self.error = error.localizedDescription
        }
    }
}
