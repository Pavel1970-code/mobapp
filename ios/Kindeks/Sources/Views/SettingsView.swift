import SwiftUI

struct SettingsView: View {
    @EnvironmentObject private var appVM: AppViewModel
    @StateObject private var vm = SettingsViewModel()

    var body: some View {
        NavigationStack {
            Form {
                Section("Preferences") {
                    Toggle("Silence mode", isOn: $vm.silenceMode)

                    Button("Save") {
                        Task {
                            guard let uid = appVM.user?.uid else { return }
                            await vm.save(uid: uid)
                        }
                    }
                }

                Section("Widget selection") {
                    Text("Placeholder for future iOS widgets")
                        .foregroundStyle(.secondary)
                }

                if let error = vm.error {
                    Section { Text(error).foregroundStyle(.red) }
                }
            }
            .navigationTitle("Settings")
            .task {
                if let uid = appVM.user?.uid {
                    await vm.load(uid: uid)
                }
            }
        }
    }
}
