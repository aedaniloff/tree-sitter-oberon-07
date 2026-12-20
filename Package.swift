// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterOberon07",
    products: [
        .library(name: "TreeSitterOberon07", targets: ["TreeSitterOberon07"]),
    ],
    dependencies: [
        .package(name: "SwiftTreeSitter", url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.9.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterOberon07",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterOberon07Tests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterOberon07",
            ],
            path: "bindings/swift/TreeSitterOberon07Tests"
        )
    ],
    cLanguageStandard: .c11
)
