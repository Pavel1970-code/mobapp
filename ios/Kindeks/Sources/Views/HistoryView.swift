import SwiftUI

struct HistoryView: View {
    @EnvironmentObject private var appVM: AppViewModel
    @StateObject private var vm = HistoryViewModel()

    var body: some View {
        NavigationStack {
            List {
                if vm.events.isEmpty && !vm.isLoading {
                    Text("No events")
                        .foregroundStyle(.secondary)
                }

                ForEach(vm.events) { event in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(event.fromUid == appVM.user?.uid ? "Sent" : "Received")
                            .font(.headline)
                        Text(event.createdAt.dateValue(), style: .date)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("History")
            .overlay {
                if vm.isLoading { ProgressView() }
            }
            .task {
                if let uid = appVM.user?.uid {
                    await vm.load(uid: uid)
                }
            }
        }
    }
}
