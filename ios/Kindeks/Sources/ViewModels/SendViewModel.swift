import Foundation

@MainActor
final class SendViewModel: ObservableObject {
    @Published var code = ""
    @Published var isBusy = false
    @Published var status: String?
    @Published var error: String?

    func sendThanks() async {
        let normalized = code.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        guard !normalized.isEmpty else {
            error = "Enter code"
            return
        }

        isBusy = true
        defer { isBusy = false }

        do {
            try await FunctionsService.shared.sendThanks(code: normalized)
            status = "Thanks sent"
            error = nil
            code = ""
        } catch {
            self.error = error.localizedDescription
        }
    }
}
