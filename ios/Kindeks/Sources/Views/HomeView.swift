import SwiftUI

struct HomeView: View {
    @EnvironmentObject private var appVM: AppViewModel
    @StateObject private var vm = HomeViewModel()

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                if vm.isLoading {
                    ProgressView()
                }

                let hasNewThanks = vm.userState.hasNewThanks
                Text(hasNewThanks ? "Received thanks" : "Silence")
                    .font(.title2).bold()

                if hasNewThanks, let uid = appVM.user?.uid {
                    Button("Clear") {
                        Task { await vm.clear(uid: uid) }
                    }
                }

                if let err = vm.error {
                    Text(err).foregroundStyle(.red).font(.footnote)
                }

                Spacer()
            }
            .padding()
            .navigationTitle("Home")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Logout") { appVM.signOut() }
                }
            }
            .task {
                if let uid = appVM.user?.uid {
                    await vm.load(uid: uid)
                }
            }
        }
    }
}
