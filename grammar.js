/**
 * First-pass tree-sitter grammar for Dolfin (.dlf), for editor highlighting only.
 *
 * The real parser is rust/rowl/src/dolfin.lalrpop + the logos lexer in
 * rust/rowl/src/lexer.rs. This grammar does NOT validate Dolfin: a file is a
 * list of lines, a line is a flat list of tokens. The LSP reports real errors.
 * Every token is a named node so highlight queries can use `.` anchors
 * ("the identifier right after `sub`"). Indented lines nest in a `body`
 * (src/scanner.c emits NEWLINE / INDENT / DEDENT like rowl's lexer).
 */

const NAME = /[a-zA-Z][a-zA-Z0-9_]*/;
const LANG_TAG = /[a-z]{2,3}(-[A-Za-z0-9]+)*/;

// Keep in sync with the word tokens of RawToken in rust/rowl/src/lexer.rs
// (checked by rust/rowl/tests/tree_sitter_keywords.rs, which reads only
// the lines from KEYWORDS to module.exports).
const KEYWORDS = [
  'namespace', 'package', 'prefix', 'as', 'concept', 'property', 'rule', 'query',
  'return', 'match', 'then', 'sub', 'has', 'key', 'a', 'is', 'fact', 'mapping',
  'either', 'or', 'and', 'not', 'with', 'transitive', 'symmetric', 'reflexive',
  'unitdef', 'family', 'nominal', 'scale', 'all', 'none', 'exactly', 'between',
  'of', 'one', 'any', 'some', 'optional',
  'one of', 'group by', 'inverse of', 'equivalent to',
  'at least', 'at_least', 'at most', 'at_most',
];

const TYPES = [
  'string', 'langstring', 'int', 'float', 'boolean',
  'date', 'date_time', 'time', 'duration',
];

const BOOLEANS = ['true', 'false'];
const DIRECTIVES = ['@iri_name'];

module.exports = grammar({
  name: 'dolfin',

  word: $ => $.name,

  externals: $ => [$._newline, $._indent, $._dedent],

  // '\n' is only whitespace where no line is open (blank lines).
  extras: $ => [/[ \t\f\r\n﻿]/, $.annotation, $.comment],

  rules: {
    source_file: $ => repeat($.line),

    // One logical line, plus the more-indented lines under it.
    line: $ => seq(repeat1($._item), $._newline, optional($.body)),
    body: $ => seq($._indent, repeat1($.line), $._dedent),

    _item: $ => choice(
      $.keyword,
      $.type,
      $.boolean,
      $.identifier,
      $.variable,
      $.iri,
      $.string,
      $.number,
      $.temporal,
      $.quantity,
      $.directive,
      $.punctuation,
      $.operator,
    ),

    keyword: _ => choice(...KEYWORDS),
    type: _ => choice(...TYPES),
    boolean: _ => choice(...BOOLEANS),

    // `animals.Animal`, `xsd:string`, `` `reserved-name` ``, `label@en`.
    identifier: $ => seq(
      choice($.name, $.prefixed_name, $.backtick_name),
      repeat(seq(token.immediate('.'), alias(token.immediate(NAME), $.name))),
      optional($.lang_tag),
    ),
    name: _ => NAME,
    prefixed_name: _ => token(seq(NAME, ':', NAME)),
    backtick_name: _ => /`[a-zA-Z]([a-zA-Z0-9_-]*[a-zA-Z0-9_])?`/,
    lang_tag: _ => token.immediate(seq('@', LANG_TAG)),

    variable: _ => /\?[a-zA-Z_][a-zA-Z0-9_]*/,
    iri: _ => /<[^<>\s"{}|^`\\]+>/,
    string: $ => seq(/"([^"\\]|\\.)*"/, optional($.lang_tag)),
    number: _ => /[0-9][0-9_]*(\.[0-9][0-9_]*([eE][+-]?[0-9]+)?)?/,
    temporal: _ => /(date_time|date|time|duration)\([^)\n]*\)/,
    quantity: _ => /quantity\(([^()\n]|\([^()\n]*\))*\)/,
    directive: _ => choice(...DIRECTIVES, /@(locale|timezone)[ \t][^\n]*/),

    punctuation: _ => choice(':', ',', '.', '..', '[', ']', '{', '}', '(', ')', '|', '^^', '^', '$'),
    operator: _ => choice('->', '=', '!=', '<', '<=', '>', '>=', '+', '-', '*', '/', '!', '?'),

    // `#@` lines carry glossary/annotation metadata; plain `#` is a comment.
    annotation: _ => token(seq('#@', /[^\n]*/)),
    comment: _ => token(prec(-1, seq('#', /[^\n]*/))),
  },
});
