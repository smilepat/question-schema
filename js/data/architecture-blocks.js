// 6개 아키텍처 블록 템플릿 - question-schema.xml <architecture_blueprint>에서 추출

// Mapping question type IDs to exam context descriptions
const EXAM_CONTEXT_MAP = {
  main_idea: "CSAT-style English topic/title inference",
  main_claim: "CSAT-style English main claim/argument identification",
  blank_inference: "CSAT-style English blank inference",
  order_sequencing: "CSAT-style English sentence ordering",
  sentence_insertion: "CSAT-style English sentence insertion",
  irrelevant_sentence: "CSAT-style English irrelevant sentence identification",
  summary_completion: "CSAT-style English summary completion",
  vocabulary_in_context: "CSAT-style English vocabulary in context",
  implication: "CSAT-style English implication inference",
  purpose: "CSAT-style English purpose identification",
  mood_tone: "CSAT-style English mood/tone analysis",
  complex_with_box: "Korean educational complex-passage with box-type analysis",
  data_analysis: "Korean educational data analysis with ㄱㄴㄷ options",
  set_type: "CSAT-style multi-question set format",
  essay_short: "Korean English education short-answer assessment",
  essay_long: "Korean English education extended-response assessment",
  grammar: "CSAT-style English grammar judgment"
};

// Mapping answer types to question format descriptions
const QUESTION_FORMAT_MAP = {
  objective: "multiple-choice question with 5 options",
  essay: "essay/constructed-response question",
  objective_set: "multi-question set with shared passage"
};

// ── Block 1: System Instruction ──
export function assembleBlock1(questionType) {
  const examContext = EXAM_CONTEXT_MAP[questionType.id] || "Korean educational English assessment";
  const questionFormat = QUESTION_FORMAT_MAP[questionType.answerType] || "structured question";

  return `You are an expert **Bilingual Educational Content Architect** specializing in ${examContext}.
Your goal is to create a high-quality, logically rigorous ${questionFormat} based on the provided text.
You must think step-by-step, acting as both a "Content Creator" and a "Logical Critic" before generating the final JSON output.
The output MUST use the Block-Based JSON Schema v3 with a blocks[] array.`;
}

// ── Block 2: Input Context ──
export function assembleBlock2(questionType) {
  let content = `<input_context>\n  <text>{text}</text>`;

  // Type-specific additions
  const additions = {
    complex_with_box: `\n  <text_a>{text_a}</text_a>\n  <text_b>{text_b}</text_b>`,
    sentence_insertion: `\n  <given_sentence>{sentence}</given_sentence>`,
    summary_completion: `\n  <summary>{summary}</summary>`,
    data_analysis: `\n  <image_description>{description}</image_description>`,
    essay_short: `\n  <conditions>{conditions}</conditions>`,
    essay_long: `\n  <conditions>{conditions}</conditions>`
  };

  if (additions[questionType.id]) {
    content += additions[questionType.id];
  }

  content += `\n</input_context>`;
  return content;
}

// ── Block 3: Task Configuration ──
export function assembleBlock3(questionType, difficulty = "중") {
  return `<task_configuration>
  <output_format>Block-Based JSON v3</output_format>
  <difficulty>${difficulty}</difficulty>
  <question_type>${questionType.questionTypeValue}</question_type>
  <answer_type>${questionType.answerType}</answer_type>
  <block_pattern>${questionType.blockPattern}</block_pattern>
</task_configuration>`;
}

// ── Block 4: Execution Protocol ──
export function assembleBlock4(questionType) {
  const step1 = buildStep1(questionType);
  const step2 = buildStep2(questionType);
  const step3 = buildStep3(questionType);

  return `<execution_protocol>

${step1}

${step2}

${step3}

</execution_protocol>`;
}

function buildStep1(questionType) {
  return `  <step_1 name="analysis_and_retrieval">
    1. Deep Reading — core theme, logical flow, argument structure
    2. Evidence Extraction — specific sentences/keywords as proof
    3. Misconception Mapping — predict 3+ common student errors
    4. Block Planning — determine which blocks are needed and their order:
       "${questionType.blockPattern}"
  </step_1>`;
}

function buildStep2(questionType) {
  if (questionType.answerType === "objective_set") {
    return buildSetStep2(questionType);
  } else if (questionType.answerType === "objective") {
    return buildObjectiveStep2(questionType);
  } else if (questionType.answerType === "essay") {
    return buildEssayStep2(questionType);
  }
  return buildObjectiveStep2(questionType);
}

function buildObjectiveStep2(questionType) {
  const distractorSection = buildDistractorSection(questionType);
  const passageRuleSection = questionType.passageRule
    ? `\n       Passage rule: ${questionType.passageRule}` : "";
  const optionFormatSection = questionType.optionFormat
    ? `\n       Option format: ${questionType.optionFormat}` : "";

  // [C5] Multi-stem guidance for complex_with_box
  let multiStemNote = "";
  if (questionType.id === "complex_with_box") {
    multiStemNote = `\n\n    MULTI-STEM NOTE:
    - This type requires TWO stem blocks in the blocks[] array.
    - First stem: 공통 지시문 (shared instruction for both passages)
    - Second stem: 하위발문 (specific question about the <보기> box)
    - Passages MUST have labels: first passage label="(가)", second passage label="(나)"`;
  }

  return `  <step_2 name="question_construction">
    1. Stem — Korean question stem: "${questionType.stemTemplate}"
    2. Correct Answer — paraphrase or logical inference of evidence${distractorSection}
    4. Random Placement — assign correct answer to random position 1-5
    5. Block Assembly — construct each block matching pattern: ${questionType.blockPattern}${optionFormatSection}${passageRuleSection}${multiStemNote}
  </step_2>`;
}

function buildSetStep2(questionType) {
  const distractorSection = buildDistractorSection(questionType);

  return `  <step_2 name="question_construction">
    SET TYPE CONSTRUCTION:
    1. Common Stem — shared instruction: "${questionType.stemTemplate}"
    2. Passage — single shared passage for all sub-questions
    3. Sub-question #1:
       a. Stem — specific question for sub-question 41
       b. Correct Answer — derivable from the passage
       c. Distractor Engineering — 4 wrong options per sub-question
       d. Random Placement — assign correct answer to random position 1-5
    4. Sub-question #2:
       a. Stem — specific question for sub-question 42
       b. Correct Answer — different aspect of the passage
       c. Distractor Engineering — 4 wrong options per sub-question
       d. Random Placement — assign correct answer to random position 1-5
    5. Block Assembly — blocks[] pattern: ${questionType.blockPattern}
       Answer MUST be an ARRAY: [{ correctIndex, correctContent }, { correctIndex, correctContent }]
       Explanation must cover BOTH sub-questions.${distractorSection}
  </step_2>`;
}

function buildDistractorSection(questionType) {
  if (questionType.distractorStrategies.length > 0) {
    const strategies = questionType.distractorStrategies
      .map(d => `         - ${d.name}: ${d.description}`)
      .join("\n");
    return `\n    3. Distractor Engineering — 4 wrong options using these TYPE-SPECIFIC strategies:\n${strategies}`;
  }
  return `\n    3. Distractor Engineering — 4 wrong options that are plausible but clearly incorrect based on the text`;
}

function buildEssayStep2(questionType) {
  return `  <step_2 name="question_construction">
    1. Stem — Korean question stem: "${questionType.stemTemplate}"
    2. Conditions — given block with writing requirements (if applicable)
    3. Model Answer — comprehensive response meeting all conditions
    4. Rubric — scoring criteria with point allocation and keywords
    5. Block Assembly — construct blocks matching pattern: ${questionType.blockPattern}
       NO options block — use input block instead.
       ${questionType.notes || ""}
  </step_2>`;
}

function buildStep3(questionType) {
  let typeSpecificChecks = "";

  if (questionType.answerType === "objective" || questionType.answerType === "objective_set") {
    typeSpecificChecks = `
    OBJECTIVE-SPECIFIC CHECKS:
    4. Derivability: Is the correct answer strictly derivable from the passage?
    5. Distractor Validity: Is each wrong option clearly wrong per the text?
    6. Answer Consistency: correctContent exactly matches items[correctIndex-1]?
    7. Option Balance: All options similar length and structure?
    8. optionAnalysis uses ①②③④⑤ markers for all options?`;
  }

  if (questionType.answerType === "essay") {
    typeSpecificChecks = `
    ESSAY-SPECIFIC CHECKS:
    4. Does modelAnswer satisfy all conditions in the given block?
    5. Does rubric cover all scoring dimensions with point totals matching overall points?
    6. Are rubric keywords actually present in modelAnswer?`;
  }

  if (questionType.answerType === "objective_set") {
    typeSpecificChecks += `
    SET-SPECIFIC CHECKS:
    9. Answer is an array with one entry per sub-question?
    10. Each sub-question has its own stem and options blocks?`;
  }

  let passageChecks = "";
  if (questionType.passageRule) {
    passageChecks = `
    PASSAGE-SPECIFIC CHECKS:
    - ${questionType.passageRule}`;
  }

  return `  <step_3 name="reflexion_and_validation">
    UNIVERSAL CHECKS:
    1. Block Integrity: Does block order match the type's block_pattern?
    2. Schema Compliance: Does every block have all required fields?
    3. Language Check: stem/explanation in Korean, passage content per lang field?
${typeSpecificChecks}

    PASSAGE CHECKS:
    11. Highlights array matches the content (blank exists if blank highlight declared)?
    12. Labels are correct ((가)/(나), (A)/(B)/(C), etc.)?${passageChecks}
  </step_3>`;
}

// ── Block 5: Output Schema ──
// Moved here from prompt-assembler.js for consistency [C3]
import {
  BLOCK_TYPE_SCHEMAS,
  CORE_STRUCTURE_SCHEMA,
  ANSWER_SCHEMAS,
  EXPLANATION_SCHEMA
} from './block-types.js';

import { FLAT_COMPAT_SCHEMA, FLAT_COMPAT_INSTRUCTION } from './flat-compat.js';

export function assembleBlock5(questionType, includeFlatCompat) {
  // Determine which block types are used by this question type
  const usedTypes = new Set();
  for (const block of questionType.blockPatternParsed) {
    if (block.type) usedTypes.add(block.type);
  }

  // Build block type schemas section
  const blockSchemas = [...usedTypes]
    .filter(t => BLOCK_TYPE_SCHEMAS[t])
    .map(t => {
      const schema = BLOCK_TYPE_SCHEMAS[t];
      return `  <!-- Block: ${t} -->\n  ${schema.schema}`;
    })
    .join("\n\n");

  // Select appropriate answer schema
  const answerSchema = ANSWER_SCHEMAS[questionType.answerType] || ANSWER_SCHEMAS.objective;

  // Build type-specific validation rules
  const validationRules = buildValidationRules(questionType);

  // Flat compat section
  let flatSection = "";
  if (includeFlatCompat) {
    flatSection = `\n\n  <!-- FLAT COMPATIBILITY (v2) -->\n  ${FLAT_COMPAT_INSTRUCTION}\n${FLAT_COMPAT_SCHEMA}`;
  }

  // [H10] Options style guide — include full guide when options block is used
  let optionsStyleGuide = "";
  if (usedTypes.has("options")) {
    const activeStyle = questionType.blockPatternParsed.find(b => b.type === "options")?.style;
    optionsStyleGuide = `\n\n  Options style guide:
  - numbered: ①②③④⑤ (일반 5지선다)
  - lettered: ㄱ,ㄴ,ㄷ 조합형 ("ㄱ", "ㄴ", "ㄱ,ㄴ", "ㄴ,ㄷ", "ㄱ,ㄴ,ㄷ")
  - sequence: 순서 조합 ("(A)-(C)-(B)", "(B)-(A)-(C)", etc.)
  - pair: (A)-(B) 쌍 ("(A) enhance — (B) restrict")
  - grid: 2차원 표 형태`;
    if (activeStyle) {
      optionsStyleGuide += `\n  >> This question type uses style="${activeStyle}"`;
    }
  }

  return `<output_schema>
You must output ONLY a valid JSON object. No markdown code blocks, no preamble.

Core Structure:
${CORE_STRUCTURE_SCHEMA}

Applicable Block Types:
${blockSchemas}

Answer Format (${questionType.answerType}):
${answerSchema}

Explanation Format:
${EXPLANATION_SCHEMA}${optionsStyleGuide}

CRITICAL VALIDATION:
${validationRules}${flatSection}
</output_schema>`;
}

function buildValidationRules(questionType) {
  const rules = [
    `- blocks[] array must follow this exact pattern: ${questionType.blockPattern}`,
    `- Each block must have 'type' as first field`,
  ];

  if (questionType.answerType === "objective") {
    rules.push(
      `- answer.correctContent must EXACTLY match blocks[options].items[correctIndex-1]`,
      `- explanation.optionAnalysis must use ①②③④⑤ markers for all 5 options`
    );
  } else if (questionType.answerType === "essay") {
    rules.push(
      `- answer.rubric points must sum to the question's total points`,
      `- answer.modelAnswer must satisfy all conditions specified in the given/input block`,
      `- No options block should be present — use input block instead`
    );
  } else if (questionType.answerType === "objective_set") {
    rules.push(
      `- answer must be an ARRAY with one entry per sub-question`,
      `- Each answer entry: { correctIndex, correctContent }`,
      `- Each sub-question must have its own stem + options blocks`
    );
  }

  rules.push(
    `- explanation.general and explanation.optionAnalysis must be in Korean`,
    `- All passage highlights must correspond to actual content in the passage`
  );

  if (questionType.passageRule) {
    rules.push(`- Passage constraint: ${questionType.passageRule}`);
  }
  if (questionType.optionFormat) {
    rules.push(`- Option format: ${questionType.optionFormat}`);
  }
  if (questionType.notes) {
    rules.push(`- Note: ${questionType.notes}`);
  }

  return rules.join("\n");
}

// ── Block 6: Final Trigger ──
export function assembleBlock6() {
  return `Analyze the \`<input_context>\` following the \`<execution_protocol>\`.
Construct the blocks[] array in the order specified by \`<task_configuration>\`.
Generate the result strictly conforming to the Block-Based JSON v3 schema.`;
}
