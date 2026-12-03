import SwiftUI

/// Add this file to an iOS 17+ SwiftUI app and present FirePaletteView().
struct FirePaletteView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @State private var tide = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Label("Material Studio", systemImage: tide ? "drop.fill" : "flame.fill")
                    .font(.largeTitle.bold())
                Text("Choose an elemental tint for this surface.")
                    .foregroundStyle(.secondary)
                Toggle("Tide palette", isOn: $tide)
                    .tint(tide ? .blue : .orange)
                Button {
                    tide.toggle()
                } label: {
                    Label("Swap material", systemImage: "arrow.left.arrow.right")
                        .padding(.vertical, 6)
                }
                .buttonStyle(.bordered)
                .buttonBorderShape(.capsule)
            }
            .padding(24)
            .frame(maxWidth: 520, alignment: .leading)
            .background {
                let shape = RoundedRectangle(cornerRadius: 30, style: .continuous)
                if reduceTransparency {
                    shape.fill(Color(uiColor: .secondarySystemBackground))
                } else {
                    shape.fill(.ultraThinMaterial)
                }
            }
            .padding(24)
        }
        .background {
            LinearGradient(
                colors: [Color(uiColor: .systemBackground), (tide ? Color.blue : Color.orange).opacity(0.42)],
                startPoint: .topLeading, endPoint: .bottomTrailing
            ).ignoresSafeArea()
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.24), value: tide)
    }
}

#Preview {
    FirePaletteView()
}
