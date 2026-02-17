// 17개 문항 유형 데이터 - question-schema.xml에서 추출
// Each type contains all metadata needed for prompt assembly

export const QUESTION_TYPES = [
  // ━━━━━━━━━ 객관식 기본형 ━━━━━━━━━
  {
    id: "main_idea",
    name: "주제/제목 추론",
    nameEn: "Main Idea / Title Inference",
    category: "objective_basic",
    questionTypeValue: "주제추론",
    stemTemplate: "다음 글의 주제(제목)로 가장 적절한 것은?",
    blockPattern: "stem → passage(en) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "Short English noun phrases representing possible titles/topics.",
    distractorStrategies: [
      { name: "Partial Topic", description: "지문 일부만 반영" },
      { name: "Overgeneralization", description: "지문보다 넓은 범위" },
      { name: "Related Off-Target", description: "같은 분야, 다른 핵심" },
      { name: "Opposite Thesis", description: "지문 주장의 반대" }
    ],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "main_claim",
    name: "요지/주장 파악",
    nameEn: "Main Claim / Argument",
    category: "objective_basic",
    questionTypeValue: "요지파악",
    stemTemplate: "다음 글의 요지(주장)로 가장 적절한 것은?",
    blockPattern: "stem → passage(en) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "Complete English sentences stating a claim.",
    distractorStrategies: [
      { name: "Distortion", description: "지문 단어 사용하되 의미 반전" },
      { name: "Overgeneralization", description: "all, every, never 등 절대 표현" },
      { name: "Irrelevance", description: "그럴듯하지만 미언급" },
      { name: "False Causality", description: "인과 관계 뒤바꿈" }
    ],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "blank_inference",
    name: "빈칸 추론",
    nameEn: "Blank Inference",
    category: "objective_basic",
    questionTypeValue: "빈칸추론",
    stemTemplate: "다음 글의 빈칸에 들어갈 말로 가장 적절한 것은?",
    blockPattern: "stem → passage(en, highlight:blank) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", highlights: [{ pattern: "________", style: "blank" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "English phrases/clauses that could fill the blank.",
    distractorStrategies: [
      { name: "Surface Association", description: "주변 단어와 관련되지만 논리적으로 부적합" },
      { name: "Opposite Direction", description: "논증 흐름과 반대" },
      { name: "Partial Fit", description: "일부 문맥에만 부합" },
      { name: "Over-inference", description: "지문에서 도출 불가능한 비약" }
    ],
    answerType: "objective",
    passageRule: 'passage.content MUST contain ________ (8 underscores). passage.highlights must include { pattern: "________", style: "blank" }.',
    notes: null
  },
  {
    id: "order_sequencing",
    name: "문장 순서 배열",
    nameEn: "Sentence Order / Sequencing",
    category: "objective_basic",
    questionTypeValue: "문장순서",
    stemTemplate: "주어진 글 다음에 이어질 글의 순서로 가장 적절한 것은?",
    blockPattern: 'stem → passage(en, label:"주어진 글") → passage(en, highlight:bracket-label) → options(sequence)',
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", label: "주어진 글" },
      { type: "passage", lang: "en", highlights: [{ pattern: "\\(A\\)|\\(B\\)|\\(C\\)", style: "bracket-label" }] },
      { type: "options", style: "sequence" }
    ],
    optionFormat: 'Sequence permutations: "(A)-(C)-(B)", "(B)-(A)-(C)", etc.',
    distractorStrategies: [
      { name: "Conjunction Trap", description: "접속사만으로 판단하면 오답" },
      { name: "Pronoun Mistrack", description: "대명사 지시 대상 오연결" },
      { name: "Topic Cluster Trap", description: "유사 주제끼리 묶는 오류" },
      { name: "False Opening", description: "도입 맥락 없이 시작하는 순서" }
    ],
    answerType: "objective",
    passageRule: 'Second passage must contain (A), (B), (C) labeled paragraphs. highlights: { pattern: "\\\\(A\\\\)|\\\\(B\\\\)|\\\\(C\\\\)", style: "bracket-label" }',
    notes: null
  },
  {
    id: "sentence_insertion",
    name: "문장 삽입",
    nameEn: "Sentence Insertion",
    category: "objective_basic",
    questionTypeValue: "문장삽입",
    stemTemplate: "글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳은?",
    blockPattern: 'stem → given(label:"주어진 문장") → passage(en, highlight:circle-number) → options(numbered)',
    blockPatternParsed: [
      { type: "stem" },
      { type: "given", label: "주어진 문장" },
      { type: "passage", lang: "en", highlights: [{ pattern: "[①②③④⑤]", style: "circle-number" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: 'Options items: ["①","②","③","④","⑤"]',
    distractorStrategies: [
      { name: "Logical Discontinuity", description: "비논리적 단절 위치" },
      { name: "Referent Mismatch", description: "지시어 선행사 부재 위치" },
      { name: "Redundancy Trap", description: "정보 중복 위치" },
      { name: "Premature Introduction", description: "맥락 미확립 위치" }
    ],
    answerType: "objective",
    passageRule: 'passage must contain ① ② ③ ④ ⑤ position markers. highlights: { pattern: "[①②③④⑤]", style: "circle-number" }. Options items: ["①","②","③","④","⑤"]',
    notes: null
  },
  {
    id: "irrelevant_sentence",
    name: "무관한 문장",
    nameEn: "Irrelevant Sentence",
    category: "objective_basic",
    questionTypeValue: "무관문장",
    stemTemplate: "다음 글에서 전체 흐름과 관계없는 문장은?",
    blockPattern: "stem → passage(en/ko, highlight:circle-number) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", highlights: [{ pattern: "[①②③④⑤]", style: "circle-number" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: 'Options: ["①","②","③","④","⑤"]',
    distractorStrategies: [],
    answerType: "objective",
    passageRule: 'passage contains 5 sentences numbered ①~⑤. One must be irrelevant. Options: ["①","②","③","④","⑤"]',
    notes: null
  },
  {
    id: "summary_completion",
    name: "요약문 완성",
    nameEn: "Summary Completion",
    category: "objective_basic",
    questionTypeValue: "요약문완성",
    stemTemplate: "다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A)와 (B)에 들어갈 말로 가장 적절한 것은?",
    blockPattern: 'stem → passage(en) → box(title:"요약문", (A)/(B) 빈칸 포함) → options(pair)',
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "box", title: "요약문" },
      { type: "options", style: "pair" }
    ],
    optionFormat: '"(A) enhance — (B) restrict" pair format.',
    distractorStrategies: [
      { name: "Half-Right", description: "(A)만 맞거나 (B)만 맞는 쌍" },
      { name: "Synonym Trap", description: "미묘한 의미 차이" },
      { name: "Reversed Pair", description: "방향 반대" },
      { name: "Scope Mismatch", description: "범위 불일치" }
    ],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "vocabulary_in_context",
    name: "어휘(문맥적 의미)",
    nameEn: "Vocabulary in Context",
    category: "objective_basic",
    questionTypeValue: "어휘추론",
    stemTemplate: '밑줄 친 "{word}"가 다음 글에서 의미하는 바로 가장 적절한 것은?',
    blockPattern: "stem → passage(en, highlight:underline) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", highlights: [{ pattern: "{word}", style: "underline" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "Single English words or short definition phrases.",
    distractorStrategies: [
      { name: "Dictionary Trap", description: "다른 사전적 의미" },
      { name: "Associated Concept", description: "연관되지만 동의어 아님" },
      { name: "Antonym Trap", description: "문맥상 반대" },
      { name: "Homograph Trap", description: "동형이의어" }
    ],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "implication",
    name: "함축 의미 추론",
    nameEn: "Implication Inference",
    category: "objective_basic",
    questionTypeValue: "함축추론",
    stemTemplate: "밑줄 친 부분이 다음 글에서 의미하는 바로 가장 적절한 것은?",
    blockPattern: "stem → passage(en, highlight:underline) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", highlights: [{ pattern: "{underlined_expression}", style: "underline" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "English sentences interpreting the underlined expression.",
    distractorStrategies: [
      { name: "Literal Reading", description: "비유적 표현 직역" },
      { name: "Over-interpretation", description: "지문 넘어선 확대 해석" },
      { name: "Partial Match", description: "일부만 맞는 해석" },
      { name: "Context Swap", description: "다른 맥락에서의 해석" }
    ],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "purpose",
    name: "글의 목적",
    nameEn: "Purpose of the Text",
    category: "objective_basic",
    questionTypeValue: "목적파악",
    stemTemplate: "다음 글의 목적으로 가장 적절한 것은?",
    blockPattern: "stem → passage(en) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: "Korean sentences describing purpose (~하려고, ~을 위해).",
    distractorStrategies: [],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "mood_tone",
    name: "심경/분위기",
    nameEn: "Mood / Tone Change",
    category: "objective_basic",
    questionTypeValue: "심경변화",
    stemTemplate: "다음 글에 드러난 'I'의 심경 변화로 가장 적절한 것은?",
    blockPattern: "stem → passage(en) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: 'English emotion pairs with →: "nervous and anxious → relieved and grateful"',
    distractorStrategies: [],
    answerType: "objective",
    passageRule: null,
    notes: null
  },

  // ━━━━━━━━━ 복합/특수형 ━━━━━━━━━
  {
    id: "complex_with_box",
    name: "복합지문 + 보기",
    nameEn: "Complex Passage + Box",
    category: "complex",
    questionTypeValue: "복합지문_보기형",
    stemTemplate: "(가)와 (나)를 바탕으로 <보기>를 이해한 내용으로 적절하지 않은 것은?",
    blockPattern: 'stem(공통) → passage(label:"(가)") → passage(label:"(나)") → stem(하위발문) → box(title:"<보기>") → options(numbered)',
    blockPatternParsed: [
      { type: "stem", note: "공통 지시문" },
      { type: "passage", label: "(가)" },
      { type: "passage", label: "(나)" },
      { type: "stem", note: "하위발문" },
      { type: "box", title: "<보기>" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: null,
    distractorStrategies: [],
    answerType: "objective",
    passageRule: null,
    notes: "stem 블록이 2회 등장. 첫 번째는 공통 지시문, 두 번째는 구체적 질문."
  },
  {
    id: "data_analysis",
    name: "자료 해석",
    nameEn: "Data Analysis",
    category: "complex",
    questionTypeValue: "자료해석",
    stemTemplate: "다음 자료에 대한 분석으로 옳은 것만을 <보기>에서 있는 대로 고른 것은?",
    blockPattern: 'stem → image(그래프/표) → passage(설명) → box(title:"<보기>", ㄱㄴㄷ) → options(lettered)',
    blockPatternParsed: [
      { type: "stem" },
      { type: "image" },
      { type: "passage" },
      { type: "box", title: "<보기>" },
      { type: "options", style: "lettered" }
    ],
    optionFormat: 'ㄱ,ㄴ,ㄷ combinations: "ㄱ", "ㄴ", "ㄱ,ㄴ", "ㄴ,ㄷ", "ㄱ,ㄴ,ㄷ"',
    distractorStrategies: [],
    answerType: "objective",
    passageRule: null,
    notes: null
  },
  {
    id: "set_type",
    name: "세트형 (1지문 다문항)",
    nameEn: "Set Type (Multi-Question)",
    category: "complex",
    questionTypeValue: "세트형",
    stemTemplate: "[41~42] 다음 글을 읽고 물음에 답하시오.",
    blockPattern: "stem(공통) → passage → stem(41번) → options(numbered) → stem(42번) → options(numbered)",
    blockPatternParsed: [
      { type: "stem", note: "공통" },
      { type: "passage", lang: "en" },
      { type: "stem", note: "41번" },
      { type: "options", style: "numbered" },
      { type: "stem", note: "42번" },
      { type: "options", style: "numbered" }
    ],
    optionFormat: null,
    distractorStrategies: [],
    answerType: "objective_set",
    passageRule: null,
    notes: "answer를 배열로 확장: [{ correctIndex, correctContent }, { correctIndex, correctContent }]"
  },

  // ━━━━━━━━━ 서술형 ━━━━━━━━━
  {
    id: "essay_short",
    name: "서술형 (단답)",
    nameEn: "Short Answer Essay",
    category: "essay",
    questionTypeValue: "서술형_단답",
    stemTemplate: "다음 글을 읽고 물음에 답하시오.",
    blockPattern: "stem → passage → input(short)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "input", inputType: "short" }
    ],
    optionFormat: null,
    distractorStrategies: [],
    answerType: "essay",
    passageRule: null,
    notes: "answer에 modelAnswer + rubric 포함. options 블록 없음."
  },
  {
    id: "essay_long",
    name: "서술형 (논술)",
    nameEn: "Extended Response Essay",
    category: "essay",
    questionTypeValue: "서술형_논술",
    stemTemplate: "다음 글을 읽고 물음에 답하시오.",
    blockPattern: 'stem → passage → given(label:"조건") → input(long, maxLength, lines)',
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en" },
      { type: "given", label: "조건" },
      { type: "input", inputType: "long" }
    ],
    optionFormat: null,
    distractorStrategies: [],
    answerType: "essay",
    passageRule: null,
    notes: "answer에 modelAnswer + rubric(채점기준 배열) 포함."
  },

  // ━━━━━━━━━ 어법 ━━━━━━━━━
  {
    id: "grammar",
    name: "어법 판단",
    nameEn: "Grammar Judgment",
    category: "grammar",
    questionTypeValue: "어법",
    stemTemplate: "다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
    blockPattern: "stem → passage(en, highlight:underline ①~⑤) → options(numbered)",
    blockPatternParsed: [
      { type: "stem" },
      { type: "passage", lang: "en", highlights: [{ pattern: "①~⑤ underlined grammar points", style: "underline" }] },
      { type: "options", style: "numbered" }
    ],
    optionFormat: 'Options: ["①","②","③","④","⑤"]',
    distractorStrategies: [],
    answerType: "objective",
    passageRule: 'passage에 ①~⑤로 표시된 5개 밑줄 표현 포함. 하나가 어법상 오류.',
    notes: null
  }
];

// [M12] Category translations moved to i18n.js (single source of truth)
// Category keys used: objective_basic, complex, essay, grammar

// Quick lookup map
export const QUESTION_TYPE_MAP = Object.fromEntries(
  QUESTION_TYPES.map(qt => [qt.id, qt])
);
