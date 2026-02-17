// 8개 블록 타입 스키마 - question-schema.xml <block_types>에서 추출

export const BLOCK_TYPE_SCHEMAS = {
  stem: {
    type: "stem",
    requiredFields: ["content"],
    optionalFields: ["number", "points"],
    description: '문제(발문). "다음 글의 빈칸에 들어갈 말로..."',
    schema: `{
  "type": "stem",
  "content": "string (Korean question prompt)",
  "number": "number? (문항 번호)",
  "points": "number? (배점)"
}`
  },

  passage: {
    type: "passage",
    requiredFields: ["content"],
    optionalFields: ["label", "lang", "highlights"],
    description: "지문. 복수 가능. label로 (가)/(나), lang으로 ko/en 구분.",
    schema: `{
  "type": "passage",
  "content": "string (지문 텍스트)",
  "label": "string? (e.g., '(가)', '(나)', '주어진 글')",
  "lang": "'ko' | 'en'?",
  "highlights": [
    {
      "pattern": "string (regex or literal)",
      "style": "'underline' | 'blank' | 'circle-number' | 'bracket-label' | 'bold' | 'highlight'"
    }
  ]
}`
  },

  box: {
    type: "box",
    requiredFields: ["content"],
    optionalFields: ["title", "style"],
    description: "보기 박스. <보기>, 조건, 참고 자료 등.",
    schema: `{
  "type": "box",
  "content": "string",
  "title": "string? (e.g., '<보기>', '요약문')",
  "style": "'default' | 'condition' | 'example' | 'reference'?"
}`
  },

  options: {
    type: "options",
    requiredFields: ["style", "items"],
    optionalFields: ["columns"],
    description: "선택지. style이 렌더링 방식 결정.",
    schema: `{
  "type": "options",
  "style": "'numbered' | 'lettered' | 'sequence' | 'pair' | 'grid'",
  "items": ["string (each option text)"],
  "columns": "number?"
}`,
    styleGuide: `- numbered: ①②③④⑤ (일반 5지선다)
- lettered: ㄱ,ㄴ,ㄷ 조합형 ("ㄱ", "ㄴ", "ㄱ,ㄴ", "ㄴ,ㄷ", "ㄱ,ㄴ,ㄷ")
- sequence: 순서 조합 ("(A)-(C)-(B)")
- pair: (A)-(B) 쌍 ("(A) enhance — (B) restrict")
- grid: 2차원 표 형태`
  },

  input: {
    type: "input",
    requiredFields: ["prompt", "inputType"],
    optionalFields: ["maxLength", "lines"],
    description: "서술형/단답형 입력란. options 블록 대신 사용.",
    schema: `{
  "type": "input",
  "prompt": "string (입력 안내문)",
  "inputType": "'short' | 'long' | 'math'",
  "maxLength": "number?",
  "lines": "number?"
}`
  },

  image: {
    type: "image",
    requiredFields: ["src", "alt"],
    optionalFields: ["caption", "width"],
    description: "이미지, 그래프, 표 등 시각 자료.",
    schema: `{
  "type": "image",
  "src": "string (image URL or path)",
  "alt": "string (설명)",
  "caption": "string?",
  "width": "string?"
}`
  },

  given: {
    type: "given",
    requiredFields: ["content"],
    optionalFields: ["label"],
    description: "주어진 문장, 전제 조건 등.",
    schema: `{
  "type": "given",
  "content": "string",
  "label": "string? (e.g., '주어진 문장', '조건')"
}`
  },

  divider: {
    type: "divider",
    requiredFields: [],
    optionalFields: [],
    description: "구분선.",
    schema: `{ "type": "divider" }`
  }
};

// Core JSON structure schema
export const CORE_STRUCTURE_SCHEMA = `{
  "type": "object",
  "required": ["question_type", "blocks", "answer", "explanation"],
  "properties": {
    "question_type": {
      "type": "string",
      "description": "문항 유형 라벨 (e.g., 빈칸추론, 복합지문_보기형, 서술형)"
    },
    "difficulty": {
      "type": "string",
      "enum": ["상", "중", "하"]
    },
    "points": {
      "type": "number",
      "description": "배점"
    },
    "blocks": {
      "type": "array",
      "description": "문항 구성 블록 배열. 순서 = 렌더링 순서.",
      "items": { "$ref": "#/$defs/Block" }
    },
    "answer": { "$ref": "#/$defs/Answer" },
    "explanation": { "$ref": "#/$defs/Explanation" }
  }
}`;

// Answer schemas by type
export const ANSWER_SCHEMAS = {
  objective: `{
  "correctIndex": "integer (1-5, 정답 번호)",
  "correctContent": "string (정답 텍스트, must EXACTLY match options.items[correctIndex-1])"
}`,
  essay: `{
  "modelAnswer": "string (모범 답안)",
  "rubric": [
    {
      "criterion": "string (채점 기준)",
      "points": "number (배점)",
      "keywords": ["string (핵심 키워드)"]
    }
  ]
}`,
  objective_set: `[
  { "correctIndex": "integer", "correctContent": "string" },
  { "correctIndex": "integer", "correctContent": "string" }
]`
};

// Explanation schema
export const EXPLANATION_SCHEMA = `{
  "general": "string (전체 해설, 한국어, 필수)",
  "optionAnalysis": "string? (①~⑤ 마커로 선택지 분석, 객관식일 때)",
  "keySentence": "string? (정답 근거 문장)",
  "translation": "string? (영어 지문 번역)",
  "vocabulary": "[{ word, meaning, example }]? (핵심 어휘)"
}`;
