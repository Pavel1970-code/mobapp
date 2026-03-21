import Foundation

@MainActor
final class HistoryViewModel: ObservableObject {
    @Published var events: [ThanksEvent] = []
    @Published var isLoading = false
    @Published var error: String?

    func load(uid: String) async {
        isLoading = true
        defer { isLoading = false }
        do {
            events = try await FirestoreService.shared.fetchHistory(uid: uid)
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }
}
