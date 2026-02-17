// 플랫 호환 레이어 - question-schema.xml <compatibility>에서 추출

export const FLAT_COMPAT_SCHEMA = `{
  "flat_compat": {
    "question_type": "= question_type",
    "stem": "= first stem block's content",
    "input_text": "= all passage blocks joined with \\\\n\\\\n",
    "option_1": "= options.items[0]",
    "option_2": "= options.items[1]",
    "option_3": "= options.items[2]",
    "option_4": "= options.items[3]",
    "option_5": "= options.items[4]",
    "correct_option_content": "= answer.correctContent",
    "correct_option_index": "= answer.correctIndex",
    "explanation": "= explanation.general",
    "distractor_analysis": "= explanation.optionAnalysis"
  }
}`;

export const FLAT_COMPAT_INSTRUCTION = `Additionally, include a "flat_compat" field at the root level of the JSON output.
This field provides v2-compatible flat fields for easy import into Google Sheets, CSV, or Batch API pipelines.
Map the block-based fields to the flat structure as follows:`;
