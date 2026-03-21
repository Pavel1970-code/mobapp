import SwiftUI

struct MainTabView: View {
    var body: some View {
        TabView {
            HomeView()
                .tabItem { Label("Home", systemImage: "house") }

            ReceiveView()
                .tabItem { Label("Receive", systemImage: "tray.and.arrow.down") }

            SendView()
                .tabItem { Label("Send", systemImage: "paperplane") }

            HistoryView()
                .tabItem { Label("History", systemImage: "clock") }

            SettingsView()
                .tabItem { Label("Settings", systemImage: "gearshape") }
        }
    }
}
