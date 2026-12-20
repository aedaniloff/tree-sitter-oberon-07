const
  letter = /[a-zA-Z]/,
  digit = /[0-9]/,
  hex_digit = /[0-9A-F]/,
  string_literal = choice(
    /"[^"\n]*"/,
    seq(digit, repeat(hex_digit), 'X')
  ),
  identifier = seq(letter, repeat(choice(letter, digit))),
  int_literal = choice(
    seq(digit, repeat(digit)),
    seq(digit, repeat(hex_digit), 'H')
  ),
  scale_factor = seq('E', optional(choice('+', '-')), digit, repeat(digit)),
  real_number = seq(
    digit, repeat(digit), '.',
    repeat(digit), optional(scale_factor)
  );

module.exports = grammar({
  name: 'oberon07',
  extras: $ => [$.comment, /\s/],
  word: $ => $.ident,

  rules: {
    module: $ => seq(
      $.module_header,
      optional($.import_list),
      optional($.const_decls),
      optional($.type_decls),
      optional($.variable_decls),
      repeat($.procedure_decl),
      optional($.module_body),
      $.module_footer
    ),

    module_header: $ => seq($.kModule, field("name", $.ident), ';'),
    module_footer: $ => seq($.kEnd, field("name", $.ident), '.'),
    
    module_body: $ => seq(
      $.kBegin,
      optional($.statement),
      repeat(seq(';', optional($.statement)))
    ),

    import_list: $ => seq(
      $.kImport, $.import, repeat(seq(',', $.import)), ';'
    ),

    import: $ => seq(
      field("alias", $.ident),
      optional(seq(':=', field("module", $.ident)))
    ),

    const_decls: $ => seq($.kConst, repeat($.const_decl)),
    const_decl: $ => seq(field("name", $.ident_def), '=', $.expression, ';'),

    type_decls: $ => seq($.kType, repeat($.type_decl)),
    type_decl: $ => seq(field("name", $.ident_def), '=', $.type, ';'),

    type: $ => choice(
      $.base_type,
      $.struct_type
    ),

    // base_type определён здесь (один раз!)
    base_type: $ => $.qualident,

    struct_type: $ => choice(
      $.array_type,
      $.record_type,
      $.pointer_type,
      $.procedure_type
    ),

    array_type: $ => seq(
      $.kArray, $.length, repeat(seq(',', $.length)), $.kOf, $.type
    ),

    length: $ => $.expression,

    record_type: $ => seq(
      $.kRecord,
      optional(seq('(', field("base", $.qualident), ')')),
      optional($.field_list_sequence),
      $.kEnd
    ),

    field_list_sequence: $ => prec.left(seq(
      $.field_list, repeat(seq(';', $.field_list))
    )),

    field_list: $ => seq($.ident_list, ':', $.type),

    ident_list: $ => seq(
      field("name", $.ident_def),
      repeat(seq(',', field("name", $.ident_def)))
    ),

    qualident: $ => prec.left(1, choice(
      $.ident,
      seq(field("qualifier", $.ident), '.', field("property", $.ident))
    )),

    pointer_type: $ => seq($.kPointer, $.kTo, $.type),

    procedure_type: $ => seq($.kProcedure, optional($.formal_parameters)),

    variable_decls: $ => seq($.kVar, repeat($.variable_decl)),
    variable_decl: $ => seq($.ident_list, ':', $.type, ';'),

    procedure_decl: $ => seq(
      $.procedure_heading, ';',
      $.procedure_body,
      field("name", $.ident),
      ';'
    ),

    procedure_heading: $ => seq(
      $.kProcedure, field("name", $.ident_def), optional($.formal_parameters)
    ),

    procedure_body: $ => seq(
      optional($.const_decls),
      optional($.type_decls),
      optional($.variable_decls),
      repeat($.procedure_decl),
      optional(seq(
        $.kBegin,
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      )),
      optional(seq($.kReturn, $.expression)),
      $.kEnd
    ),

    formal_parameters: $ => seq(
      '(',
      optional(seq($.fp_section, repeat(seq(';', $.fp_section)))),
      ')',
      optional(seq(':', field("return_type", $.qualident)))
    ),

    fp_section: $ => seq(
      optional($.kVar),
      field("param", $.ident),
      repeat(seq(',', field("param", $.ident))),
      ':',
      $.formal_type
    ),

    formal_type: $ => seq(
      repeat(seq($.kArray, $.kOf)),
      $.qualident
    ),

    expression: $ => seq(
      $.simple_expression,
      optional($.relation_suffix)
    ),

    relation_suffix: $ => seq($.relation, $.simple_expression),

    relation: $ => choice(
      '=', '#', '<', '<=', '>', '>=',
      $.kIn, $.kIs
    ),

    simple_expression: $ => seq(
      optional(choice('+', '-')),
      $.term,
      repeat(seq(choice('+', '-', $.kOr), $.term))
    ),

    term: $ => seq(
      $.factor,
      repeat(seq(choice('*', '/', $.kDiv, $.kMod, '&'), $.factor))
    ),

    factor: $ => choice(
      $.number,
      $.string_literal,
      $.set_literal,
      $.kNil, $.kTrue, $.kFalse,
      seq('(', $.expression, ')'),
      seq('~', $.factor),
      $.designator_with_params
    ),

    designator: $ => prec.left(1, seq(
      $.qualident,
      repeat(choice(
        seq('.', $.ident),
        seq('[', $.exp_list, ']'),
        '^',
        seq('(', $.qualident, ')')
      ))
    )),

    designator_with_params: $ => seq(
      $.designator,
      optional($.actual_parameters)
    ),

    statement: $ => choice(
      $.assignment,
      $.procedure_call,
      $.if_statement,
      $.case_statement,
      $.while_statement,
      $.for_statement,
      $.repeat_statement
    ),

    assignment: $ => seq($.designator, ':=', $.expression),

    procedure_call: $ => seq(
      $.designator,
      optional($.actual_parameters)
    ),

    actual_parameters: $ => seq('(', optional($.exp_list), ')'),

    exp_list: $ => seq($.expression, repeat(seq(',', $.expression))),

    if_statement: $ => seq(
      $.kIf, $.expression, $.kThen,
      optional($.statement),
      repeat(seq(';', optional($.statement))),
      repeat(seq(
        $.kElseif, $.expression, $.kThen,
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      )),
      optional(seq(
        $.kElse,
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      )),
      $.kEnd
    ),

    case_statement: $ => seq(
      $.kCase, $.expression, $.kOf,
      optional($.case_clause),
      repeat(seq('|', optional($.case_clause))),
      $.kEnd
    ),

    case_clause: $ => seq(
      $.case_label_list, ':',
      optional($.statement),
      repeat(seq(';', optional($.statement)))
    ),

    case_label_list: $ => seq(
      $.label_range,
      repeat(seq(',', $.label_range))
    ),

    label_range: $ => seq(
      $.label,
      optional($.label_range_suffix)
    ),

    label_range_suffix: $ => seq('..', $.label),

    label: $ => choice(
      $.number,
      $.string_literal,
      $.qualident
    ),

    while_statement: $ => seq(
      $.kWhile, $.expression, $.kDo,
      optional($.statement),
      repeat(seq(';', optional($.statement))),
      $.kEnd
    ),

    for_statement: $ => seq(
      $.kFor, field("var", $.ident), ':=', $.expression, $.kTo, $.expression,
      optional(seq($.kBy, $.expression)),
      $.kDo,
      optional($.statement),
      repeat(seq(';', optional($.statement))),
      $.kEnd
    ),

    repeat_statement: $ => seq(
      $.kRepeat,
      optional($.statement),
      repeat(seq(';', optional($.statement))),
      $.kUntil, $.expression
    ),

    set_literal: $ => seq('{', optional($.set_elements), '}'),

    set_elements: $ => seq($.element, repeat(seq(',', $.element))),

    element: $ => seq($.expression, optional($.range_suffix)),

    range_suffix: $ => seq('..', $.expression),

    ident_def: $ => seq($.ident, optional('*')),

    string_literal: $ => token(string_literal),
    number: $ => choice($.integer, $.real),
    integer: $ => token(int_literal),
    real: $ => token(real_number),
    ident: $ => token(identifier),
    comment: $ => token(/\(\*([^*]|\*[^)]|\*\*+[^)])*\*+\)/),

    kModule: $ => 'MODULE',
    kEnd: $ => 'END',
    kBegin: $ => 'BEGIN',
    kImport: $ => 'IMPORT',
    kConst: $ => 'CONST',
    kType: $ => 'TYPE',
    kVar: $ => 'VAR',
    kProcedure: $ => 'PROCEDURE',
    kArray: $ => 'ARRAY',
    kOf: $ => 'OF',
    kRecord: $ => 'RECORD',
    kPointer: $ => 'POINTER',
    kTo: $ => 'TO',
    kIf: $ => 'IF',
    kThen: $ => 'THEN',
    kElseif: $ => 'ELSIF',
    kElse: $ => 'ELSE',
    kCase: $ => 'CASE',
    kWhile: $ => 'WHILE',
    kDo: $ => 'DO',
    kFor: $ => 'FOR',
    kBy: $ => 'BY',
    kRepeat: $ => 'REPEAT',
    kUntil: $ => 'UNTIL',
    kReturn: $ => 'RETURN',
    kIn: $ => 'IN',
    kIs: $ => 'IS',
    kOr: $ => 'OR',
    kDiv: $ => 'DIV',
    kMod: $ => 'MOD',
    kNil: $ => 'NIL',
    kTrue: $ => 'TRUE',
    kFalse: $ => 'FALSE',
  }
});
