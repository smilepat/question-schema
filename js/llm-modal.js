// LLM Settings Modal — provider tabs, API key inputs, test/save
import { t } from './i18n.js';
import { getLLMSettings, saveLLMSettings, testConnection } from './llm-api.js';

export class LLMModal {
  constructor() {
    this.overlay = null;
    this.panel = null;
    this.activeTab = "gemini";
    this.settings = getLLMSettings();
  }

  init() {
    this.createDOM();
    this.bindEvents();
  }

  createDOM() {
    // Overlay
    this.overlay = document.createElement("div");
    this.overlay.className = "llm-modal-overlay hidden";
    this.overlay.id = "llm-modal-overlay";

    // Panel
    this.panel = document.createElement("div");
    this.panel.className = "llm-modal-panel";
    this.panel.setAttribute("role", "dialog");
    this.panel.setAttribute("aria-modal", "true");
    this.panel.setAttribute("aria-labelledby", "llm-modal-title");

    this.panel.innerHTML = `
      <div class="llm-modal-header">
        <h3 id="llm-modal-title">${t("llm.settingsTitle")}</h3>
        <button class="llm-modal-close" aria-label="${t("llm.closeBtn")}">&times;</button>
      </div>
      <div class="llm-tab-bar">
        <button class="llm-tab active" data-provider="gemini">${t("llm.geminiTab")}</button>
        <button class="llm-tab" data-provider="openai">${t("llm.openaiTab")}</button>
        <button class="llm-tab" data-provider="azure">${t("llm.azureTab")}</button>
      </div>
      <div class="llm-tab-content">
        <!-- Gemini -->
        <div class="llm-provider-form" data-provider="gemini">
          <label class="llm-field">
            <span>${t("llm.apiKey")}</span>
            <input type="password" id="llm-gemini-key" autocomplete="off" spellcheck="false">
          </label>
          <label class="llm-field">
            <span>${t("llm.model")}</span>
            <input type="text" id="llm-gemini-model" value="gemini-2.0-flash">
          </label>
        </div>
        <!-- OpenAI -->
        <div class="llm-provider-form hidden" data-provider="openai">
          <label class="llm-field">
            <span>${t("llm.apiKey")}</span>
            <input type="password" id="llm-openai-key" autocomplete="off" spellcheck="false">
          </label>
          <label class="llm-field">
            <span>${t("llm.model")}</span>
            <input type="text" id="llm-openai-model" value="gpt-4o-mini">
          </label>
        </div>
        <!-- Azure -->
        <div class="llm-provider-form hidden" data-provider="azure">
          <label class="llm-field">
            <span>${t("llm.apiKey")}</span>
            <input type="password" id="llm-azure-key" autocomplete="off" spellcheck="false">
          </label>
          <label class="llm-field">
            <span>${t("llm.endpoint")}</span>
            <input type="text" id="llm-azure-endpoint" placeholder="https://your-resource.openai.azure.com">
          </label>
          <label class="llm-field">
            <span>${t("llm.deployment")}</span>
            <input type="text" id="llm-azure-deployment" placeholder="gpt-4o">
          </label>
        </div>
      </div>
      <div class="llm-modal-status hidden" id="llm-test-status"></div>
      <div class="llm-modal-actions">
        <button class="llm-btn llm-btn-test" id="llm-test-btn">${t("llm.testBtn")}</button>
        <button class="llm-btn llm-btn-save" id="llm-save-btn">${t("llm.saveBtn")}</button>
      </div>
    `;

    this.overlay.appendChild(this.panel);
    document.body.appendChild(this.overlay);
  }

  bindEvents() {
    // Close button
    this.panel.querySelector(".llm-modal-close").addEventListener("click", () => this.close());
    // Overlay click
    this.overlay.addEventListener("click", (e) => {
      if (e.target === this.overlay) this.close();
    });
    // Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !this.overlay.classList.contains("hidden")) this.close();
    });

    // Tab switching
    this.panel.querySelectorAll(".llm-tab").forEach(tab => {
      tab.addEventListener("click", () => this.switchTab(tab.dataset.provider));
    });

    // Test button
    this.panel.querySelector("#llm-test-btn").addEventListener("click", () => this.handleTest());

    // Save button
    this.panel.querySelector("#llm-save-btn").addEventListener("click", () => this.handleSave());
  }

  switchTab(provider) {
    this.activeTab = provider;
    // Update tab buttons
    this.panel.querySelectorAll(".llm-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.provider === provider);
    });
    // Show/hide forms
    this.panel.querySelectorAll(".llm-provider-form").forEach(form => {
      form.classList.toggle("hidden", form.dataset.provider !== provider);
    });
    // Clear status
    this.hideStatus();
  }

  open() {
    this.settings = getLLMSettings();
    this.loadSettings();
    // Set active tab to saved provider or gemini
    const tab = this.settings.activeProvider || "gemini";
    this.switchTab(tab);
    this.overlay.classList.remove("hidden");
    // Focus first input of active tab
    const firstInput = this.panel.querySelector(`.llm-provider-form[data-provider="${tab}"] input`);
    if (firstInput) setTimeout(() => firstInput.focus(), 100);
  }

  close() {
    this.overlay.classList.add("hidden");
    this.hideStatus();
  }

  loadSettings() {
    // Gemini
    const gKey = this.panel.querySelector("#llm-gemini-key");
    const gModel = this.panel.querySelector("#llm-gemini-model");
    if (gKey) gKey.value = this.settings.gemini?.apiKey || "";
    if (gModel) gModel.value = this.settings.gemini?.model || "gemini-2.0-flash";

    // OpenAI
    const oKey = this.panel.querySelector("#llm-openai-key");
    const oModel = this.panel.querySelector("#llm-openai-model");
    if (oKey) oKey.value = this.settings.openai?.apiKey || "";
    if (oModel) oModel.value = this.settings.openai?.model || "gpt-4o-mini";

    // Azure
    const aKey = this.panel.querySelector("#llm-azure-key");
    const aEndpoint = this.panel.querySelector("#llm-azure-endpoint");
    const aDeployment = this.panel.querySelector("#llm-azure-deployment");
    if (aKey) aKey.value = this.settings.azure?.apiKey || "";
    if (aEndpoint) aEndpoint.value = this.settings.azure?.endpoint || "";
    if (aDeployment) aDeployment.value = this.settings.azure?.deployment || "";
  }

  readCurrentForm() {
    const provider = this.activeTab;
    if (provider === "gemini") {
      return {
        apiKey: this.panel.querySelector("#llm-gemini-key").value.trim(),
        model: this.panel.querySelector("#llm-gemini-model").value.trim() || "gemini-2.0-flash"
      };
    } else if (provider === "openai") {
      return {
        apiKey: this.panel.querySelector("#llm-openai-key").value.trim(),
        model: this.panel.querySelector("#llm-openai-model").value.trim() || "gpt-4o-mini"
      };
    } else if (provider === "azure") {
      return {
        apiKey: this.panel.querySelector("#llm-azure-key").value.trim(),
        endpoint: this.panel.querySelector("#llm-azure-endpoint").value.trim(),
        deployment: this.panel.querySelector("#llm-azure-deployment").value.trim()
      };
    }
    return {};
  }

  showStatus(message, success) {
    const el = this.panel.querySelector("#llm-test-status");
    el.textContent = message;
    el.className = `llm-modal-status ${success ? "success" : success === false ? "error" : "loading"}`;
    el.classList.remove("hidden");
  }

  hideStatus() {
    const el = this.panel.querySelector("#llm-test-status");
    if (el) el.classList.add("hidden");
  }

  async handleTest() {
    const provider = this.activeTab;
    const formData = this.readCurrentForm();

    if (!formData.apiKey) {
      this.showStatus(t("llm.noApiKey"), false);
      return;
    }

    this.showStatus(t("llm.testing"), null);
    const testBtn = this.panel.querySelector("#llm-test-btn");
    testBtn.disabled = true;

    const result = await testConnection(provider, formData);

    testBtn.disabled = false;
    if (result.success) {
      this.showStatus(`${t("llm.testSuccess")} ✓`, true);
    } else {
      this.showStatus(`${t("llm.testFail")}: ${result.message}`, false);
    }
  }

  handleSave() {
    const provider = this.activeTab;
    const formData = this.readCurrentForm();

    // Update settings for current provider
    this.settings[provider] = formData;
    // Set as active provider if it has an API key
    if (formData.apiKey) {
      this.settings.activeProvider = provider;
    }

    saveLLMSettings(this.settings);
    this.showStatus(`${t("llm.saveBtn")} ✓`, true);
    setTimeout(() => this.hideStatus(), 1500);
  }

  updateI18n() {
    if (!this.panel) return;
    this.panel.querySelector("#llm-modal-title").textContent = t("llm.settingsTitle");
    this.panel.querySelector(".llm-modal-close").setAttribute("aria-label", t("llm.closeBtn"));
    this.panel.querySelector("#llm-test-btn").textContent = t("llm.testBtn");
    this.panel.querySelector("#llm-save-btn").textContent = t("llm.saveBtn");
    // Tab labels
    this.panel.querySelectorAll(".llm-tab").forEach(tab => {
      const p = tab.dataset.provider;
      tab.textContent = t(`llm.${p}Tab`);
    });
    // Field labels
    this.panel.querySelectorAll(".llm-field span").forEach(span => {
      const input = span.parentElement.querySelector("input");
      if (!input) return;
      const id = input.id;
      if (id.includes("-key")) span.textContent = t("llm.apiKey");
      else if (id.includes("-model")) span.textContent = t("llm.model");
      else if (id.includes("-endpoint")) span.textContent = t("llm.endpoint");
      else if (id.includes("-deployment")) span.textContent = t("llm.deployment");
    });
  }
}
