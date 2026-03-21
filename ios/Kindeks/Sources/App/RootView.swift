import SwiftUI

struct RootView: View {
    @EnvironmentObject private var appVM: AppViewModel
    private var showAuthError: Binding<Bool> {
        Binding(
            get: { appVM.authError != nil },
            set: { if !$0 { appVM.authError = nil } }
        )
    }

    var body: some View {
        Group {
            if appVM.isLoading {
                ProgressView("Loading...")
            } else if appVM.user == nil {
                LoginView()
            } else {
                MainTabView()
            }
        }
        .alert("Auth error", isPresented: showAuthError, actions: {
            Button("OK") { appVM.authError = nil }
        }, message: {
            Text(appVM.authError ?? "")
        })
    }
}
