// External scanner: NEWLINE / INDENT / DEDENT for Dolfin's indentation blocks.
//
// Mirrors rust/rowl/src/lexer.rs: a deeper line opens a block, a shallower one
// closes every block deeper than it, and comment-only lines never change the
// level. Indent = column of the first token (tree-sitter counts a tab as one
// column; rowl counts two, which only matters when a file mixes tabs and spaces).

#include "tree_sitter/parser.h"
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

enum TokenType { NEWLINE, INDENT, DEDENT };

#define MAX_DEPTH 256

typedef struct {
  uint16_t len;
  uint16_t stack[MAX_DEPTH]; // stack[0] == 0, the top-level column
} Scanner;

static void skip(TSLexer *lexer) { lexer->advance(lexer, true); }

void *tree_sitter_dolfin_external_scanner_create(void) {
  Scanner *s = calloc(1, sizeof(Scanner));
  s->len = 1;
  return s;
}

void tree_sitter_dolfin_external_scanner_destroy(void *payload) { free(payload); }

unsigned tree_sitter_dolfin_external_scanner_serialize(void *payload, char *buffer) {
  Scanner *s = payload;
  unsigned size = s->len * sizeof(uint16_t);
  if (size > TREE_SITTER_SERIALIZATION_BUFFER_SIZE) size = TREE_SITTER_SERIALIZATION_BUFFER_SIZE;
  memcpy(buffer, s->stack, size);
  return size;
}

void tree_sitter_dolfin_external_scanner_deserialize(void *payload, const char *buffer, unsigned length) {
  Scanner *s = payload;
  s->len = 1;
  s->stack[0] = 0;
  if (length >= sizeof(uint16_t)) {
    s->len = length / sizeof(uint16_t);
    memcpy(s->stack, buffer, s->len * sizeof(uint16_t));
  }
}

bool tree_sitter_dolfin_external_scanner_scan(void *payload, TSLexer *lexer, const bool *valid) {
  Scanner *s = payload;
  // All three valid only happens during error recovery.
  bool recovering = valid[NEWLINE] && valid[INDENT] && valid[DEDENT];

  while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r' ||
         lexer->lookahead == '\f') {
    skip(lexer);
  }

  // End of a line: consume the '\n' (zero-width at EOF, for a missing final newline).
  if (valid[NEWLINE] && (lexer->lookahead == '\n' || (lexer->eof(lexer) && !recovering))) {
    if (lexer->lookahead == '\n') lexer->advance(lexer, false);
    lexer->result_symbol = NEWLINE;
    return true;
  }

  if (!valid[INDENT] && !valid[DEDENT]) return false;

  // Start of a statement: skip blank lines and measure the next real line.
  while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r' ||
         lexer->lookahead == '\f' || lexer->lookahead == '\n' || lexer->lookahead == 0xFEFF) {
    skip(lexer);
  }
  // Comment-only line: let the comment extra be lexed; decide on the next line.
  if (lexer->lookahead == '#') return false;

  uint16_t col = lexer->eof(lexer) ? 0 : (uint16_t)lexer->get_column(lexer);
  uint16_t top = s->stack[s->len - 1];

  if (valid[INDENT] && col > top && s->len < MAX_DEPTH) {
    s->stack[s->len++] = col;
    lexer->result_symbol = INDENT;
    return true;
  }
  // One DEDENT per call; the parser calls again at the same spot for the next.
  if (valid[DEDENT] && col < top && s->len > 1) {
    s->len--;
    lexer->result_symbol = DEDENT;
    return true;
  }
  return false;
}
