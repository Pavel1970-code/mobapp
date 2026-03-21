import Foundation
import FirebaseFunctions

final class FunctionsService {
    static let shared = FunctionsService()
    private init() {}

    private let functions = Functions.functions()

    func startReceiverSession(durationMinutes: Int) async throws -> StartReceiverSessionResponse {
        let callable = functions.httpsCallable("startReceiverSession")
        let result = try await callable.call(["durationMinutes": durationMinutes])
        guard let data = result.data as? [String: Any],
              let code = data["code"] as? String,
              let sessionIso = data["sessionExpiresAt"] as? String,
              let codeIso = data["codeExpiresAt"] as? String,
              let sessionDate = ISO8601DateFormatter().date(from: sessionIso),
              let codeDate = ISO8601DateFormatter().date(from: codeIso) else {
            throw NSError(domain: "Kindeks", code: 500, userInfo: [NSLocalizedDescriptionKey: "Unexpected function response"])
        }
        return StartReceiverSessionResponse(code: code, sessionExpiresAt: sessionDate, codeExpiresAt: codeDate)
    }

    func stopReceiverSession() async throws {
        let callable = functions.httpsCallable("stopReceiverSession")
        _ = try await callable.call()
    }

    func sendThanks(code: String) async throws {
        let callable = functions.httpsCallable("sendThanks")
        _ = try await callable.call(["code": code])
    }
}
