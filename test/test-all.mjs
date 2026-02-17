// Comprehensive test suite for Meta-Prompt Generator v3
// Run: node test/test-all.mjs

import { QUESTION_TYPES, QUESTION_TYPE_MAP } from '../js/data/question-types.js';
import { BLOCK_TYPE_SCHEMAS, CORE_STRUCTURE_SCHEMA, ANSWER_SCHEMAS, EXPLANATION_SCHEMA } from '../js/data/block-types.js';
import { FLAT_COMPAT_SCHEMA, FLAT_COMPAT_INSTRUCTION } from '../js/data/flat-compat.js';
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

// ── 1. Data Integrity ──
section("1. Data Integrity");

assert(QUESTION_TYPES.length === 17, "Exactly 17 question types");
assert(Object.keys(QUESTION_TYPE_MAP).length === 17, "QUESTION_TYPE_MAP has 17 entries");

const expectedIds = [
  "main_idea", "main_claim", "blank_inference", "order_sequencing",
  "sentence_insertion", "irrelevant_sentence", "summary_completion",
  "vocabulary_in_context", "implication", "purpose", "mood_tone",
  "complex_with_box", "data_analysis", "set_type",
  "essay_short", "essay_long", "grammar"
];
for (const id of expectedIds) {
  assert(QUESTION_TYPE_MAP[id], `Type "${id}" exists in QUESTION_TYPE_MAP`);
}

// Check required fields on all types
for (const qt of QUESTION_TYPES) {
  assert(qt.id && typeof qt.id === "string", `${qt.id}: has string id`);
  assert(qt.name && typeof qt.name === "string", `${qt.id}: has Korean name`);
  assert(qt.nameEn && typeof qt.nameEn === "string", `${qt.id}: has English name`);
  assert(["objective_basic", "complex", "essay", "grammar"].includes(qt.category), `${qt.id}: valid category "${qt.category}"`);
  assert(qt.questionTypeValue, `${qt.id}: has questionTypeValue`);
  assert(qt.stemTemplate, `${qt.id}: has stemTemplate`);
  assert(qt.blockPattern, `${qt.id}: has blockPattern`);
  assert(Array.isArray(qt.blockPatternParsed) && qt.blockPatternParsed.length > 0, `${qt.id}: has non-empty blockPatternParsed`);
  assert(Array.isArray(qt.distractorStrategies), `${qt.id}: distractorStrategies is array`);
  assert(["objective", "essay", "objective_set"].includes(qt.answerType), `${qt.id}: valid answerType "${qt.answerType}"`);
}

// Check category distribution
const catCounts = {};
for (const qt of QUESTION_TYPES) {
  catCounts[qt.category] = (catCounts[qt.category] || 0) + 1;
}
assert(catCounts.objective_basic === 11, `11 objective_basic types (got ${catCounts.objective_basic})`);
assert(catCounts.complex === 3, `3 complex types (got ${catCounts.complex})`);
assert(catCounts.essay === 2, `2 essay types (got ${catCounts.essay})`);
assert(catCounts.grammar === 1, `1 grammar type (got ${catCounts.grammar})`);

// ── 2. Block Type Schemas ──
section("2. Block Type Schema Integrity");

const expectedBlockTypes = ["stem", "passage", "box", "options", "input", "image", "given", "divider"];
for (const bt of expectedBlockTypes) {
  assert(BLOCK_TYPE_SCHEMAS[bt], `Block type "${bt}" exists`);
  assert(BLOCK_TYPE_SCHEMAS[bt].schema, `Block type "${bt}" has schema string`);
  assert(BLOCK_TYPE_SCHEMAS[bt].type === bt, `Block type "${bt}" has matching type field`);
}

assert(CORE_STRUCTURE_SCHEMA.includes("question_type"), "Core schema mentions question_type");
assert(CORE_STRUCTURE_SCHEMA.includes("blocks"), "Core schema mentions blocks");
assert(CORE_STRUCTURE_SCHEMA.includes("answer"), "Core schema mentions answer");
assert(CORE_STRUCTURE_SCHEMA.includes("explanation"), "Core schema mentions explanation");

assert(ANSWER_SCHEMAS.objective.includes("correctIndex"), "Objective answer has correctIndex");
assert(ANSWER_SCHEMAS.essay.includes("modelAnswer"), "Essay answer has modelAnswer");
assert(ANSWER_SCHEMAS.essay.includes("rubric"), "Essay answer has rubric");
assert(ANSWER_SCHEMAS.objective_set.includes("correctIndex"), "Set answer has correctIndex");

assert(EXPLANATION_SCHEMA.includes("general"), "Explanation has general");
assert(EXPLANATION_SCHEMA.includes("optionAnalysis"), "Explanation has optionAnalysis");

// ── 3. Block Pattern → Schema Coverage ──
section("3. Block Pattern Coverage");

for (const qt of QUESTION_TYPES) {
  for (const block of qt.blockPatternParsed) {
    assert(
      BLOCK_TYPE_SCHEMAS[block.type] !== undefined,
      `${qt.id}: block type "${block.type}" exists in BLOCK_TYPE_SCHEMAS`
    );
  }
}

// ── 4. Flat Compat ──
section("4. Flat Compat Layer");

assert(FLAT_COMPAT_SCHEMA.includes("flat_compat"), "Flat compat schema has flat_compat field");
assert(FLAT_COMPAT_SCHEMA.includes("option_1"), "Flat compat has option_1");
assert(FLAT_COMPAT_SCHEMA.includes("option_5"), "Flat compat has option_5");
assert(FLAT_COMPAT_INSTRUCTION.includes("flat_compat"), "Flat compat instruction mentions flat_compat");

// ── 5. Prompt Generation - All 17 Types ──
section("5. Prompt Generation (All 17 Types)");

const generationResults = {};
for (const qt of QUESTION_TYPES) {
  try {
    const prompt = assembleMetaPrompt(qt, { difficulty: "중", flatCompat: false });
    generationResults[qt.id] = prompt;
    assert(typeof prompt === "string" && prompt.length > 1000, `${qt.id}: generates valid prompt (${prompt.length} chars)`);
  } catch (err) {
    assert(false, `${qt.id}: generation failed - ${err.message}`);
  }
}

// ── 6. Prompt Content Validation ──
section("6. Prompt Content Checks");

for (const qt of QUESTION_TYPES) {
  const p = generationResults[qt.id];
  if (!p) continue;

  // All 6 blocks present
  assert(p.includes("SYSTEM INSTRUCTION"), `${qt.id}: has Block 1 (system_instruction)`);
  assert(p.includes("<input_context>"), `${qt.id}: has Block 2 (input_context)`);
  assert(p.includes("<task_configuration>"), `${qt.id}: has Block 3 (task_configuration)`);
  assert(p.includes("<execution_protocol>"), `${qt.id}: has Block 4 (execution_protocol)`);
  assert(p.includes("<output_schema>"), `${qt.id}: has Block 5 (output_schema)`);
  assert(p.includes("FINAL TRIGGER"), `${qt.id}: has Block 6 (final_trigger)`);

  // Block 3: correct metadata
  assert(p.includes(`<question_type>${qt.questionTypeValue}</question_type>`), `${qt.id}: correct question_type in Block 3`);
  assert(p.includes(`<answer_type>${qt.answerType}</answer_type>`), `${qt.id}: correct answer_type in Block 3`);
  assert(p.includes(`<block_pattern>${qt.blockPattern}</block_pattern>`), `${qt.id}: correct block_pattern in Block 3`);
  assert(p.includes(`<difficulty>중</difficulty>`), `${qt.id}: correct difficulty in Block 3`);

  // Block 4: has all 3 steps
  assert(p.includes("step_1"), `${qt.id}: has step_1`);
  assert(p.includes("step_2"), `${qt.id}: has step_2`);
  assert(p.includes("step_3"), `${qt.id}: has step_3`);

  // Block 4: stem template present in step 2
  assert(p.includes(qt.stemTemplate), `${qt.id}: stemTemplate in step_2`);

  // Block 5: output_schema has core structure
  assert(p.includes("Core Structure"), `${qt.id}: Block 5 has Core Structure`);
  assert(p.includes("Applicable Block Types"), `${qt.id}: Block 5 has Applicable Block Types`);
  assert(p.includes("CRITICAL VALIDATION"), `${qt.id}: Block 5 has CRITICAL VALIDATION`);
}

// ── 7. Answer Type Branching ──
section("7. Answer Type Branching");

// Objective types
for (const qt of QUESTION_TYPES.filter(t => t.answerType === "objective")) {
  const p = generationResults[qt.id];
  if (!p) continue;
  assert(p.includes("correctIndex"), `${qt.id}: objective has correctIndex`);
  assert(p.includes("Answer Format (objective)"), `${qt.id}: correct answer format label`);
}

// Essay types
for (const qt of QUESTION_TYPES.filter(t => t.answerType === "essay")) {
  const p = generationResults[qt.id];
  if (!p) continue;
  assert(p.includes("modelAnswer"), `${qt.id}: essay has modelAnswer`);
  assert(p.includes("rubric"), `${qt.id}: essay has rubric`);
  assert(p.includes("Answer Format (essay)"), `${qt.id}: correct answer format label`);
  assert(p.includes("NO options block"), `${qt.id}: essay step 2 says no options`);
}

// Set type
{
  const p = generationResults["set_type"];
  assert(p.includes("SET TYPE CONSTRUCTION"), "set_type: has SET TYPE CONSTRUCTION");
  assert(p.includes("Sub-question #1"), "set_type: has Sub-question #1");
  assert(p.includes("Sub-question #2"), "set_type: has Sub-question #2");
  assert(p.includes("Answer Format (objective_set)"), "set_type: correct answer format label");
  assert(p.includes("answer must be an ARRAY"), "set_type: validation mentions array");
}

// ── 8. Type-Specific Features ──
section("8. Type-Specific Features");

// complex_with_box: multi-stem note
{
  const p = generationResults["complex_with_box"];
  assert(p.includes("MULTI-STEM NOTE"), "complex_with_box: has MULTI-STEM NOTE");
  assert(p.includes("TWO stem blocks"), "complex_with_box: mentions two stem blocks");
  assert(p.includes("(가)"), "complex_with_box: mentions passage labels");
}

// sentence_insertion: given sentence input
{
  const p = generationResults["sentence_insertion"];
  assert(p.includes("<given_sentence>"), "sentence_insertion: has given_sentence input");
}

// summary_completion: summary input
{
  const p = generationResults["summary_completion"];
  assert(p.includes("<summary>"), "summary_completion: has summary input");
}

// data_analysis: image_description input
{
  const p = generationResults["data_analysis"];
  assert(p.includes("<image_description>"), "data_analysis: has image_description input");
}

// essay types: conditions input
{
  const p1 = generationResults["essay_short"];
  const p2 = generationResults["essay_long"];
  assert(p1.includes("<conditions>"), "essay_short: has conditions input");
  assert(p2.includes("<conditions>"), "essay_long: has conditions input");
}

// blank_inference: passage rule in validation
{
  const p = generationResults["blank_inference"];
  assert(p.includes("________"), "blank_inference: mentions blank pattern");
}

// ── 9. Difficulty Levels ──
section("9. Difficulty Levels");

const qt = QUESTION_TYPES[0]; // main_idea
for (const diff of ["상", "중", "하"]) {
  const p = assembleMetaPrompt(qt, { difficulty: diff });
  assert(p.includes(`<difficulty>${diff}</difficulty>`), `Difficulty "${diff}" correctly set`);
}

// ── 10. Flat Compat Mode ──
section("10. Flat Compat Toggle");

{
  const withFlat = assembleMetaPrompt(qt, { difficulty: "중", flatCompat: true });
  const withoutFlat = assembleMetaPrompt(qt, { difficulty: "중", flatCompat: false });
  assert(withFlat.includes("FLAT COMPATIBILITY"), "Flat mode ON: includes FLAT COMPATIBILITY section");
  assert(withFlat.includes("flat_compat"), "Flat mode ON: includes flat_compat field");
  assert(!withoutFlat.includes("FLAT COMPATIBILITY"), "Flat mode OFF: no FLAT COMPATIBILITY section");
}

// ── 11. Input Validation ──
section("11. Input Validation");

try {
  assembleMetaPrompt(null);
  assert(false, "Null input should throw");
} catch (e) {
  assert(e.message.includes("Invalid question type"), "Null input throws correct error");
}

try {
  assembleMetaPrompt({});
  assert(false, "Empty object should throw");
} catch (e) {
  assert(e.message.includes("Invalid question type"), "Empty object throws correct error");
}

try {
  assembleMetaPrompt({ id: "fake", blockPatternParsed: [] });
  assert(false, "Empty blockPatternParsed should throw");
} catch (e) {
  assert(e.message.includes("invalid blockPatternParsed"), "Empty blockPatternParsed throws correct error");
}

try {
  assembleMetaPrompt({ id: "fake", blockPatternParsed: "notarray" });
  assert(false, "Non-array blockPatternParsed should throw");
} catch (e) {
  assert(e.message.includes("invalid blockPatternParsed"), "Non-array blockPatternParsed throws correct error");
}

// ── 12. Options Style Guide ──
section("12. Options Style Guide");

for (const qt of QUESTION_TYPES) {
  const hasOptions = qt.blockPatternParsed.some(b => b.type === "options");
  const p = generationResults[qt.id];
  if (!p) continue;

  if (hasOptions) {
    assert(p.includes("Options style guide"), `${qt.id}: has options style guide`);
    const optBlock = qt.blockPatternParsed.find(b => b.type === "options");
    if (optBlock?.style) {
      assert(p.includes(`style="${optBlock.style}"`), `${qt.id}: active style="${optBlock.style}" indicated`);
    }
  } else {
    assert(!p.includes("Options style guide"), `${qt.id}: no options style guide (no options block)`);
  }
}

// ── 13. Distractor Strategies ──
section("13. Distractor Strategies");

for (const qt of QUESTION_TYPES) {
  const p = generationResults[qt.id];
  if (!p) continue;

  if (qt.distractorStrategies.length > 0) {
    for (const ds of qt.distractorStrategies) {
      assert(p.includes(ds.name), `${qt.id}: distractor "${ds.name}" included`);
    }
    assert(p.includes("TYPE-SPECIFIC strategies"), `${qt.id}: says TYPE-SPECIFIC strategies`);
  }
}

// ── 14. Passage Rules ──
section("14. Passage Rules & Notes");

for (const qt of QUESTION_TYPES) {
  const p = generationResults[qt.id];
  if (!p) continue;

  if (qt.passageRule) {
    assert(p.includes(qt.passageRule.substring(0, 30)), `${qt.id}: passageRule included in prompt`);
  }
  if (qt.notes) {
    assert(p.includes(qt.notes.substring(0, 20)), `${qt.id}: notes included in prompt`);
  }
}

// ── 15. HTML DOM ID References ──
section("15. HTML-JS DOM ID Cross-Reference");

import { readFileSync } from 'fs';
const html = readFileSync('index.html', 'utf8');

const domIds = [
  "type-search", "type-cards-container", "selected-info",
  "selected-type-name", "selected-block-pattern", "selected-answer-type",
  "generate-btn", "empty-state", "output-container", "prompt-output",
  "prompt-stats", "copy-btn", "download-btn", "lang-toggle",
  "flat-compat", "theme-toggle"
];

for (const id of domIds) {
  assert(html.includes(`id="${id}"`), `HTML has element with id="${id}"`);
}

// Check data-i18n keys exist
const i18nPattern = /data-i18n="([^"]+)"/g;
let match;
const i18nKeysInHtml = new Set();
while ((match = i18nPattern.exec(html)) !== null) {
  i18nKeysInHtml.add(match[1]);
}

// Spot-check some critical i18n keys
// Note: categories.* keys are applied dynamically by renderTypeCards(), not in static HTML
const criticalKeys = [
  "appTitle", "appSubtitle", "generateBtn", "copyBtn", "downloadBtn",
  "emptyStateTitle", "emptyStateDesc", "difficultyLabel", "flatCompatLabel"
];

for (const key of criticalKeys) {
  assert(i18nKeysInHtml.has(key), `HTML uses i18n key "${key}"`);
}

// ── 16. CSS Class Coverage ──
section("16. CSS Class Coverage");

const css = readFileSync('css/style.css', 'utf8');

const criticalClasses = [
  ".app-header", ".header-content", ".header-left", ".header-actions",
  ".lang-toggle", ".icon-toggle", ".app-layout", ".config-panel",
  ".search-wrapper", ".search-input", ".type-cards-container",
  ".category-section", ".category-title", ".type-grid", ".type-card",
  ".type-card.selected", ".type-card.hidden", ".type-card mark",
  ".selected-info", ".info-row", ".info-label", ".info-value",
  ".options-section", ".option-group", ".radio-group", ".radio-btn",
  ".checkbox-wrapper", ".checkbox-label", ".option-desc",
  ".generate-btn", ".output-panel", ".empty-state", ".empty-icon",
  ".output-container", ".output-header", ".output-actions", ".action-btn",
  ".action-btn.copied", ".prompt-stats", ".prompt-info", ".prompt-output",
  ".hl-comment", ".hl-tag", ".hl-var", ".hl-step", ".hl-keyword",
  ".hidden", ".sr-only"
];

for (const cls of criticalClasses) {
  assert(css.includes(cls), `CSS has class "${cls}"`);
}

// Dark mode coverage
assert(css.includes('[data-theme="dark"]'), "CSS has dark mode styles");
assert(css.includes('.icon-moon'), "CSS has moon icon style");
assert(css.includes('.icon-sun'), "CSS has sun icon style");

// Responsive
assert(css.includes("@media (max-width: 900px)"), "CSS has tablet breakpoint");
assert(css.includes("@media (max-width: 600px)"), "CSS has mobile breakpoint");

// ── 17. Prompt Size Sanity ──
section("17. Prompt Size Sanity");

for (const qt of QUESTION_TYPES) {
  const p = generationResults[qt.id];
  if (!p) continue;
  const len = p.length;
  assert(len >= 3000 && len <= 10000, `${qt.id}: prompt size ${len} chars (expected 3000-10000)`);
}

// ── 18. No Duplicate IDs ──
section("18. No Duplicate Type IDs");

const idSet = new Set();
let dupFound = false;
for (const qt of QUESTION_TYPES) {
  if (idSet.has(qt.id)) {
    dupFound = true;
    assert(false, `Duplicate ID found: ${qt.id}`);
  }
  idSet.add(qt.id);
}
if (!dupFound) assert(true, "All type IDs are unique");

// ── 19. Syntax Highlight Pattern Safety ──
section("19. Syntax Highlight Patterns");

// Test that the highlight patterns don't break on typical prompt content
function testHighlight(html) {
  // Simulate the regex from ui-controller.js
  return html
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="hl-comment">$1</span>')
    .replace(/(&lt;\/?[a-zA-Z][\w_-]*(?:\s+[\w_-]+=&quot;[^&]*?&quot;)*\s*\/?\s*&gt;)/g, '<span class="hl-tag">$1</span>')
    .replace(/(\{[\w_]+\})/g, '<span class="hl-var">$1</span>')
    .replace(/^(\s+\d+\.)/gm, '<span class="hl-step">$1</span>')
    .replace(/\b(MUST|CRITICAL|ALWAYS|NEVER|REQUIRED|IMPORTANT)\b/g, '<span class="hl-keyword">$1</span>');
}

const samplePrompt = generationResults["main_idea"];
const escaped = samplePrompt
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

try {
  const highlighted = testHighlight(escaped);
  assert(typeof highlighted === "string", "Syntax highlighting produces string output");
  assert(highlighted.includes("hl-comment"), "Highlighting creates comment spans");
  assert(highlighted.includes("hl-tag"), "Highlighting creates tag spans");
  assert(highlighted.includes("hl-var"), "Highlighting creates variable spans");
  assert(highlighted.includes("hl-keyword"), "Highlighting creates keyword spans");
} catch (e) {
  assert(false, `Syntax highlighting threw: ${e.message}`);
}

// ── Summary ──
console.log(`\n${"═".repeat(50)}`);
console.log(`RESULTS: ${passed} passed, ${failed} failed`);
if (failures.length > 0) {
  console.log(`\nFailed tests:`);
  for (const f of failures) {
    console.log(`  - ${f}`);
  }
}
console.log(`${"═".repeat(50)}`);

process.exit(failed > 0 ? 1 : 0);
