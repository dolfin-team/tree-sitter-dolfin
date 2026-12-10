; Dolfin highlights (Helix scope names).
; Identifier rules below match disjoint node sets on purpose: precedence
; between overlapping patterns differs across editors and Helix versions.

(comment) @comment
(annotation) @comment.block.documentation

(string) @string
(iri) @string.special.url
(number) @constant.numeric
(temporal) @constant.numeric
(quantity) @constant.numeric
(boolean) @constant.builtin.boolean
(lang_tag) @attribute
(directive) @attribute
(variable) @variable.parameter
(type) @type.builtin

((keyword) @keyword.control
  (#any-of? @keyword.control "match" "then" "return" "with" "group by"))
((keyword) @keyword.operator
  (#any-of? @keyword.operator "and" "or" "not" "either" "is"))
((keyword) @keyword
  (#not-any-of? @keyword "match" "then" "return" "with" "group by" "and" "or" "not" "either" "is"))

((punctuation) @punctuation.delimiter
  (#not-any-of? @punctuation.delimiter "[" "]" "{" "}" "(" ")"))
((punctuation) @punctuation.bracket
  (#any-of? @punctuation.bracket "[" "]" "{" "}" "(" ")"))
(operator) @operator

; ── Identifiers by position ──────────────────────────────────────────────

; Declared names.
(line (keyword) @_k . (identifier) @type
  (#any-of? @_k "concept" "unitdef" "family"))
(line (keyword) @_k . (identifier) @function
  (#any-of? @_k "rule" "query"))
(line (keyword) @_k . (identifier) @constant
  (#eq? @_k "fact"))
(line (keyword) @_k . (identifier) @namespace
  (#any-of? @_k "namespace" "package" "as"))

; Type references: `sub X`, `a X`, `: X`, `-> X`.
(line (keyword) @_k . (identifier) @type
  (#any-of? @_k "sub" "a"))
(line (punctuation) @_p . (identifier) @type
  (#eq? @_p ":"))
(line (operator) @_o . (identifier) @type
  (#eq? @_o "->"))

; Properties: declared, used as a field (`has x`, first word of a body line),
; or as the predicate of a pattern (`?x prop ?y`).
(line (keyword) @_k . (identifier) @variable.other.member
  (#any-of? @_k "property" "has" "key" "inverse of" "equivalent to"))
(line . (identifier) @variable.other.member)
(line . (variable) . (identifier) @variable.other.member)
