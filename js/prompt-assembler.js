// 프롬프트 조립 엔진 - question-schema.xml의 <generation_instructions> 구현
// 6블록 아키텍처에 따라 완전한 메타프롬프트를 생성

import {
  assembleBlock1,
  assembleBlock2,
  assembleBlock3,
  assembleBlock4,
  assembleBlock5,
  assembleBlock6
} from './data/architecture-blocks.js';

/**
 * Main entry point: assemble a complete meta-prompt for the given question type.
 * @param {Object} questionType - A question type object from QUESTION_TYPES
 * @param {Object} options - { difficulty: "상"|"중"|"하", flatCompat: boolean }
 * @returns {string} Complete meta-prompt text
 */
export function assembleMetaPrompt(questionType, options = {}) {
  if (!questionType || !questionType.id) {
    throw new Error("Invalid question type: missing required properties");
  }

  const difficulty = options.difficulty || "중";
  const flatCompat = options.flatCompat || false;

  // [H9] Validate blockPatternParsed exists and is non-empty
  if (!Array.isArray(questionType.blockPatternParsed) || questionType.blockPatternParsed.length === 0) {
    throw new Error(`Question type "${questionType.id}" has invalid blockPatternParsed`);
  }

  const block1 = assembleBlock1(questionType);
  const block2 = assembleBlock2(questionType);
  const block3 = assembleBlock3(questionType, difficulty);
  const block4 = assembleBlock4(questionType);
  const block5 = assembleBlock5(questionType, flatCompat);
  const block6 = assembleBlock6();

  return [
    `<!-- ═══ SYSTEM INSTRUCTION ═══ -->`,
    block1,
    ``,
    `<!-- ═══ INPUT CONTEXT ═══ -->`,
    block2,
    ``,
    `<!-- ═══ TASK CONFIGURATION ═══ -->`,
    block3,
    ``,
    `<!-- ═══ EXECUTION PROTOCOL ═══ -->`,
    block4,
    ``,
    `<!-- ═══ OUTPUT SCHEMA ═══ -->`,
    block5,
    ``,
    `<!-- ═══ FINAL TRIGGER ═══ -->`,
    block6
  ].join("\n");
}
