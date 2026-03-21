import SwiftUI

struct SendView: View {
    @StateObject private var vm = SendViewModel()

    var body: some View {
        NavigationStack {
            Form {
                Section("Send thanks") {
                    TextField("Short code", text: $vm.code)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled(true)

                    Button("Send thanks") {
                        Task { await vm.sendThanks() }
                    }
                    .disabled(vm.isBusy)
                }

                if let status = vm.status {
                    Section { Text(status).foregroundStyle(.green) }
                }

                if let error = vm.error {
                    Section { Text(error).foregroundStyle(.red) }
                }
            }
            .navigationTitle("Send")
        }
    }
}
