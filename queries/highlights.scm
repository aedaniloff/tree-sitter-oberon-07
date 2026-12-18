;; Query-файл для подсвертки синтаксиса языка Oberon-07 
;; Основано на Oberon-07 Language Report (revised 2016/2013):
;; https://miasap.se/obnc/oberon-report.html
;; Описание изменений по сравнению с прошлыми версиями Oberon: 
;; https://people.inf.ethz.ch/wirth/Oberon/OberonAtAGlance.pdf

; Наименования модулей
(module
  (module_header
    (ident) @namespace)
  (module_footer
    (ident) @namespace))

; Определения констант
(const_decl
  (ident_def
    (ident) @constant))

; Определения типов
(type_decl
  (ident_def
    (ident) @type.definition))

; Записи
(field_list
  (ident_list
    (ident_def
      (ident) @property)))

; Доступ к полям записи или qualified identifiers
(designator
  (qualident
    (ident) @namespace)
  (selector
    (ident) @property))

; Типы
(type) @type

; Тип-массив
(array_type
  (kArray) @keyword
  (kOf) @keyword)

; Объявления переменных
(variable_decl
  (ident_list
    (ident_def
      (ident) @variable)))

; Переменные в присвоении
(assignment
  (designator
    (qualident) @variable))

; Формальные параметры процедур
(formal_params
  returntype: (qualident) @type)

(fp_section
  param: (ident) @variable
  paramtype: (formal_type) @type)

; Базовые типы Oberon‑07
(type
  (base_type
    (qualident
      (ident) @type.builtin
      (#any-of? @type.builtin
        "BOOLEAN"
        "BYTE"
        "CHAR"
        "INTEGER"
        "REAL"
        "SET"))))

; Вызовы процедур, в том числе квалифицированные (Module.Proc)
(procedure_call
  (designator
    (qualident
      (ident) @namespace)
    (selector
      (ident) @function.call)))

; Вызовы процеду (локальные)
(procedure_call
  (designator
    (qualident
      (ident) @function.call)))

; Стандартные процедуры и функции Oberon-07
(procedure_call
  (designator
    (qualident) @function.builtin
    (#any-of? @function.builtin
      "ABS"
      "ASH"
      "CHR"
      "FLOOR" 
      "FLT"
      "LEN"
      "LONG"
      "ODD"
      "ORD"
      "SHORT"
      "SIZE"
      "LSL"
      "ASR"
      "ASSERT"
      "DEC"
      "EXCL"
      "INC"
      "INCL"
      "NEW"
      "PACK"
      "UNPK"
      )))

; -- Ключевые слова Oberon-07
[
  (kDo)
  (kIn)
  (kIs)
  (kOf)
  (kEnd)
  (kVar)
  (kThen)
  (kType)
  (kArray)
  (kBegin)
  (kConst)
  (kModule)
  (kImport)
  (kRecord)
  (kPointer)
  (kReturn)
] @keyword

; -- Ключевые слова для условных выражений IF
(if_statement
  [
    (kIf)
    (kCase)
    (kThen)
    (kElse)
    (kElseif)
  ] @conditional)

; -- ключевые слова для циклов FOR, REPEAT, WHILE
(for_statement
  [
    (kFor)
    (kTo)
    (kBy)
    (kDo)
    (kEnd)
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
    (kEnd)
  ] @repeat)

; -- Скобки и знаки препинания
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

; Операторы
[
  (kDiv)
  (kOr)
  (kMod)
  (kPlus)
  (kStar)
  (kMinus)
  (kSlash)
  "&"
  "~"
  ":="
  "="
  "#"
  "<"
  "<="
  ">"
  ">="
  "^"
] @operator

; -- стандартные константы Oberon-07
[
  (kNil)
] @constant.builtin

[
  (kTrue)
  (kFalse)
] @boolean

; -- значения
(number)   @number
(string)   @string

; -- комментарии
(comment)   @comment

; -- объявление процедуры
(procedure_decl
  (procedure_heading
    (ident_def
      (ident) @function))
  (ident) @function)

; -- ключевое слово PROCEDURE
(kProcedure) @keyword.function

; -- синтаксические ошибки treesitter
(ERROR) @error
