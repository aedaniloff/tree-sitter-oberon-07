import XCTest
import SwiftTreeSitter
import TreeSitterOberon07

final class TreeSitterOberon07Tests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_oberon07())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Oberon07 grammar")
    }
}
