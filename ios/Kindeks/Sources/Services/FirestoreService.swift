import Foundation
import FirebaseFirestore

final class FirestoreService {
    static let shared = FirestoreService()
    private init() {}

    private let db = Firestore.firestore()

    func fetchUserState(uid: String) async throws -> UserState {
        let snap = try await db.collection("userState").document(uid).getDocument()
        guard let data = snap.data() else { return UserState() }
        return UserState(
            hasNewThanks: (data["hasNewThanks"] as? Bool) ?? false,
            lastReceivedAt: data["lastReceivedAt"] as? Timestamp
        )
    }

    func clearHasNewThanks(uid: String) async throws {
        try await db.collection("userState").document(uid).setData(["hasNewThanks": false], merge: true)
    }

    func fetchReceiverSession(uid: String) async throws -> ReceiverSession {
        let snap = try await db.collection("receiverSessions").document(uid).getDocument()
        guard let data = snap.data() else { return ReceiverSession() }
        return ReceiverSession(
            active: (data["active"] as? Bool) ?? false,
            sessionExpiresAt: data["sessionExpiresAt"] as? Timestamp,
            codeExpiresAt: data["codeExpiresAt"] as? Timestamp
        )
    }

    func fetchHistory(uid: String) async throws -> [ThanksEvent] {
        async let sentSnap = db.collection("thanksEvents")
            .whereField("fromUid", isEqualTo: uid)
            .order(by: "createdAt", descending: true)
            .limit(to: 25)
            .getDocuments()

        async let receivedSnap = db.collection("thanksEvents")
            .whereField("toUid", isEqualTo: uid)
            .order(by: "createdAt", descending: true)
            .limit(to: 25)
            .getDocuments()

        let (sent, received) = try await (sentSnap, receivedSnap)

        var events: [ThanksEvent] = []
        for doc in sent.documents {
            let data = doc.data()
            guard let fromUid = data["fromUid"] as? String,
                  let toUid = data["toUid"] as? String,
                  let createdAt = data["createdAt"] as? Timestamp else { continue }
            events.append(ThanksEvent(id: doc.documentID, fromUid: fromUid, toUid: toUid, createdAt: createdAt))
        }
        for doc in received.documents {
            let data = doc.data()
            guard let fromUid = data["fromUid"] as? String,
                  let toUid = data["toUid"] as? String,
                  let createdAt = data["createdAt"] as? Timestamp else { continue }
            events.append(ThanksEvent(id: doc.documentID, fromUid: fromUid, toUid: toUid, createdAt: createdAt))
        }

        return Array(events.sorted(by: { $0.createdAt.dateValue() > $1.createdAt.dateValue() }).prefix(50))
    }

    func updateSilenceMode(uid: String, enabled: Bool) async throws {
        try await db.collection("users").document(uid).setData([
            "settings": ["silenceMode": enabled]
        ], merge: true)
    }

    func fetchSilenceMode(uid: String) async throws -> Bool {
        let snap = try await db.collection("users").document(uid).getDocument()
        guard let settings = snap.data()?["settings"] as? [String: Any] else { return false }
        return (settings["silenceMode"] as? Bool) ?? false
    }
}
