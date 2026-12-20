;; Query-файл для подсветки синтаксиса языка Oberon-07
;; Основано на Oberon-07 Language Report (revised 2016/2013)

; ============================================
; Имена модулей
; ============================================
(module
  (module_header (ident) @namespace))
(module
  (module_footer (ident) @namespace))

; ============================================
; Определения констант
; ============================================
(const_decl
  (ident_def (ident) @constant))

; ============================================
; Определения типов
; ============================================
(type_decl
  (ident_def (ident) @type.definition))

; ============================================
; Записи: поля
; ============================================
(field_list
  (ident_list
    (ident_def (ident) @property)))

; ============================================
; Доступ к полям записи или qualified identifiers
; ============================================
(designator
  (qualident (ident) @namespace)
  (selector (ident) @property))

; ============================================
; Типы
; ============================================
(type) @type

; Тип-массив
(array_type
  (kArray) @keyword
  (kOf) @keyword)

; ============================================
; Объявления переменных
; ============================================
(variable_decl
  (ident_list
    (ident_def (ident) @variable)))

; Переменные в присваивании
(assignment
  (designator (qualident) @variable))

; ============================================
; Формальные параметры процедур
; ============================================
(formal_params
  returntype: (qualident) @type)

(fp_section
  param: (ident) @variable
  paramtype: (formal_type) @type)

; ============================================
; Базовые типы Oberon-07
; ============================================
(base_type
  (qualident
    (ident) @type.builtin
    (#any-of? @type.builtin
      "BOOLEAN" "BYTE" "CHAR" "INTEGER" "REAL" "SET")))

; ============================================
; Вызовы процедур (квалифицированные, Module.Proc)
; ============================================
(procedure_call
  (designator
    (qualident (ident) @namespace)
    (selector (ident) @function.call)))

; Вызовы процедур (локальные)
(procedure_call
  (designator
    (qualident (ident) @function.call)))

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
  (kDo) (kIn) (kIs) (kOf) (kEnd) (kVar) (kThen) (kType)
  (kArray) (kBegin) (kConst) (kModule) (kImport) (kRecord)
  (kPointer) (kReturn)
] @keyword

; Ключевые слова для условных выражений IF
(if_statement
  [
    (kIf) (kThen) (kElse) (kElseif)
  ] @conditional)

; Ключевые слова для CASE
(case_statement
  (kCase) @conditional)

; Ключевые слова для циклов FOR, REPEAT, WHILE
(for_statement
  [
    (kFor) (kTo) (kBy) (kDo) (kEnd)
  ] @repeat)

(repeat_statement
  [
    (kRepeat) (kUntil)
  ] @repeat)

(while_statement
  [
    (kWhile) (kDo) (kEnd)
  ] @repeat)

; ============================================
; Скобки и знаки препинания
; ============================================
[
  "(" ")" "[" "]" "{" "}"
] @punctuation.bracket

[
  ";" "," ":" ".." "."
] @punctuation.delimiter

; ============================================
; Операторы
; ============================================
[
  (kDiv) (kOr) (kMod)
  (kPlus) (kStar) (kMinus) (kSlash)
  "&" "~" ":=" "=" "#" "<" "<=" ">" ">=" "^"
] @operator

; ============================================
; Стандартные константы Oberon-07
; ============================================
(kNil) @constant.builtin
(kTrue) @boolean
(kFalse) @boolean

; ============================================
; Значения
; ============================================
(number) @number
(real) @number
(hex_integer) @number
(char_literal) @string
(string) @string

; ============================================
; Комментарии
; ============================================
(comment) @comment

; ============================================
; Объявление процедуры
; ============================================
(procedure_decl
  (procedure_heading
    (ident_def (ident) @function))
  (ident) @function)

; Ключевое слово PROCEDURE
(kProcedure) @keyword.function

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
