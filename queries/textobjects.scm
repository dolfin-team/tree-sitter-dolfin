; Dolfin text objects (Helix): `mif`/`maf` (rule, query, mapping),
; `mit`/`mat` (concept, property, fact, unitdef), `]f` `]t` to jump, `mic` comments.

((line . (keyword) @_k) @function.around
  (#any-of? @_k "rule" "query" "mapping"))
((line . (keyword) @_k (body) @function.inside)
  (#any-of? @_k "rule" "query" "mapping"))

((line . (keyword) @_k) @class.around
  (#any-of? @_k "concept" "property" "fact" "unitdef" "family"))
((line . (keyword) @_k (body) @class.inside)
  (#any-of? @_k "concept" "property" "fact" "unitdef" "family"))

(comment) @comment.inside
(comment)+ @comment.around
(annotation) @comment.inside
(annotation)+ @comment.around
