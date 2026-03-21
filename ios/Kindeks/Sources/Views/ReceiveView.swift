import SwiftUI
import UIKit

struct ReceiveView: View {
    @EnvironmentObject private var appVM: AppViewModel
    @StateObject private var vm = ReceiveViewModel()

    var body: some View {
        NavigationStack {
            Form {
                Section("Session") {
                    Picker("Duration", selection: $vm.durationMinutes) {
                        Text("15 min").tag(15)
                        Text("30 min").tag(30)
                        Text("60 min").tag(60)
                    }

                    if vm.session.active {
                        Button("Stop accepting thanks") {
                            Task {
                                guard let uid = appVM.user?.uid else { return }
                                await vm.stop(uid: uid)
                            }
                        }
                    } else {
                        Button("Start accepting thanks") {
                            Task {
                                guard let uid = appVM.user?.uid else { return }
                                await vm.start(uid: uid)
                            }
                        }
                    }
                    .disabled(vm.isBusy)
                }

                Section("Short code") {
                    Text(vm.code.isEmpty ? "------" : vm.code)
                        .font(.title2.monospaced())
                    if !vm.code.isEmpty {
                        Button("Copy") {
                            UIPasteboard.general.string = vm.code
                        }
                    }
                }

                if let err = vm.error {
                    Section {
                        Text(err)
                            .foregroundStyle(.red)
                    }
                }
            }
            .navigationTitle("Receive")
            .task {
                if let uid = appVM.user?.uid {
                    await vm.load(uid: uid)
                }
            }
        }
    }
}
