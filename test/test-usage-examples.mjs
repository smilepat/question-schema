// Usage Examples Validation - tests against XML's 7 <usage_examples>
// Run: node test/test-usage-examples.mjs

import { QUESTION_TYPES, QUESTION_TYPE_MAP } from '../js/data/question-types.js';
import { assembleMetaPrompt } from '../js/prompt-assembler.js';

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, label) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push(label);
    console.error(`  FAIL: ${label}`);
  }
}

function section(name) {
  console.log(`\n=== ${name} ===`);
}

// ── Example 1: 빈칸 추론 ──
section("Example 1: 빈칸 추론 → blank_inference");
{
  const qt = QUESTION_TYPE_MAP["blank_inference"];
  assert(qt !== undefined, "Matches: blank_inference");
  assert(qt.blockPattern === "stem → passage(en, highlight:blank) → options(numbered)",
    "block_pattern matches");

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // passage_rule enforced: ________ required with blank highlight
  assert(p.includes("________"), "passage_rule: ________ mentioned");
  assert(p.includes("blank"), "passage_rule: blank highlight mentioned");

  // Distractor strategies
  assert(p.includes("Surface Association"), "Distractor: Surface Association");
  assert(p.includes("Opposite Direction"), "Distractor: Opposite Direction");
  assert(p.includes("Partial Fit"), "Distractor: Partial Fit");
  assert(p.includes("Over-inference"), "Distractor: Over-inference");

  // answer_type
  assert(qt.answerType === "objective", "answer_type: objective");
  assert(p.includes("Answer Format (objective)"), "Prompt shows objective answer format");
}

// ── Example 2: 국어 복합지문 보기 문항 ──
section("Example 2: 국어 복합지문 보기 → complex_with_box");
{
  const qt = QUESTION_TYPE_MAP["complex_with_box"];
  assert(qt !== undefined, "Matches: complex_with_box");

  // block_pattern check
  assert(qt.blockPattern.includes("stem") && qt.blockPattern.includes("passage") && qt.blockPattern.includes("box") && qt.blockPattern.includes("options"),
    "block_pattern has stem, passage, box, options");

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // input_context includes text_a, text_b placeholders
  assert(p.includes("<text_a>"), "input_context has text_a");
  assert(p.includes("<text_b>"), "input_context has text_b");

  // stem appears TWICE in blocks
  const stemCount = qt.blockPatternParsed.filter(b => b.type === "stem").length;
  assert(stemCount === 2, `stem appears TWICE in blockPattern (got ${stemCount})`);
  assert(p.includes("MULTI-STEM NOTE"), "MULTI-STEM NOTE present for dual stems");

  // Passages have (가) and (나) labels
  assert(qt.blockPatternParsed.some(b => b.label === "(가)"), 'passage(가) in blockPattern');
  assert(qt.blockPatternParsed.some(b => b.label === "(나)"), 'passage(나) in blockPattern');
  assert(p.includes("(가)"), "Prompt mentions passage (가)");
  assert(p.includes("(나)"), "Prompt mentions passage (나)");
}

// ── Example 3: 서술형 문항 만들어줘 ──
section("Example 3: 서술형 → essay_long");
{
  const qt = QUESTION_TYPE_MAP["essay_long"];
  assert(qt !== undefined, "Matches: essay_long");

  // block_pattern
  assert(qt.blockPattern.includes("stem"), "has stem");
  assert(qt.blockPattern.includes("passage"), "has passage");
  assert(qt.blockPattern.includes("given"), "has given(조건)");
  assert(qt.blockPattern.includes("input(long"), "has input(long)");

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // NO options block
  const hasOptions = qt.blockPatternParsed.some(b => b.type === "options");
  assert(!hasOptions, "NO options block in blockPattern");
  assert(p.includes("NO options block"), "Prompt says NO options block");

  // answer: modelAnswer + rubric (not correctIndex)
  assert(p.includes("modelAnswer"), "answer has modelAnswer");
  assert(p.includes("rubric"), "answer has rubric");
  assert(p.includes("Answer Format (essay)"), "Uses essay answer format");

  // step_2 uses essay branch
  assert(p.includes("Conditions"), "step_2 mentions Conditions (essay branch)");
  assert(p.includes("Model Answer"), "step_2 mentions Model Answer (essay branch)");
  assert(p.includes("Rubric"), "step_2 mentions Rubric (essay branch)");

  // step_3 includes rubric validation
  assert(p.includes("ESSAY-SPECIFIC CHECKS"), "step_3 has ESSAY-SPECIFIC CHECKS");
  assert(p.includes("rubric cover all scoring dimensions"), "step_3 validates rubric completeness");
}

// ── Example 4: 자료 해석 ㄱㄴㄷ 보기형 ──
section("Example 4: 자료 해석 → data_analysis");
{
  const qt = QUESTION_TYPE_MAP["data_analysis"];
  assert(qt !== undefined, "Matches: data_analysis");

  // block_pattern: stem → image → passage → box(보기,ㄱㄴㄷ) → options(lettered)
  const types = qt.blockPatternParsed.map(b => b.type);
  assert(types.includes("stem"), "has stem block");
  assert(types.includes("image"), "has image block");
  assert(types.includes("passage"), "has passage block");
  assert(types.includes("box"), "has box block");
  assert(types.includes("options"), "has options block");

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // options.style = "lettered"
  const optBlock = qt.blockPatternParsed.find(b => b.type === "options");
  assert(optBlock.style === "lettered", 'options.style = "lettered"');
  assert(p.includes('style="lettered"'), 'Prompt indicates active style="lettered"');

  // items format: ㄱ,ㄴ combinations
  assert(qt.optionFormat.includes("ㄱ"), "optionFormat mentions ㄱ");
  assert(qt.optionFormat.includes("ㄴ"), "optionFormat mentions ㄴ");
  assert(qt.optionFormat.includes("ㄷ"), "optionFormat mentions ㄷ");

  // image block schema included
  assert(p.includes("Block: image"), "Block 5 includes image block schema");
  assert(p.includes('"src"'), "image schema has src");
  assert(p.includes('"alt"'), "image schema has alt");
}

// ── Example 5: 세트형 41~42번 ──
section("Example 5: 세트형 → set_type");
{
  const qt = QUESTION_TYPE_MAP["set_type"];
  assert(qt !== undefined, "Matches: set_type");

  // block_pattern: stem(공통) → passage → stem(41) → options → stem(42) → options
  const stemBlocks = qt.blockPatternParsed.filter(b => b.type === "stem");
  const optBlocks = qt.blockPatternParsed.filter(b => b.type === "options");
  assert(stemBlocks.length === 3, `3 stem blocks (shared + 41 + 42), got ${stemBlocks.length}`);
  assert(optBlocks.length === 2, `2 options blocks (41 + 42), got ${optBlocks.length}`);

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // answer becomes ARRAY of 2 answer objects
  assert(qt.answerType === "objective_set", "answerType is objective_set");
  assert(p.includes("answer must be an ARRAY"), "Validation: answer is ARRAY");
  assert(p.includes("Sub-question #1"), "step_2 has Sub-question #1");
  assert(p.includes("Sub-question #2"), "step_2 has Sub-question #2");

  // explanation covers both questions
  assert(p.includes("Explanation must cover BOTH"), "Explanation covers both sub-questions");
}

// ── Example 6: 어법 문항 ──
section("Example 6: 어법 → grammar");
{
  const qt = QUESTION_TYPE_MAP["grammar"];
  assert(qt !== undefined, "Matches: grammar");

  // block_pattern
  assert(qt.blockPattern.includes("highlight:underline"), "block_pattern has underline highlight");
  assert(qt.blockPattern.includes("①~⑤"), "block_pattern mentions ①~⑤");

  const p = assembleMetaPrompt(qt, { difficulty: "중" });

  // passage has 5 underlined grammar points
  assert(qt.passageRule.includes("①~⑤"), "passageRule mentions ①~⑤");
  assert(p.includes("①~⑤"), "Prompt mentions ①~⑤ underlined points");

  // options format
  assert(qt.optionFormat.includes("①"), "optionFormat mentions ①");
}

// ── Example 7: 빈칸 추론 + 시트용 (flat compat) ──
section("Example 7: 빈칸 추론 + flat compat");
{
  const qt = QUESTION_TYPE_MAP["blank_inference"];

  // Without flat
  const pNoFlat = assembleMetaPrompt(qt, { difficulty: "중", flatCompat: false });
  assert(!pNoFlat.includes("flat_compat"), "Without flat: no flat_compat section");

  // With flat (시트용 trigger)
  const pFlat = assembleMetaPrompt(qt, { difficulty: "중", flatCompat: true });
  assert(pFlat.includes("flat_compat"), "With flat: has flat_compat field");
  assert(pFlat.includes("FLAT COMPATIBILITY"), "With flat: has FLAT COMPATIBILITY section");
  assert(pFlat.includes("option_1"), "With flat: has option_1 field");
  assert(pFlat.includes("option_5"), "With flat: has option_5 field");
  assert(pFlat.includes("correct_option_content"), "With flat: has correct_option_content");
  assert(pFlat.includes("correct_option_index"), "With flat: has correct_option_index");

  // Same base content as example 1
  assert(pFlat.includes("Surface Association"), "Same distractor strategies as example 1");
  assert(pFlat.includes("________"), "Same passage rule as example 1");
}

// ── Summary ──
console.log(`\n${"═".repeat(50)}`);
console.log(`USAGE EXAMPLES: ${passed} passed, ${failed} failed`);
if (failures.length > 0) {
  console.log(`\nFailed tests:`);
  for (const f of failures) {
    console.log(`  - ${f}`);
  }
}
console.log(`${"═".repeat(50)}`);

process.exit(failed > 0 ? 1 : 0);
