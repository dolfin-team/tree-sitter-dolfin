# tree-sitter-dolfin

Editor grammar for Dolfin (`.dlf`): highlighting, indents and text objects.
It does not validate: a file is a list of lines, a line is a flat list of
tokens plus an optional `body` of more-indented lines (`src/scanner.c` emits
NEWLINE / INDENT / DEDENT the way rowl's lexer does). The real parser
is `rust/rowl/src/dolfin.lalrpop`; errors come from `dolfin-lsp`.

Token rules mirror `rust/rowl/src/lexer.rs`. When the lexer gets a new keyword,
`cargo test -p rowl --test tree_sitter_keywords` fails: add it to `KEYWORDS` in
`grammar.js`, then run `tree-sitter generate` and commit
`src/` (editors build `src/parser.c` without running the generator).

```sh
tree-sitter generate --abi 14 && tree-sitter test   # ABI 14: Helix 25.01 (tree-sitter 0.22) cannot load 15
tree-sitter query queries/highlights.scm some/file.dlf   # see captures
```

Helix setup: `../helix/README.md`.
