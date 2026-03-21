import Foundation

@MainActor
final class ReceiveViewModel: ObservableObject {
    @Published var durationMinutes = 15
    @Published var code = ""
    @Published var session = ReceiverSession()
    @Published var isBusy = false
    @Published var error: String?

    func load(uid: String) async {
        do {
            session = try await FirestoreService.shared.fetchReceiverSession(uid: uid)
        } catch {
            self.error = error.localizedDescription
        }
    }

    func start(uid: String) async {
        isBusy = true
        defer { isBusy = false }
        do {
            let response = try await FunctionsService.shared.startReceiverSession(durationMinutes: durationMinutes)
            code = response.code
            try await Task.sleep(nanoseconds: 200_000_000)
            await load(uid: uid)
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }

    func stop(uid: String) async {
        isBusy = true
        defer { isBusy = false }
        do {
            try await FunctionsService.shared.stopReceiverSession()
            code = ""
            await load(uid: uid)
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }
}
