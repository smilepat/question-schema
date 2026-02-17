// UI 컨트롤러 - DOM 렌더링, 이벤트 처리, 출력 표시

import { QUESTION_TYPES } from './data/question-types.js';
import { t, getLang, toggleLang, getTypeName } from './i18n.js';
import { copyToClipboard, downloadAsText } from './clipboard.js';
import { assembleMetaPrompt } from './prompt-assembler.js';
import { getLLMSettings, sendToLLM } from './llm-api.js';

export class UIController {
  constructor() {
    this.selectedType = null;
    this.generatedPrompt = "";
    this._copyTimeout = null;
    this._llmCopyTimeout = null;
    this.batchMode = false;
    this.batchSelected = new Set();
    this.llmModal = null;
    this.llmResult = "";
  }

  init() {
    this.cacheElements();
    this.renderTypeCards();
    this.bindEvents();
    this.updateI18n();
  }

  cacheElements() {
    this.searchInput = document.getElementById("type-search");
    this.cardsContainer = document.getElementById("type-cards-container");
    this.selectedInfo = document.getElementById("selected-info");
    this.selectedTypeName = document.getElementById("selected-type-name");
    this.selectedBlockPattern = document.getElementById("selected-block-pattern");
    this.selectedAnswerType = document.getElementById("selected-answer-type");
    this.generateBtn = document.getElementById("generate-btn");
    this.emptyState = document.getElementById("empty-state");
    this.outputContainer = document.getElementById("output-container");
    this.promptOutput = document.getElementById("prompt-output");
    this.promptStats = document.getElementById("prompt-stats");
    this.copyBtn = document.getElementById("copy-btn");
    this.downloadBtn = document.getElementById("download-btn");
    this.langToggle = document.getElementById("lang-toggle");
    this.flatCompat = document.getElementById("flat-compat");
    this.themeToggle = document.getElementById("theme-toggle");
    this.batchModeCheckbox = document.getElementById("batch-mode");
    this.viewToggle = document.getElementById("view-toggle");
    this.blockPreview = document.getElementById("block-preview");
    this.previewMode = false;
    // LLM elements
    this.llmSettingsBtn = document.getElementById("llm-settings-btn");
    this.llmInputSection = document.getElementById("llm-input-section");
    this.llmTextInput = document.getElementById("llm-text-input");
    this.llmSendBtn = document.getElementById("llm-send-btn");
    this.llmProviderInfo = document.getElementById("llm-provider-info");
    this.llmResultSection = document.getElementById("llm-result-section");
    this.llmResultOutput = document.getElementById("llm-result-output");
    this.llmCopyResult = document.getElementById("llm-copy-result");
  }

  renderTypeCards() {
    // Group types by category
    const grouped = {};
    for (const qt of QUESTION_TYPES) {
      if (!grouped[qt.category]) grouped[qt.category] = [];
      grouped[qt.category].push(qt);
    }

    this.cardsContainer.innerHTML = "";

    const categoryOrder = ["objective_basic", "complex", "essay", "grammar"];
    for (const catKey of categoryOrder) {
      const types = grouped[catKey];
      if (!types) continue;

      const section = document.createElement("div");
      section.className = "category-section";
      section.setAttribute("role", "group");

      const title = document.createElement("div");
      title.className = "category-title";
      title.id = `cat-${catKey}`;
      title.setAttribute("data-i18n", `categories.${catKey}`);
      title.textContent = t(`categories.${catKey}`);
      section.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "type-grid";
      grid.setAttribute("role", "listbox");
      grid.setAttribute("aria-labelledby", `cat-${catKey}`);

      for (const qt of types) {
        const card = document.createElement("button");
        card.className = "type-card";
        card.setAttribute("role", "option");
        card.setAttribute("aria-selected", "false");
        card.setAttribute("title", qt.blockPattern);
        card.dataset.typeId = qt.id;
        card.dataset.nameKo = qt.name;
        card.dataset.nameEn = qt.nameEn;
        card.dataset.blockPattern = qt.blockPattern;
        card.textContent = getTypeName(qt);
        grid.appendChild(card);
      }

      section.appendChild(grid);
      this.cardsContainer.appendChild(section);
    }
  }

  bindEvents() {
    // Card selection (single or batch mode)
    this.cardsContainer.addEventListener("click", (e) => {
      const card = e.target.closest(".type-card");
      if (!card) return;
      const typeId = card.dataset.typeId;

      if (this.batchMode) {
        // Toggle selection in batch mode
        if (this.batchSelected.has(typeId)) {
          this.batchSelected.delete(typeId);
          card.classList.remove("selected");
          card.setAttribute("aria-selected", "false");
        } else {
          this.batchSelected.add(typeId);
          card.classList.add("selected");
          card.setAttribute("aria-selected", "true");
        }
        this.updateBatchInfo();
        this.generateBtn.disabled = this.batchSelected.size === 0;
      } else {
        // Single select mode
        const prev = this.cardsContainer.querySelector(".type-card.selected");
        if (prev) {
          prev.classList.remove("selected");
          prev.setAttribute("aria-selected", "false");
        }
        card.classList.add("selected");
        card.setAttribute("aria-selected", "true");
        this.selectedType = QUESTION_TYPES.find(qt => qt.id === typeId);
        this.updateSelectedInfo();
        this.generateBtn.disabled = false;
      }
    });

    // Search/filter with [M11] match highlight
    this.searchInput.addEventListener("input", () => {
      this.filterCards(this.searchInput.value.trim().toLowerCase());
    });

    // Generate
    this.generateBtn.addEventListener("click", () => {
      this.generate();
    });

    // View toggle (raw / block preview)
    if (this.viewToggle) {
      this.viewToggle.addEventListener("click", () => {
        this.previewMode = !this.previewMode;
        const span = this.viewToggle.querySelector("span");
        span.textContent = this.previewMode ? t("rawBtn") : t("previewBtn");

        if (this.previewMode && this.generatedPrompt) {
          this.promptOutput.classList.add("hidden");
          this.blockPreview.classList.remove("hidden");
          this.renderBlockPreview();
        } else {
          this.promptOutput.classList.remove("hidden");
          this.blockPreview.classList.add("hidden");
        }
      });
    }

    // Copy
    this.copyBtn.addEventListener("click", async () => {
      const success = await copyToClipboard(this.generatedPrompt);
      if (success) {
        this.showCopiedState();
      }
    });

    // Download
    this.downloadBtn.addEventListener("click", () => {
      if (!this.generatedPrompt || !this.selectedType) return;
      const filename = `meta-prompt_${this.selectedType.id}_${Date.now()}.txt`;
      downloadAsText(this.generatedPrompt, filename);
    });

    // Language toggle
    this.langToggle.addEventListener("click", () => {
      toggleLang();
      this.updateI18n();
      this.renderTypeCards();
      if (this.selectedType) {
        const card = this.cardsContainer.querySelector(`[data-type-id="${this.selectedType.id}"]`);
        if (card) {
          card.classList.add("selected");
          card.setAttribute("aria-selected", "true");
        }
        this.updateSelectedInfo();
      }
    });

    // [M15] Dark mode toggle
    if (this.themeToggle) {
      this.themeToggle.addEventListener("click", () => {
        const html = document.documentElement;
        const isDark = html.getAttribute("data-theme") === "dark";
        html.setAttribute("data-theme", isDark ? "light" : "dark");
        this.themeToggle.setAttribute("aria-pressed", String(!isDark));
        try { localStorage.setItem("mpg-theme", isDark ? "light" : "dark"); } catch {}
      });
    }

    // Batch mode toggle
    if (this.batchModeCheckbox) {
      this.batchModeCheckbox.addEventListener("change", () => {
        this.batchMode = this.batchModeCheckbox.checked;
        this.batchSelected.clear();
        // Clear all selections
        this.cardsContainer.querySelectorAll(".type-card.selected").forEach(c => {
          c.classList.remove("selected");
          c.setAttribute("aria-selected", "false");
        });
        this.selectedType = null;
        this.generateBtn.disabled = true;

        // Update button text
        const btnSpan = this.generateBtn.querySelector("span");
        btnSpan.textContent = this.batchMode ? t("batchGenerateBtn") : t("generateBtn");

        // Reset info panel
        this.selectedInfo.classList.add("hidden");
      });
    }

    // Keyboard navigation for type cards
    this.cardsContainer.addEventListener("keydown", (e) => {
      const focused = document.activeElement;
      if (!focused?.classList.contains("type-card")) return;

      const allCards = [...this.cardsContainer.querySelectorAll(".type-card:not(.hidden)")];
      const idx = allCards.indexOf(focused);
      if (idx < 0) return;

      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        next = allCards[idx + 1] || allCards[0];
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        next = allCards[idx - 1] || allCards[allCards.length - 1];
      } else if (e.key === "Enter" || e.key === " ") {
        focused.click();
        e.preventDefault();
        return;
      }

      if (next) {
        e.preventDefault();
        next.focus();
      }
    });

    // Enter key on generate button (redundant but explicit)
    this.generateBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.generate();
    });

    // Escape clears search
    this.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.searchInput.value = "";
        this.filterCards("");
        this.searchInput.blur();
      }
    });

    // Radio button visual update
    document.querySelectorAll('.radio-btn input').forEach(radio => {
      radio.addEventListener('change', () => {
        document.querySelectorAll('.radio-btn').forEach(btn => btn.classList.remove('active'));
        radio.closest('.radio-btn').classList.add('active');
      });
    });

    // LLM settings button
    if (this.llmSettingsBtn) {
      this.llmSettingsBtn.addEventListener("click", () => {
        if (this.llmModal) this.llmModal.open();
      });
    }

    // LLM send button
    if (this.llmSendBtn) {
      this.llmSendBtn.addEventListener("click", () => this.handleLLMSend());
    }

    // LLM copy result
    if (this.llmCopyResult) {
      this.llmCopyResult.addEventListener("click", async () => {
        if (!this.llmResult) return;
        const success = await copyToClipboard(this.llmResult);
        if (success) {
          if (this._llmCopyTimeout) clearTimeout(this._llmCopyTimeout);
          const span = this.llmCopyResult.querySelector("span");
          span.textContent = t("llm.copiedResult");
          this.llmCopyResult.classList.add("copied");
          this._llmCopyTimeout = setTimeout(() => {
            span.textContent = t("llm.copyResult");
            this.llmCopyResult.classList.remove("copied");
          }, 2000);
        }
      });
    }
  }

  // [M11] Filter with highlight support
  filterCards(query) {
    const cards = this.cardsContainer.querySelectorAll(".type-card");
    for (const card of cards) {
      const nameKo = (card.dataset.nameKo || "").toLowerCase();
      const nameEn = (card.dataset.nameEn || "").toLowerCase();
      const match = !query || nameKo.includes(query) || nameEn.includes(query);
      card.classList.toggle("hidden", !match);

      // Highlight matching text
      if (match && query) {
        const displayName = getTypeName({
          name: card.dataset.nameKo,
          nameEn: card.dataset.nameEn
        });
        const idx = displayName.toLowerCase().indexOf(query);
        if (idx >= 0) {
          const before = displayName.substring(0, idx);
          const matched = displayName.substring(idx, idx + query.length);
          const after = displayName.substring(idx + query.length);
          card.innerHTML = `${before}<mark>${matched}</mark>${after}`;
        } else {
          card.textContent = displayName;
        }
      } else {
        card.textContent = getTypeName({
          name: card.dataset.nameKo,
          nameEn: card.dataset.nameEn
        });
      }
    }

    const sections = this.cardsContainer.querySelectorAll(".category-section");
    for (const section of sections) {
      const visibleCards = section.querySelectorAll(".type-card:not(.hidden)");
      section.style.display = visibleCards.length === 0 ? "none" : "";
    }
  }

  updateSelectedInfo() {
    if (!this.selectedType) {
      this.selectedInfo.classList.add("hidden");
      return;
    }

    this.selectedInfo.classList.remove("hidden");
    this.selectedTypeName.textContent = getTypeName(this.selectedType);
    this.selectedBlockPattern.textContent = this.selectedType.blockPattern;
    this.selectedAnswerType.textContent = this.selectedType.answerType;
  }

  // [C2] Error handling in generate
  generate() {
    if (this.batchMode) {
      this.batchGenerate();
      return;
    }

    if (!this.selectedType) return;

    const difficulty = document.querySelector('input[name="difficulty"]:checked')?.value || "중";
    const flatCompat = this.flatCompat.checked;

    try {
      this.generatedPrompt = assembleMetaPrompt(this.selectedType, {
        difficulty,
        flatCompat
      });
    } catch (err) {
      this.showError(err.message);
      return;
    }

    // [H7] Reset copy button state
    this.resetCopyState();

    // Display
    this.emptyState.classList.add("hidden");
    this.outputContainer.classList.remove("hidden");
    this.promptOutput.innerHTML = this.highlightSyntax(this.escapeHtml(this.generatedPrompt));

    // [M13] Show prompt stats
    this.updatePromptStats();

    // Show LLM input
    this.showLLMInput();

    // Scroll to output on mobile
    if (window.innerWidth <= 900) {
      this.outputContainer.scrollIntoView({ behavior: "smooth" });
    }
  }

  batchGenerate() {
    if (this.batchSelected.size === 0) return;

    const difficulty = document.querySelector('input[name="difficulty"]:checked')?.value || "중";
    const flatCompat = this.flatCompat.checked;
    const results = [];
    const errors = [];

    for (const typeId of this.batchSelected) {
      const qt = QUESTION_TYPES.find(q => q.id === typeId);
      if (!qt) continue;
      try {
        const prompt = assembleMetaPrompt(qt, { difficulty, flatCompat });
        results.push({ type: qt, prompt });
      } catch (err) {
        errors.push({ typeId, error: err.message });
      }
    }

    if (results.length === 0) {
      this.showError(errors.map(e => `${e.typeId}: ${e.error}`).join("\n"));
      return;
    }

    // Combine all prompts with separators
    const separator = "\n\n" + "═".repeat(60) + "\n\n";
    this.generatedPrompt = results.map(r => {
      const header = `[${getTypeName(r.type)}] (${r.type.id})`;
      return `${"─".repeat(header.length)}\n${header}\n${"─".repeat(header.length)}\n\n${r.prompt}`;
    }).join(separator);

    this.resetCopyState();
    this.emptyState.classList.add("hidden");
    this.outputContainer.classList.remove("hidden");
    this.promptOutput.innerHTML = this.highlightSyntax(this.escapeHtml(this.generatedPrompt));

    // Batch stats
    if (this.promptStats) {
      const totalChars = this.generatedPrompt.length;
      const lang = getLang();
      if (lang === "ko") {
        this.promptStats.textContent = `${results.length}개 유형 | ${totalChars.toLocaleString()}자 총합`;
      } else {
        this.promptStats.textContent = `${results.length} types | ${totalChars.toLocaleString()} chars total`;
      }
      if (errors.length > 0) {
        this.promptStats.textContent += ` | ${errors.length} error(s)`;
      }
      this.promptStats.classList.remove("hidden");
    }

    // Show LLM input
    this.showLLMInput();

    if (window.innerWidth <= 900) {
      this.outputContainer.scrollIntoView({ behavior: "smooth" });
    }
  }

  updateBatchInfo() {
    if (this.batchSelected.size === 0) {
      this.selectedInfo.classList.add("hidden");
      return;
    }
    this.selectedInfo.classList.remove("hidden");
    const lang = getLang();
    this.selectedTypeName.textContent = lang === "ko"
      ? `${this.batchSelected.size}${t("batchSelectedCount")}`
      : `${this.batchSelected.size}${t("batchSelectedCount")}`;
    this.selectedBlockPattern.textContent = [...this.batchSelected].join(", ");
    this.selectedAnswerType.textContent = "-";
  }

  renderBlockPreview() {
    if (!this.blockPreview || !this.generatedPrompt) return;

    // Split prompt into 6 blocks using the comment separators
    const blockMarkers = [
      { key: "block1", start: "<!-- ═══ SYSTEM INSTRUCTION ═══ -->", end: "<!-- ═══ INPUT CONTEXT ═══ -->" },
      { key: "block2", start: "<!-- ═══ INPUT CONTEXT ═══ -->", end: "<!-- ═══ TASK CONFIGURATION ═══ -->" },
      { key: "block3", start: "<!-- ═══ TASK CONFIGURATION ═══ -->", end: "<!-- ═══ EXECUTION PROTOCOL ═══ -->" },
      { key: "block4", start: "<!-- ═══ EXECUTION PROTOCOL ═══ -->", end: "<!-- ═══ OUTPUT SCHEMA ═══ -->" },
      { key: "block5", start: "<!-- ═══ OUTPUT SCHEMA ═══ -->", end: "<!-- ═══ FINAL TRIGGER ═══ -->" },
      { key: "block6", start: "<!-- ═══ FINAL TRIGGER ═══ -->", end: null }
    ];

    const blocks = [];
    for (const marker of blockMarkers) {
      const startIdx = this.generatedPrompt.indexOf(marker.start);
      if (startIdx < 0) continue;
      const contentStart = startIdx + marker.start.length;
      const endIdx = marker.end ? this.generatedPrompt.indexOf(marker.end) : this.generatedPrompt.length;
      const content = this.generatedPrompt.substring(contentStart, endIdx).trim();
      blocks.push({ key: marker.key, content });
    }

    this.blockPreview.innerHTML = blocks.map((block, i) => {
      const name = t(`blockNames.${block.key}`);
      const charCount = block.content.length;
      const escaped = this.escapeHtml(block.content);
      const highlighted = this.highlightSyntax(escaped);
      return `<details class="block-section" ${i === 0 ? "open" : ""}>
        <summary class="block-header">
          <span class="block-name">${name}</span>
          <span class="block-chars">${charCount.toLocaleString()} chars</span>
        </summary>
        <div class="block-content">${highlighted}</div>
      </details>`;
    }).join("");
  }

  // [M13] Prompt statistics
  updatePromptStats() {
    if (!this.promptStats) return;
    const charCount = this.generatedPrompt.length;
    const blockCount = this.selectedType.blockPatternParsed.length;
    const lang = getLang();
    if (lang === "ko") {
      this.promptStats.textContent = `${charCount.toLocaleString()}자 | ${blockCount}개 블록 | ${this.selectedType.answerType}`;
    } else {
      this.promptStats.textContent = `${charCount.toLocaleString()} chars | ${blockCount} blocks | ${this.selectedType.answerType}`;
    }
    this.promptStats.classList.remove("hidden");
  }

  // [H7] Copy button state management
  showCopiedState() {
    if (this._copyTimeout) clearTimeout(this._copyTimeout);
    const span = this.copyBtn.querySelector("span");
    span.textContent = t("copiedBtn");
    this.copyBtn.classList.add("copied");
    this._copyTimeout = setTimeout(() => {
      this.resetCopyState();
    }, 2000);
  }

  resetCopyState() {
    if (this._copyTimeout) {
      clearTimeout(this._copyTimeout);
      this._copyTimeout = null;
    }
    const span = this.copyBtn.querySelector("span");
    span.textContent = t("copyBtn");
    this.copyBtn.classList.remove("copied");
  }

  showError(message) {
    this.emptyState.classList.add("hidden");
    this.outputContainer.classList.remove("hidden");
    this.promptOutput.innerHTML = `<span style="color:#f87171;">Error: ${this.escapeHtml(message)}</span>`;
    if (this.promptStats) this.promptStats.classList.add("hidden");
  }

  // Show LLM input section after prompt generation
  showLLMInput() {
    if (!this.llmInputSection) return;
    const settings = getLLMSettings();
    if (settings.activeProvider) {
      this.llmInputSection.classList.remove("hidden");
      const provider = settings.activeProvider;
      const model = settings[provider]?.model || settings[provider]?.deployment || "";
      this.llmProviderInfo.textContent = `${provider}${model ? " / " + model : ""}`;
    } else {
      this.llmInputSection.classList.remove("hidden");
      this.llmProviderInfo.textContent = t("llm.noActiveProvider");
    }
  }

  async handleLLMSend() {
    if (!this.generatedPrompt) {
      this.displayLLMError(t("llm.noPrompt"));
      return;
    }

    const settings = getLLMSettings();
    if (!settings.activeProvider || !settings[settings.activeProvider]?.apiKey) {
      this.displayLLMError(t("llm.noApiKey"));
      return;
    }

    const provider = settings.activeProvider;
    const providerSettings = settings[provider];

    // Replace placeholders in prompt with user input
    let prompt = this.generatedPrompt;
    const textValue = this.llmTextInput?.value?.trim() || "";
    if (textValue) {
      // Replace all common placeholders with the text
      prompt = prompt.replace(/\{text\}/g, textValue);
      prompt = prompt.replace(/\{text_a\}/g, textValue);
      prompt = prompt.replace(/\{text_b\}/g, textValue);
      prompt = prompt.replace(/\{sentence\}/g, textValue);
      prompt = prompt.replace(/\{summary\}/g, textValue);
      prompt = prompt.replace(/\{conditions\}/g, textValue);
      prompt = prompt.replace(/\{description\}/g, textValue);
    }

    // Show loading state
    this.llmSendBtn.disabled = true;
    const btnSpan = this.llmSendBtn.querySelector("span");
    const originalText = btnSpan.textContent;
    btnSpan.textContent = t("llm.sending");

    this.llmResultSection.classList.remove("hidden");
    this.llmResultOutput.innerHTML = `<div class="llm-loading"><div class="llm-spinner"></div><span>${t("llm.sending")}</span></div>`;

    try {
      const result = await sendToLLM(provider, providerSettings, prompt);
      this.llmResult = result;
      this.displayLLMResult(result);
    } catch (err) {
      this.displayLLMError(err.message);
    } finally {
      this.llmSendBtn.disabled = false;
      btnSpan.textContent = originalText;
    }
  }

  displayLLMResult(text) {
    if (!this.llmResultOutput) return;
    // Strip markdown code fences if present
    let cleaned = text;
    const fenceMatch = cleaned.match(/^```(?:json)?\s*\n([\s\S]*?)\n```\s*$/);
    if (fenceMatch) cleaned = fenceMatch[1];

    this.llmResultSection.classList.remove("hidden");
    this.llmResultOutput.textContent = cleaned;
  }

  displayLLMError(message) {
    if (!this.llmResultOutput) return;
    this.llmResultSection.classList.remove("hidden");
    this.llmResultOutput.innerHTML = `<span style="color:#f87171;">Error: ${this.escapeHtml(message)}</span>`;
  }

  escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // [C4] Improved syntax highlighting regex
  highlightSyntax(html) {
    return html
      // XML comments: <!-- ... -->
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="hl-comment">$1</span>')
      // XML open/close tags: <tag_name> or </tag_name> or <tag attr="val">
      // Only match tags that start immediately after &lt; with a letter or /
      .replace(/(&lt;\/?[a-zA-Z][\w_-]*(?:\s+[\w_-]+=&quot;[^&]*?&quot;)*\s*\/?\s*&gt;)/g, '<span class="hl-tag">$1</span>')
      // Template variables {text}, {difficulty}, etc.
      .replace(/(\{[\w_]+\})/g, '<span class="hl-var">$1</span>')
      // Step numbers at start of line (e.g., "    1." or "    12.")
      .replace(/^(\s+\d+\.)/gm, '<span class="hl-step">$1</span>')
      // Emphasis keywords
      .replace(/\b(MUST|CRITICAL|ALWAYS|NEVER|REQUIRED|IMPORTANT)\b/g, '<span class="hl-keyword">$1</span>');
  }

  updateI18n() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.placeholder = t(key);
    });

    document.title = t("appTitle");
    document.documentElement.lang = getLang() === "ko" ? "ko" : "en";

    // Update LLM modal i18n
    if (this.llmModal) this.llmModal.updateI18n();
  }
}
