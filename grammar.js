module.exports = grammar({
  name: 'oberon07',
  extras: $ => [$.comment, /\s/],
  word: $ => $.ident,

  rules: {
    // ============================================================
    // Module
    // ============================================================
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

    module_header: $ => seq($.kModule, field("modulename", $.ident), ';'),
    module_footer: $ => seq($.kEnd, field("modulename", $.ident), '.'),

    module_body: $ => seq(
      $.kBegin,
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      )
    ),

    // ============================================================
    // Imports
    // ============================================================
    import_list: $ => seq(
      $.kImport, $.import, repeat(seq(',', $.import)), ';'
    ),

    import: $ => seq(
      field("modulealias", $.ident),
      optional(seq(':=', field("impmodule", $.ident)))
    ),

    // ============================================================
    // Declarations
    // ============================================================
    const_decls: $ => seq($.kConst, repeat($.const_decl)),
    const_decl: $ => seq($.ident_def, '=', $.const_expression, ';'),
    const_expression: $ => $.expression,

    type_decls: $ => seq($.kType, repeat($.type_decl)),
    type_decl: $ => seq($.ident_def, '=', $.type, ';'),

    type: $ => choice($.base_type, $.struct_type),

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

    length: $ => $.const_expression,

    record_type: $ => seq(
      $.kRecord,
      optional(seq('(', field("parentrec", $.base_type), ')')),
      optional($.field_list_seq),
      $.kEnd
    ),

    field_list_seq: $ => prec.left(seq(
      $.field_list, repeat(seq(';', $.field_list))
    )),

    field_list: $ => seq($.ident_list, ':', $.type),

    ident_list: $ => seq(
      $.ident_def, repeat(seq(',', $.ident_def))
    ),

    pointer_type: $ => seq($.kPointer, $.kTo, $.type),

    procedure_type: $ => seq($.kProcedure, optional($.formal_params)),

    formal_params: $ => seq(
      '(',
      optional(seq($.fp_section, repeat(seq(';', $.fp_section)))),
      ')',
      optional(seq(':', field("returntype", $.qualident)))
    ),

    fp_section: $ => seq(
      optional($.kVar),
      field("param", $.ident),
      repeat(seq(',', field("param", $.ident))),
      ':',
      field("paramtype", $.formal_type)
    ),

    formal_type: $ => seq(
      repeat(seq($.kArray, $.kOf)),
      $.qualident
    ),

    qualident: $ => prec.right(choice(
      $.ident,
      seq(field("qualifier", $.ident), '.', field("property", $.ident))
    )),

    ident_def: $ => seq($.ident, optional($.kStar)),

    variable_decls: $ => seq($.kVar, repeat($.variable_decl)),
    variable_decl: $ => seq($.ident_list, ':', $.type, ';'),

    // ============================================================
    // Procedures
    // ============================================================
    procedure_decl: $ => seq(
      $.procedure_heading, ';',
      $.procedure_body,
      field("procname", $.ident), ';'
    ),

    procedure_heading: $ => seq(
      $.kProcedure, $.ident_def, optional($.formal_params)
    ),

    procedure_body: $ => seq(
      optional($.const_decls),
      optional($.type_decls),
      optional($.variable_decls),
      repeat($.procedure_decl),
      optional(seq(
        $.kBegin,
        seq(
          optional($.statement),
          repeat(seq(';', optional($.statement)))
        )
      )),
      optional(seq($.kReturn, $.expression)),
      $.kEnd
    ),

    // ============================================================
    // Expressions
    // ============================================================
    expression: $ => seq(
      $.simple_expression,
      optional(seq($.relation, $.simple_expression))
    ),

    relation: $ => choice(
      '=', '#', '<', '<=', '>', '>=',
      $.kIn, $.kIs
    ),

    simple_expression: $ => seq(
      optional(choice($.kPlus, $.kMinus)),
      $.term,
      repeat(seq($.add_operator, $.term))
    ),

    add_operator: $ => choice($.kPlus, $.kMinus, $.kOr),

    term: $ => seq(
      $.factor,
      repeat(seq($.mul_operator, $.factor))
    ),

    mul_operator: $ => choice(
      $.kStar, $.kSlash, $.kDiv, $.kMod, '&'
    ),

    factor: $ => choice(
      $.number,
      $.string,
      $.kNil, $.kTrue, $.kFalse,
      $.set,
      seq($.designator, optional($.actual_params)),
      seq('(', $.expression, ')'),
      seq('~', $.factor)
    ),

    designator: $ => prec.left(seq(
      $.qualident,
      repeat($.selector)
    )),

    selector: $ => choice(
      seq('.', $.ident),
      seq('[', $.expression_list, ']'),
      '^',
      seq('(', $.qualident, ')')
    ),

    // ============================================================
    // Sets
    // ============================================================
    set: $ => seq(
      '{',
      optional(seq($.element, repeat(seq(',', $.element)))),
      '}'
    ),

    element: $ => seq(
      $.expression,
      optional(seq('..', $.expression))
    ),

    expression_list: $ => seq(
      $.expression, repeat(seq(',', $.expression))
    ),

    actual_params: $ => seq(
      '(', optional($.expression_list), ')'
    ),

    // ============================================================
    // Statements
    // ============================================================
    statement: $ => choice(
      $.assignment,
      $.procedure_call,
      $.if_statement,
      $.case_statement,
      $.while_statement,
      $.repeat_statement,
      $.for_statement
    ),

    assignment: $ => seq($.designator, ':=', $.expression),

    procedure_call: $ => seq(
      $.designator, optional($.actual_params)
    ),

    if_statement: $ => seq(
      $.kIf, $.expression, $.kThen,
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      ),
      repeat(seq(
        $.kElseif, $.expression, $.kThen,
        seq(
          optional($.statement),
          repeat(seq(';', optional($.statement)))
        )
      )),
      optional(seq(
        $.kElse,
        seq(
          optional($.statement),
          repeat(seq(';', optional($.statement)))
        )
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
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      )
    ),

    case_label_list: $ => seq(
      $.label_range, repeat(seq(',', $.label_range))
    ),

    label_range: $ => seq(
      $.label, optional(seq('..', $.label))
    ),

    label: $ => choice($.integer, $.string, $.qualident),

    while_statement: $ => seq(
      $.kWhile, $.expression, $.kDo,
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      ),
      repeat(seq(
        $.kElseif, $.expression, $.kDo,
        seq(
          optional($.statement),
          repeat(seq(';', optional($.statement)))
        )
      )),
      $.kEnd
    ),

    repeat_statement: $ => seq(
      $.kRepeat,
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      ),
      $.kUntil, $.expression
    ),

    for_statement: $ => seq(
      $.kFor, $.ident, ':=', $.expression, $.kTo, $.expression,
      optional(seq($.kBy, $.const_expression)),
      $.kDo,
      seq(
        optional($.statement),
        repeat(seq(';', optional($.statement)))
      ),
      $.kEnd
    ),

    // ============================================================
    // Tokens — ИСПРАВЛЕНИЕ: прямые regex, без seq/repeat внутри token()
    // ============================================================
    string: $ => token(choice(
      /"[^"\n]*"/,
      /[0-9][0-9A-F]*X/
    )),

    number: $ => choice($.integer, $.real),

    integer: $ => token(choice(
      /[0-9]+/,
      /[0-9][0-9A-F]*H/
    )),

    real: $ => token(/[0-9]+\.[0-9]*([EeDd][+-]?[0-9]+)?/),

    ident: $ => token(/[a-zA-Z][a-zA-Z0-9]*/),

    comment: $ => token(/\(\*([^*]|\*[^)]|\*\*+[^)])*\*+\)/),

    // ============================================================
    // Mathematical operators
    // ============================================================
    kPlus:  $ => '+',
    kStar:  $ => '*',
    kMinus: $ => '-',
    kSlash: $ => '/',

    // ============================================================
    // Keywords
    // ============================================================
    kBy: $ => 'BY',
    kDo: $ => 'DO',
    kIf: $ => 'IF',
    kIn: $ => 'IN',
    kIs: $ => 'IS',
    kOf: $ => 'OF',
    kOr: $ => 'OR',
    kTo: $ => 'TO',
    kDiv: $ => 'DIV',
    kEnd: $ => 'END',
    kFor: $ => 'FOR',
    kMod: $ => 'MOD',
    kNil: $ => 'NIL',
    kVar: $ => 'VAR',
    kCase: $ => 'CASE',
    kElse: $ => 'ELSE',
    kThen: $ => 'THEN',
    kTrue: $ => 'TRUE',
    kType: $ => 'TYPE',
    kArray: $ => 'ARRAY',
    kBegin: $ => 'BEGIN',
    kConst: $ => 'CONST',
    kFalse: $ => 'FALSE',
    kUntil: $ => 'UNTIL',
    kWhile: $ => 'WHILE',
    kElseif: $ => 'ELSIF',
    kImport: $ => 'IMPORT',
    kModule: $ => 'MODULE',
    kRecord: $ => 'RECORD',
    kRepeat: $ => 'REPEAT',
    kReturn: $ => 'RETURN',
    kPointer: $ => 'POINTER',
    kProcedure: $ => 'PROCEDURE',
  }
});
