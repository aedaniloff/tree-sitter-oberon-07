package tree_sitter_oberon07_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_oberon07 "github.com/aedaniloff/tree-sitter-oberon-07/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_oberon07.Language())
	if language == nil {
		t.Errorf("Error loading Oberon07 grammar")
	}
}
