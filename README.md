# 메타프롬프트 생성기 v3 | Meta-Prompt Generator v3

영어 평가 문항 유형을 선택하면 Block-Based JSON Schema v3 기반의 완전한 메타프롬프트를 생성하는 웹 앱입니다.

Generate complete meta-prompts for English test item creation based on Block-Based JSON Schema v3.

## 사용법 | Usage

### 온라인
[**https://smilepat.github.io/question-schema/**](https://smilepat.github.io/question-schema/)

### 로컬 실행
```
# 빌드 불필요 — index.html을 브라우저에서 열거나:
npx serve .
# 또는
python -m http.server 8080
```

## 기능 | Features

| 기능 | 설명 |
|------|------|
| **17개 문항 유형** | 객관식 기본형 11종, 복합/특수형 3종, 서술형 2종, 어법 1종 |
| **6블록 아키텍처** | system_instruction → input_context → task_configuration → execution_protocol → output_schema → final_trigger |
| **난이도 설정** | 상 / 중 / 하 |
| **플랫 호환 모드** | Google Sheets / CSV 호환 `flat_compat` 필드 포함 |
| **일괄 생성** | 여러 유형을 선택하여 한꺼번에 생성 및 다운로드 |
| **블록 프리뷰** | 6개 블록을 접기/펼치기로 구조 확인 |
| **한/영 전환** | UI 언어 토글 (프롬프트 자체는 동일) |
| **다크 모드** | 라이트/다크 테마 전환 + 저장 |
| **키보드 내비게이션** | 방향키로 카드 탐색, Enter/Space로 선택, Esc로 검색 초기화 |

## 문항 유형 목록 | Question Types

### 객관식 기본형 (Objective — Basic)
| ID | 한국어 | English |
|----|--------|---------|
| `main_idea` | 주제/제목 추론 | Main Idea / Title Inference |
| `main_claim` | 요지/주장 파악 | Main Claim / Argument |
| `blank_inference` | 빈칸 추론 | Blank Inference |
| `order_sequencing` | 문장 순서 배열 | Sentence Order / Sequencing |
| `sentence_insertion` | 문장 삽입 | Sentence Insertion |
| `irrelevant_sentence` | 무관한 문장 | Irrelevant Sentence |
| `summary_completion` | 요약문 완성 | Summary Completion |
| `vocabulary_in_context` | 어휘(문맥적 의미) | Vocabulary in Context |
| `implication` | 함축 의미 추론 | Implication Inference |
| `purpose` | 글의 목적 | Purpose of the Text |
| `mood_tone` | 심경/분위기 | Mood / Tone Change |

### 복합/특수형 (Complex / Special)
| ID | 한국어 | English |
|----|--------|---------|
| `complex_with_box` | 복합지문 + 보기 | Complex Passage + Box |
| `data_analysis` | 자료 해석 | Data Analysis |
| `set_type` | 세트형 (1지문 다문항) | Set Type (Multi-Question) |

### 서술형 (Essay)
| ID | 한국어 | English |
|----|--------|---------|
| `essay_short` | 서술형 (단답) | Short Answer Essay |
| `essay_long` | 서술형 (논술) | Extended Response Essay |

### 어법 (Grammar)
| ID | 한국어 | English |
|----|--------|---------|
| `grammar` | 어법 판단 | Grammar Judgment |

## 생성된 프롬프트 활용법 | How to Use Generated Prompts

1. 문항 유형을 선택하고 **생성하기** 클릭
2. 생성된 메타프롬프트를 **복사**
3. ChatGPT, Claude 등 LLM에 붙여넣기
4. LLM이 요청할 `{text}` 자리에 영어 지문을 입력
5. Block-Based JSON v3 형식의 완성된 문항을 받음

## 기술 스택 | Tech Stack

- **No-build**: 순수 HTML + CSS + ES Modules
- **외부 의존성 없음** (Google Fonts CDN만 사용)
- **파일 구조**:
  ```
  index.html                    # 앱 진입점
  css/style.css                 # 전체 스타일
  js/
    app.js                      # 초기화
    i18n.js                     # 한/영 번역
    clipboard.js                # 복사/다운로드
    prompt-assembler.js         # 프롬프트 조립 엔진
    ui-controller.js            # UI 렌더링 및 이벤트
    data/
      question-types.js         # 17개 문항 유형
      block-types.js            # 8개 블록 스키마
      architecture-blocks.js    # 6블록 조립 함수
      flat-compat.js            # 플랫 호환 레이어
  test/
    test-all.mjs                # 842개 테스트
    test-usage-examples.mjs     # XML 7개 사용 예시 검증
  ```

## 테스트 | Tests

```bash
node test/test-all.mjs              # 842 assertions
node test/test-usage-examples.mjs   # 72 assertions (7 XML examples)
```

## 라이선스 | License

이 프로젝트의 소스 코드는 자유롭게 사용할 수 있습니다.
`question-schema.xml`은 교육 평가 목적으로 작성되었습니다.
