;; Query-файл для подсветки синтаксиса языка Oberon-07
;; Синхронизирован с актуальной grammar.js

; ============================================
; Имена модулей
; ============================================
(module_header
  modulename: (ident) @namespace)

(module_footer
  modulename: (ident) @namespace)

; ============================================
; Импорт
; ============================================
(import
  modulealias: (ident) @namespace)

(import
  impmodule: (ident) @module)

; ============================================
; Определения констант
; ============================================
(const_decl
  (ident_def
    (ident) @constant))

; ============================================
; Определения типов
; ============================================
(type_decl
  (ident_def
    (ident) @type.definition))

; ============================================
; Записи: поля
; ============================================
(field_list
  (ident_list
    (ident_def
      (ident) @property)))

; ============================================
; Доступ к полям записи или qualified identifiers
; ============================================
(designator
  (qualident
    (ident) @namespace)
  (selector
    "."
    (ident) @property))

; Объявления переменных
(variable_decl
  (ident_list
    (ident_def
      (ident) @variable)))

; Переменные в присваивании
(assignment
  (designator
    (qualident) @variable))

; Формальные параметры процедур
(formal_params
  returntype: (qualident) @type)

(fp_section
  param: (ident) @variable)

; Базовые типы Oberon-07
(base_type
  (qualident
    (ident) @type.builtin
    (#any-of? @type.builtin
      "BOOLEAN" "BYTE" "CHAR" "INTEGER" "REAL" "SET")))

; Вызовы процедур (квалифицированные, Module.Proc)
(procedure_call
  (designator
    (qualident
      (ident) @namespace)
    (selector
      "."
      (ident) @function.call)))

; Вызовы процедур (локальные)
(procedure_call
  (designator
    (qualident
      (ident) @function.call)))

; Стандартные процедуры и функции Oberon-07
(procedure_call
  (designator
    (qualident) @function.builtin
    (#any-of? @function.builtin
      "ABS" "ASH" "CHR" "FLOOR" "FLT" "LEN" "LONG" "ODD" "ORD"
      "SHORT" "SIZE" "LSL" "ASR" "ASSERT" "DEC" "EXCL" "INC"
      "INCL" "NEW" "PACK" "UNPK")))

; ============================================
; Ключевые слова Oberon-07
; ============================================
[
  (kModule)
  (kEnd)
  (kBegin)
  (kImport)
  (kConst)
  (kType)
  (kVar)
  (kProcedure)
  (kArray)
  (kOf)
  (kRecord)
  (kPointer)
  (kTo)
  (kReturn)
] @keyword

; Ключевые слова для условных выражений IF/CASE
(if_statement
  [
    (kIf)
    (kThen)
    (kElseif)
    (kElse)
  ] @conditional)

(case_statement
  [
    (kCase)
    (kOf)
  ] @conditional)

; Ключевые слова для циклов
(for_statement
  [
    (kFor)
    (kTo)
    (kBy)
    (kDo)
  ] @repeat)

(repeat_statement
  [
    (kRepeat)
    (kUntil)
  ] @repeat)

(while_statement
  [
    (kWhile)
    (kDo)
  ] @repeat)

; ============================================
; Скобки и знаки препинания
; ============================================
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ";"
  ","
  ":"
  ".."
  "."
] @punctuation.delimiter

; ============================================
; Операторы
; ============================================
[
  "="
  "#"
  "<"
  "<="
  ">"
  ">="
  "&"
  "~"
  ":="
  "^"
  (kPlus)
  (kMinus)
  (kStar)
  (kSlash)
] @operator

(kDiv) @operator
(kMod) @operator
(kOr) @operator
(kIn) @operator
(kIs) @operator

; ============================================
; Стандартные константы Oberon-07
; ============================================
(kNil) @constant.builtin
(kTrue) @boolean
(kFalse) @boolean

; ============================================
; Значения (Числа и Строки)
; ============================================
(integer) @number
(real) @number
(string) @string

; ============================================
; Комментарии
; ============================================
(comment) @comment

; ============================================
; Объявление процедуры
; ============================================
(procedure_heading
  (ident_def
    (ident) @function))

(procedure_decl
  procname: (ident) @function)

; ============================================
; Множества
; ============================================
(set
  "{" @punctuation.bracket
  "}" @punctuation.bracket)

(element
  ".." @operator)

; ============================================
; Синтаксические ошибки treesitter
; ============================================
(ERROR) @error
