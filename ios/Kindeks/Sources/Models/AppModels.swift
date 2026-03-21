import Foundation
import FirebaseFirestore

struct UserState: Decodable {
    var hasNewThanks: Bool
    var lastReceivedAt: Timestamp?

    init(hasNewThanks: Bool = false, lastReceivedAt: Timestamp? = nil) {
        self.hasNewThanks = hasNewThanks
        self.lastReceivedAt = lastReceivedAt
    }
}

struct ReceiverSession: Decodable {
    var active: Bool
    var sessionExpiresAt: Timestamp?
    var codeExpiresAt: Timestamp?

    init(active: Bool = false, sessionExpiresAt: Timestamp? = nil, codeExpiresAt: Timestamp? = nil) {
        self.active = active
        self.sessionExpiresAt = sessionExpiresAt
        self.codeExpiresAt = codeExpiresAt
    }
}

struct ThanksEvent: Identifiable {
    var id: String
    var fromUid: String
    var toUid: String
    var createdAt: Timestamp

    var directionForCurrentUser: String { "" }
}

struct StartReceiverSessionResponse {
    var code: String
    var sessionExpiresAt: Date
    var codeExpiresAt: Date
}
