import SwiftUI

@main
struct KindeksApp: App {
    @StateObject private var appVM = AppViewModel()

    init() {
        FirebaseBootstrap.configure()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(appVM)
                .onOpenURL { url in
                    Task {
                        await appVM.handleIncomingURL(url)
                    }
                }
        }
    }
}
