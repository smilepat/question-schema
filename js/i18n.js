// 다국어(한/영) UI 번역 데이터 및 유틸리티
// [H8] Safe localStorage wrapper
// [M12] Single source of truth for translations (no duplication with data files)

export function safeGetItem(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function safeSetItem(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

const TRANSLATIONS = {
  ko: {
    appTitle: "메타프롬프트 생성기 v3",
    appSubtitle: "영어 문항 유형을 선택하면 완전한 메타프롬프트를 생성합니다",
    searchPlaceholder: "문항 유형 검색...",
    difficultyLabel: "난이도",
    difficultyHigh: "상",
    difficultyMid: "중",
    difficultyLow: "하",
    flatCompatLabel: "플랫 호환 모드",
    flatCompatDesc: "Google Sheets / CSV 호환 필드 포함",
    generateBtn: "생성하기",
    copyBtn: "복사하기",
    copiedBtn: "복사됨!",
    downloadBtn: "다운로드",
    emptyStateTitle: "문항 유형을 선택하세요",
    emptyStateDesc: "왼쪽에서 문항 유형을 선택하고 '생성하기' 버튼을 클릭하면 메타프롬프트가 생성됩니다.",
    outputTitle: "생성된 메타프롬프트",
    categories: {
      objective_basic: "객관식 기본형",
      complex: "복합/특수형",
      essay: "서술형",
      grammar: "어법"
    },
    langToggle: "EN",
    promptInfo: "생성된 프롬프트를 ChatGPT, Claude 등에 붙여넣어 문항을 생성할 수 있습니다.",
    selectedType: "선택된 유형",
    noSelection: "선택 없음",
    blockPatternLabel: "블록 패턴",
    answerTypeLabel: "답안 유형",
    themeToggle: "다크모드",
    batchModeLabel: "일괄 생성 모드",
    batchModeDesc: "여러 유형을 선택하여 한꺼번에 생성",
    batchGenerateBtn: "일괄 생성",
    batchSelectedCount: "개 유형 선택됨",
    batchOutputTitle: "일괄 생성 결과",
    downloadAllBtn: "전체 다운로드",
    previewBtn: "블록 뷰",
    rawBtn: "원본 뷰",
    blockNames: {
      block1: "Block 1: 시스템 지시",
      block2: "Block 2: 입력 컨텍스트",
      block3: "Block 3: 태스크 설정",
      block4: "Block 4: 실행 프로토콜",
      block5: "Block 5: 출력 스키마",
      block6: "Block 6: 최종 트리거"
    },
    llm: {
      settingsTitle: "LLM API 설정",
      geminiTab: "Gemini",
      openaiTab: "OpenAI",
      azureTab: "Azure",
      apiKey: "API Key",
      model: "모델",
      endpoint: "Endpoint",
      deployment: "Deployment Name",
      testBtn: "테스트",
      saveBtn: "저장",
      closeBtn: "닫기",
      testing: "테스트 중...",
      testSuccess: "연결 성공",
      testFail: "연결 실패",
      sendBtn: "LLM 생성",
      sending: "생성 중...",
      resultTitle: "LLM 생성 결과",
      noApiKey: "API 키가 설정되지 않았습니다. ⚙ 버튼을 눌러 설정하세요.",
      noPrompt: "먼저 메타프롬프트를 생성하세요.",
      textInputLabel: "영어 지문 입력",
      textInputPlaceholder: "LLM에 보낼 영어 지문을 입력하세요... ({text} 자리에 들어갑니다)",
      generateWithLLM: "LLM 생성",
      copyResult: "결과 복사",
      copiedResult: "복사됨!",
      activeProvider: "활성 프로바이더",
      noActiveProvider: "설정된 프로바이더 없음"
    }
  },
  en: {
    appTitle: "Meta-Prompt Generator v3",
    appSubtitle: "Select an English test item type to generate a complete meta-prompt",
    searchPlaceholder: "Search question types...",
    difficultyLabel: "Difficulty",
    difficultyHigh: "High",
    difficultyMid: "Mid",
    difficultyLow: "Low",
    flatCompatLabel: "Flat Compatibility Mode",
    flatCompatDesc: "Include Google Sheets / CSV compatible fields",
    generateBtn: "Generate",
    copyBtn: "Copy",
    copiedBtn: "Copied!",
    downloadBtn: "Download",
    emptyStateTitle: "Select a Question Type",
    emptyStateDesc: "Choose a question type from the left panel and click 'Generate' to create a meta-prompt.",
    outputTitle: "Generated Meta-Prompt",
    categories: {
      objective_basic: "Objective (Basic)",
      complex: "Complex / Special",
      essay: "Essay",
      grammar: "Grammar"
    },
    langToggle: "KO",
    promptInfo: "Paste the generated prompt into ChatGPT, Claude, etc. to create test items.",
    selectedType: "Selected Type",
    noSelection: "None",
    blockPatternLabel: "Block Pattern",
    answerTypeLabel: "Answer Type",
    themeToggle: "Dark Mode",
    batchModeLabel: "Batch Generation Mode",
    batchModeDesc: "Select multiple types and generate all at once",
    batchGenerateBtn: "Generate All",
    batchSelectedCount: " types selected",
    batchOutputTitle: "Batch Generation Results",
    downloadAllBtn: "Download All",
    previewBtn: "Block View",
    rawBtn: "Raw View",
    blockNames: {
      block1: "Block 1: System Instruction",
      block2: "Block 2: Input Context",
      block3: "Block 3: Task Configuration",
      block4: "Block 4: Execution Protocol",
      block5: "Block 5: Output Schema",
      block6: "Block 6: Final Trigger"
    },
    llm: {
      settingsTitle: "LLM API Settings",
      geminiTab: "Gemini",
      openaiTab: "OpenAI",
      azureTab: "Azure",
      apiKey: "API Key",
      model: "Model",
      endpoint: "Endpoint",
      deployment: "Deployment Name",
      testBtn: "Test",
      saveBtn: "Save",
      closeBtn: "Close",
      testing: "Testing...",
      testSuccess: "Connection successful",
      testFail: "Connection failed",
      sendBtn: "Generate with LLM",
      sending: "Generating...",
      resultTitle: "LLM Generation Result",
      noApiKey: "No API key configured. Click the ⚙ button to set up.",
      noPrompt: "Generate a meta-prompt first.",
      textInputLabel: "English Passage Input",
      textInputPlaceholder: "Enter an English passage to send to the LLM... (replaces {text} placeholder)",
      generateWithLLM: "Generate with LLM",
      copyResult: "Copy Result",
      copiedResult: "Copied!",
      activeProvider: "Active Provider",
      noActiveProvider: "No provider configured"
    }
  }
};

let currentLang = safeGetItem("mpg-lang") || "ko";

export function t(key) {
  const keys = key.split(".");
  let value = TRANSLATIONS[currentLang];
  for (const k of keys) {
    if (value && typeof value === "object") {
      value = value[k];
    } else {
      return key;
    }
  }
  return value || key;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang;
  safeSetItem("mpg-lang", lang);
}

export function toggleLang() {
  const newLang = currentLang === "ko" ? "en" : "ko";
  setLang(newLang);
  return newLang;
}

// [M12] getTypeName uses question-type's own name/nameEn fields (single source)
export function getTypeName(questionType) {
  return currentLang === "ko" ? questionType.name : questionType.nameEn;
}

// [M15] Theme persistence
export function getSavedTheme() {
  return safeGetItem("mpg-theme") || "light";
}
