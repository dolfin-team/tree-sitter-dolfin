; Dolfin indents (Helix).
; A line's body is indented. The Helix-only extend capture keeps a new line
; typed at the end of a block inside it (as Helix's python queries do).
(line (body)) @indent @extend

; `concept X:`, `match:` … with no body yet: indent the next line.
((line (punctuation) @_colon .) @indent @extend
  (#eq? @_colon ":"))
