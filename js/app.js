// 앱 진입점 - 모듈 초기화

import { UIController } from './ui-controller.js';
import { getSavedTheme } from './i18n.js';
import { LLMModal } from './llm-modal.js';

document.addEventListener("DOMContentLoaded", () => {
  // [M15] Apply saved theme
  const theme = getSavedTheme();
  document.documentElement.setAttribute("data-theme", theme);
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.setAttribute("aria-pressed", String(theme === "dark"));

  const ui = new UIController();
  ui.init();

  // LLM Modal
  const llmModal = new LLMModal();
  llmModal.init();
  ui.llmModal = llmModal;
});
