import SwiftUI

struct LoginView: View {
    @EnvironmentObject private var appVM: AppViewModel
    @State private var email = ""
    @State private var status = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Sign in") {
                    TextField("email@example.com", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled(true)

                    Button("Send magic link") {
                        Task {
                            await appVM.sendMagicLink(email: email)
                            if appVM.authError == nil {
                                status = "Magic link sent. Open it on this iPhone."
                            }
                        }
                    }
                    .disabled(email.isEmpty)

                    if !status.isEmpty {
                        Text(status)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("Kindeks Login")
        }
    }
}
