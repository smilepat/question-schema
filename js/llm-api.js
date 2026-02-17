// LLM API Client — Gemini, OpenAI, Azure OpenAI
import { safeGetItem, safeSetItem } from './i18n.js';

const STORAGE_KEY = "mpg-llm-settings";

const DEFAULT_SETTINGS = {
  activeProvider: null,
  gemini: { apiKey: "", model: "gemini-2.0-flash" },
  openai: { apiKey: "", model: "gpt-4o-mini" },
  azure: { apiKey: "", endpoint: "", deployment: "" }
};

export function getLLMSettings() {
  try {
    const raw = safeGetItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLLMSettings(settings) {
  safeSetItem(STORAGE_KEY, JSON.stringify(settings));
}

// --- Provider-specific API calls ---

async function callGemini(apiKey, model, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gemini API error: ${res.status}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callOpenAI(apiKey, model, prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 8192
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API error: ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callAzure(apiKey, endpoint, deployment, prompt) {
  const base = endpoint.replace(/\/+$/, "");
  const url = `${base}/openai/deployments/${deployment}/chat/completions?api-version=2024-12-01-preview`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey
    },
    body: JSON.stringify({
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 8192
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Azure API error: ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

// --- Public API ---

export async function testConnection(provider, settings) {
  const testPrompt = "Reply with exactly: OK";
  try {
    let result;
    if (provider === "gemini") {
      result = await callGemini(settings.apiKey, settings.model, testPrompt);
    } else if (provider === "openai") {
      result = await callOpenAI(settings.apiKey, settings.model, testPrompt);
    } else if (provider === "azure") {
      result = await callAzure(settings.apiKey, settings.endpoint, settings.deployment, testPrompt);
    } else {
      throw new Error(`Unknown provider: ${provider}`);
    }
    return { success: true, message: result.substring(0, 100) };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

export async function sendToLLM(provider, settings, prompt) {
  if (provider === "gemini") {
    return callGemini(settings.apiKey, settings.model, prompt);
  } else if (provider === "openai") {
    return callOpenAI(settings.apiKey, settings.model, prompt);
  } else if (provider === "azure") {
    return callAzure(settings.apiKey, settings.endpoint, settings.deployment, prompt);
  }
  throw new Error(`Unknown provider: ${provider}`);
}
