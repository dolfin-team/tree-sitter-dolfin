# tree-sitter-dolfin

[Tree-sitter](https://tree-sitter.github.io) grammar for [Dolfin](https://www.dolfin.fr/docs)
(`.dlf`), for editors: highlighting, indentation and text objects.

It does not validate Dolfin. A file is a list of lines; a line is a flat list
of tokens plus an optional `body` of more-indented lines (`src/scanner.c` emits
NEWLINE / INDENT / DEDENT like the Dolfin lexer in
[rowl](https://github.com/dolfin-team/rowl)). Errors come from the language
server, `dolfin-lsp`.

## Layout

- `src/`: generated parser and the indentation scanner. Every editor compiles
  these two C files; `src/parser.c` is committed so no tree-sitter CLI is needed.
- `queries/`: highlight, indent and text-object queries (Helix capture names).

## Develop

```sh
tree-sitter generate --abi 14 && tree-sitter test
tree-sitter query queries/highlights.scm some/file.dlf   # see captures
```

ABI 14 keeps the parser loadable by Helix 25.01 and other editors built on
tree-sitter 0.22–0.24.

Keywords mirror the word tokens of rowl's lexer (`src/lexer.rs`); a test in the
Dolfin monorepo fails when the two drift.

## License

MIT
