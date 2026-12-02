#!/usr/bin/env node
/**
 * ╔═════════════════════════════════════════════════════════════════════════╗
 * ║  antigravity arabic — إضافة آدم (Adam Extension)                        ║
 * ║  Adam Technology Organization — مؤسسة آدم التقنية                      ║
 * ╠═════════════════════════════════════════════════════════════════════════╣
 * ║  Supports: Windows • macOS • Linux (Desktop ASAR & IDE)                 ║
 * ╚═════════════════════════════════════════════════════════════════════════╝
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync, spawn } = require('child_process');

// ─── Offline UI, Settings & Slash Commands Dictionary ────────────────

const LOCALE_PATH = path.join(__dirname, 'locales', 'ar.json');
const UI_DICT = fs.existsSync(LOCALE_PATH)
  ? JSON.parse(fs.readFileSync(LOCALE_PATH, 'utf-8'))
  : {};
const ICON_ASSET_PATH = path.join(__dirname, 'assets', 'adam-icon.png');
const LOGO_FALLBACK_PATH = path.join(__dirname, 'assets', 'adam-logo.png');
const CHOSEN_LOGO_PATH = fs.existsSync(ICON_ASSET_PATH) ? ICON_ASSET_PATH : LOGO_FALLBACK_PATH;
const ADAM_LOGO_DATA_URI = fs.existsSync(CHOSEN_LOGO_PATH)
  ? ('data:image/png;base64,' + fs.readFileSync(CHOSEN_LOGO_PATH).toString('base64'))
  : '';

// ─── Core Extension UI CSS (Native Antigravity Design System Tokens) ─

const CORE_CSS = `
/* Adam Technology Organization — Native UI Controls, Zoom, Composer & Modal */
:root {
  --adam-chat-zoom: 1;
}

/* Native Scoped Text Zoom (Ctrl + Wheel) for Conversations, Inputs, Slash Menus, Agents & Skill/File Previews */
[data-testid="autoscroll-viewport"],
[data-print-root],
[data-testid="markdown-frontmatter"],
[data-testid="user-message-content"],
[data-testid="subagent-tab-conversation"],
[data-testid="side-question-panel"],
[data-testid="coordinator-card-latest-line"],
[data-testid="agent-input-box"],
[data-testid="input-card"] [contenteditable="true"],
[data-testid="input-card"] textarea,
[data-mention-menu],
[role="listbox"],
[data-radix-popper-content-wrapper],
[role="tooltip"],
.adam-en-composer-wrap,
.adam-msg-tr-bar,
.agy-master-tr-btn,
.agy-thought-tr-btn {
  --text-xs: calc(0.6875rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-sm: calc(0.75rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-base: calc(0.875rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-lg: calc(1rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-xl: calc(1.125rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-2xl: calc(1.25rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
  --text-3xl: calc(1.5rem * var(--adam-chat-zoom, 1) * var(--app-font-scale, 1) + var(--app-mobile-font-offset, 0rem));
}
[data-testid="autoscroll-viewport"] [data-markdown-root],
[data-print-root] [data-markdown-root],
[data-testid="markdown-frontmatter"],
[data-testid="user-message-content"],
[data-testid="user-message-content"] .whitespace-pre-wrap,
[data-testid="coordinator-card-latest-line"],
[data-testid="browser-subagent-outgoing-message-row"],
[data-testid="agent-input-box"] [data-lexical-editor="true"],
[data-testid="agent-input-box"] [data-lexical-editor="true"] p,
[data-testid="agent-input-box"] [data-lexical-editor="true"] li,
[data-testid="agent-input-box"] [data-lexical-editor="true"] span,
[data-testid="agent-input-box"] p.pointer-events-none,
[data-testid="input-card"] [contenteditable="true"],
[data-testid="input-card"] textarea,
.adam-en-textarea,
.adam-en-preview {
  font-size: calc(0.875rem * var(--adam-chat-zoom, 1)) !important;
  line-height: 1.55 !important;
}
[data-mention-menu] [data-testid="menu-option-label"],
[data-mention-menu] [data-testid="menu-option-description"],
[data-mention-menu] [data-testid="menu-section-header"],
[data-mention-menu] [data-testid="hover-card-title"],
[data-mention-menu] [data-testid="hover-card-description"],
[role="listbox"] [data-testid="menu-option-label"],
[role="listbox"] [data-testid="menu-option-description"],
[role="listbox"] [data-testid="menu-section-header"] {
  font-size: calc(0.8125rem * var(--adam-chat-zoom, 1)) !important;
  line-height: 1.45 !important;
}
[data-mention-menu] [data-testid="menu-option-trailing-label"],
[data-mention-menu] [data-testid="hover-card-subtitle"],
[role="listbox"] [data-testid="menu-option-trailing-label"] {
  font-size: calc(0.6875rem * var(--adam-chat-zoom, 1)) !important;
}
[data-mention-menu] .overflow-y-auto,
[role="listbox"] .overflow-y-auto {
  max-height: calc(220px * max(1, var(--adam-chat-zoom, 1))) !important;
}

@keyframes agy-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.agy-spin {
  animation: agy-spin 0.9s linear infinite;
}

/* Pre-Display Masking: hides raw English thinking until Arabic translation arrives */
[data-agy-pending-tr="true"] {
  position: relative;
  min-height: 28px;
}
[data-agy-pending-tr="true"] > * {
  opacity: 0 !important;
}
[data-agy-pending-tr="true"]::after {
  content: "جاري الترجمة...";
  position: absolute;
  top: 4px;
  right: 8px;
  font-size: 12px;
  color: var(--muted-foreground, #94a3b8);
  direction: rtl;
  pointer-events: none;
}

/* Hide legacy prototype buttons cleanly */
.agy-translate-btn,
.agy-translated-box,
button > .agy-inplace-tr-btn {
  display: none !important;
}

/* Preference-driven visibility rules */
html[data-adam-tr-enabled="false"] .agy-inplace-tr-btn,
html[data-adam-tr-enabled="false"] .adam-msg-tr-bar {
  display: none !important;
}
html[data-adam-per-thought="false"] .agy-thought-tr-btn {
  display: none !important;
}
html[data-adam-per-msg="false"] .adam-msg-tr-bar,
html[data-adam-per-msg="false"] .adam-msg-tr-bar:not(.adam-file-tr-bar) {
  display: none !important;
}
html[data-adam-tr-files="false"] .adam-file-tr-bar {
  display: none !important;
}

.adam-tr-host {
  position: relative !important;
}

html:not([data-adam-tr-enabled="false"]) [data-testid="worked-for-collapsible"] {
  padding-right: 98px !important;
}
html:not([data-adam-tr-enabled="false"])[data-adam-per-thought="true"] [data-testid="thinking-collapsible-trigger"] {
  padding-right: 80px !important;
}

/* Native-toned inline toggle pills ("ترجمة الكل", "ترجمة" thought, "ترجمة" chat/agent message) */
.agy-inplace-tr-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  height: 22px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  direction: rtl;
  color: var(--muted-foreground, currentColor);
  background: transparent;
  border: 1px solid var(--border, rgba(148, 163, 184, 0.25));
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.agy-master-tr-btn,
.agy-thought-tr-btn {
  position: absolute;
  top: 5px;
  right: 6px;
  left: auto !important;
  z-index: 5;
}
.agy-thought-tr-btn {
  top: 4px;
  height: 21px;
  padding: 2px 7px;
  font-size: 10.5px;
}
.agy-inplace-tr-btn:hover {
  color: var(--foreground, #f8fafc);
  background: var(--muted, rgba(148, 163, 184, 0.14));
}
.agy-inplace-tr-btn[data-active="true"] {
  color: var(--primary, #38bdf8);
  background: color-mix(in srgb, var(--primary, #38bdf8) 12%, transparent);
  border-color: color-mix(in srgb, var(--primary, #38bdf8) 38%, transparent);
}

/* Clean non-overlapping toolbar bar above eligible English chat & inter-agent messages */
.adam-msg-tr-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  margin: 0 0 3px 0;
  direction: ltr;
  pointer-events: none;
}
.adam-msg-tr-bar .agy-msg-tr-btn {
  pointer-events: auto;
  height: 20px;
  padding: 1px 7px;
  font-size: 10.5px;
  opacity: 0.72;
}
.adam-msg-tr-bar .agy-msg-tr-btn:hover,
.adam-msg-tr-bar .agy-msg-tr-btn[data-active="true"] {
  opacity: 1;
}
.adam-file-tr-bar {
  position: absolute;
  top: 8px;
  right: 16px;
  z-index: 25;
  width: auto;
  margin: 0;
  padding: 0;
}
.adam-file-tr-bar .agy-msg-tr-btn {
  background: color-mix(in srgb, var(--card, #18181b) 88%, transparent);
  backdrop-filter: blur(6px);
  height: 23px;
  padding: 2px 9px;
  font-size: 11px;
  opacity: 0.92;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.22);
}

/* Native Floating Zoom HUD (Ctrl + Wheel feedback) */
#adam-zoom-hud {
  position: fixed;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  z-index: 5120;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--card, #18181b);
  color: var(--foreground, #f4f4f5);
  border: 1px solid var(--border, rgba(128, 128, 128, 0.26));
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38);
  font-size: 12.5px;
  font-weight: 500;
  direction: rtl;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.16s ease, transform 0.16s ease;
}
#adam-zoom-hud.adam-hud-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* Native Zoom Stepper Row inside Modal */
.adam-zoom-stepper {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  direction: ltr;
}
.adam-zoom-btn {
  height: 26px;
  min-width: 28px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.25));
  background: var(--secondary, rgba(128, 128, 128, 0.15));
  color: var(--foreground, inherit);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;
}
.adam-zoom-btn:hover {
  background: var(--muted, rgba(128, 128, 128, 0.28));
}
.adam-zoom-readout {
  min-width: 48px;
  font-variant-numeric: tabular-nums;
}

/* Hide unlocalized floating tooltips momentarily until cached/instant translation applies */
[data-adam-pending-ui="1"] {
  opacity: 0 !important;
}

/* Native Antigravity Sidebar Button for "إضافة آدم" (syncs alignment & direction with Settings button) */
#adam-ext-sidebar-btn {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.25;
  color: var(--secondary-foreground, currentColor);
  background: transparent;
  border: none;
  cursor: pointer;
  user-select: none;
  direction: inherit;
  text-align: inherit;
  box-sizing: border-box;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.adam-sidebar-logo {
  width: 16px;
  height: 16px;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}
.adam-ide-logo {
  width: 18px;
  height: 18px;
  object-fit: contain;
  display: block;
}
.adam-modal-hdr-logo {
  width: 30px;
  height: 30px;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}
#adam-ext-sidebar-btn:hover {
  background: var(--sidebar-muted, rgba(128, 128, 128, 0.12));
  color: var(--foreground, currentColor);
}
#adam-ext-sidebar-btn:focus-visible {
  outline: 1px solid var(--border, currentColor);
}

/* Antigravity IDE activity bar launcher */
#adam-ext-ide-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin: 4px auto;
  border-radius: 8px;
  color: var(--foreground, currentColor);
  opacity: 0.75;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}
#adam-ext-ide-btn:hover {
  opacity: 1;
  background: var(--sidebar-muted, rgba(128, 128, 128, 0.16));
}

/* Native Antigravity Modal Shell ("إضافة آدم" Control Center) */
#adam-ext-backdrop {
  position: fixed;
  inset: 0;
  z-index: 5050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(3px);
  direction: rtl;
  -webkit-app-region: no-drag;
}
#adam-ext-modal {
  width: calc(100vw - 32px);
  max-width: 720px;
  height: min(680px, 86vh);
  max-height: 86vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: var(--background, #18181b);
  color: var(--foreground, #f4f4f5);
  border: 1px solid var(--border, rgba(128, 128, 128, 0.22));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.48);
  overflow: hidden;
  font-family: inherit;
  direction: rtl;
  text-align: right;
}
#adam-ext-modal *, #adam-ext-modal *::before, #adam-ext-modal *::after {
  box-sizing: border-box;
}
.adam-modal-hdr {
  display: flex;
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  background: var(--card, transparent);
  border-bottom: 1px solid var(--border, rgba(128, 128, 128, 0.18));
}
.adam-modal-title-wrap {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.adam-modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--foreground, inherit);
}
.adam-modal-sub {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--muted-foreground, #9ca3af);
}
.adam-modal-close {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted-foreground, #9ca3af);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.adam-modal-close:hover {
  background: var(--muted, rgba(128, 128, 128, 0.16));
  color: var(--foreground, inherit);
}
.adam-modal-body {
  padding: 16px 20px;
  display: flex;
  flex: 1 1 0% !important;
  min-height: 0 !important;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}
.adam-sec-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.adam-sec-hdr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2px;
}
.adam-sec-title {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted-foreground, #9ca3af);
}
.adam-sec-badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--secondary, rgba(128, 128, 128, 0.16));
  color: var(--secondary-foreground, inherit);
  border: 1px solid var(--border, rgba(128, 128, 128, 0.22));
}
.adam-card {
  background: var(--card, transparent);
  border: 1px solid var(--border, rgba(128, 128, 128, 0.2));
  border-radius: 12px;
  overflow: hidden;
}
.adam-opt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--border, rgba(128, 128, 128, 0.14));
  transition: opacity 0.15s ease, background-color 0.15s ease;
}
.adam-opt-row:last-child {
  border-bottom: none;
}
.adam-opt-row:hover {
  background: var(--muted, rgba(128, 128, 128, 0.06));
}
.adam-opt-row.adam-opt-dimmed {
  opacity: 0.45;
  pointer-events: none;
}
.adam-opt-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.adam-opt-label {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--foreground, inherit);
}
.adam-opt-desc {
  font-size: 12px;
  line-height: 1.45;
  color: var(--muted-foreground, #9ca3af);
}

/* Native Antigravity Switch Style (mirrors eT role="switch") */
.adam-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  flex-shrink: 0;
  cursor: pointer;
  background: var(--secondary, rgba(128, 128, 128, 0.32));
  border: 1px solid var(--border, rgba(128, 128, 128, 0.25));
  padding: 2px;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}
.adam-switch[aria-checked="true"] {
  background: var(--primary, #2563eb);
  border-color: var(--primary, #2563eb);
}
.adam-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary-foreground, #ffffff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s ease;
  transform: translateX(0);
}
/* In RTL flex container: unchecked aligns right, checked moves left (-16px) cleanly */
.adam-switch[aria-checked="true"] .adam-switch-thumb {
  transform: translateX(-16px);
}

.adam-modal-ftr {
  display: flex;
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--border, rgba(128, 128, 128, 0.18));
  background: var(--card, transparent);
  font-size: 11.5px;
  color: var(--muted-foreground, #9ca3af);
}
.adam-ftr-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.adam-btn {
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}
.adam-btn-secondary {
  border: 1px solid var(--border, rgba(128, 128, 128, 0.25));
  background: var(--secondary, rgba(128, 128, 128, 0.15));
  color: var(--secondary-foreground, inherit);
}
.adam-btn-secondary:hover {
  background: var(--muted, rgba(128, 128, 128, 0.25));
}
.adam-btn-primary {
  border: 1px solid transparent;
  background: var(--primary, #2563eb);
  color: var(--primary-foreground, #ffffff);
}
.adam-btn-primary:hover {
  opacity: 0.9;
}

/* Modal Tab Navigation */
.adam-tabs {
  display: flex !important;
  flex: 0 0 48px !important;
  flex-shrink: 0 !important;
  height: 48px !important;
  min-height: 48px !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 6px;
  padding: 8px 20px;
  background: var(--card, transparent);
  border-bottom: 1px solid var(--border, rgba(128, 128, 128, 0.16));
  overflow-x: auto;
  overflow-y: hidden;
}
.adam-tab-btn {
  display: inline-flex !important;
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  height: 32px !important;
  align-items: center !important;
  justify-content: center;
  gap: 6px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted-foreground, #9ca3af);
  font-size: 12.5px;
  line-height: 1 !important;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.adam-tab-btn:hover {
  background: var(--muted, rgba(128, 128, 128, 0.14));
  color: var(--foreground, inherit);
}
.adam-tab-btn.adam-tab-active {
  background: var(--secondary, rgba(128, 128, 128, 0.22));
  color: var(--foreground, inherit);
  border-color: var(--border, rgba(128, 128, 128, 0.28));
}

/* Skills Browser & Reader Tab */
.adam-skills-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.adam-input {
  flex: 1 1 220px;
  min-width: 0;
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.26));
  background: var(--background, transparent);
  color: var(--foreground, inherit);
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
}
.adam-input:focus {
  border-color: var(--primary, #2563eb);
}
.adam-select {
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.26));
  background: var(--secondary, rgba(128, 128, 128, 0.14));
  color: var(--foreground, inherit);
  font-size: 12px;
  font-family: inherit;
  max-width: 210px;
}
.adam-skills-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.adam-skill-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 13px;
  border-radius: 10px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.2));
  background: var(--card, transparent);
}
.adam-skill-card:hover {
  background: var(--muted, rgba(128, 128, 128, 0.06));
}
.adam-skill-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.adam-skill-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--foreground, inherit);
  direction: ltr;
  unicode-bidi: isolate;
}
.adam-skill-desc {
  font-size: 12px;
  line-height: 1.5;
  color: var(--muted-foreground, #9ca3af);
  unicode-bidi: plaintext;
}
.adam-skill-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.adam-btn-sm {
  padding: 4px 9px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.25));
  background: var(--secondary, rgba(128, 128, 128, 0.14));
  color: var(--foreground, inherit);
}
.adam-btn-sm:hover {
  background: var(--muted, rgba(128, 128, 128, 0.24));
}
.adam-skill-viewer-hdr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border, rgba(128, 128, 128, 0.18));
}
.adam-skill-md-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.65;
  padding: 8px 2px;
}
.adam-skill-md-body h1, .adam-skill-md-body h2, .adam-skill-md-body h3 {
  margin: 8px 0 2px;
  font-weight: 600;
  color: var(--foreground, inherit);
  unicode-bidi: plaintext;
}
.adam-skill-md-body p, .adam-skill-md-body li {
  margin: 0;
  unicode-bidi: plaintext;
}
.adam-skill-md-body pre {
  margin: 4px 0;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.22));
  background: var(--secondary, rgba(128, 128, 128, 0.12));
  overflow-x: auto;
  direction: ltr;
  text-align: left;
  font-size: 12px;
}
.adam-skill-md-body code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--secondary, rgba(128, 128, 128, 0.18));
  direction: ltr;
  unicode-bidi: embed;
  font-size: 11.5px;
}
.adam-util-card {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.2));
  background: var(--card, transparent);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Smart Arabic -> English Composer Bar above chat input */
.adam-en-composer-wrap {
  width: 100%;
  margin-bottom: 8px;
  border-radius: 12px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.24));
  background: var(--card, var(--secondary, rgba(24, 24, 27, 0.9)));
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  direction: rtl;
  text-align: right;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.adam-en-composer-hdr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.adam-en-composer-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--foreground, inherit);
}
.adam-en-composer-controls {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.adam-en-textarea {
  width: 100%;
  min-height: 50px;
  max-height: 150px;
  resize: vertical;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.22));
  background: var(--background, rgba(0, 0, 0, 0.18));
  color: var(--foreground, inherit);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.5;
  outline: none;
  direction: ltr;
  text-align: left;
  unicode-bidi: plaintext;
}
.adam-en-textarea[data-adam-dir="rtl"],
.adam-en-textarea:placeholder-shown {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: isolate !important;
}
.adam-en-textarea[data-adam-dir="ltr"] {
  direction: ltr !important;
  text-align: left !important;
}
.adam-en-textarea:focus {
  border-color: var(--primary, #2563eb);
}
.adam-en-preview {
  width: 100%;
  min-height: 36px;
  max-height: 120px;
  resize: vertical;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px dashed var(--border, rgba(128, 128, 128, 0.26));
  background: var(--secondary, rgba(128, 128, 128, 0.08));
  color: var(--foreground, inherit);
  font-family: inherit;
  font-size: 12px;
  line-height: 1.45;
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate !important;
  outline: none;
}

/* Type Filter Chips, Telemetry Badge & Optional Provider Panel */
.adam-chip-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.adam-type-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.24));
  background: transparent;
  color: var(--muted-foreground, #9ca3af);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.adam-type-chip:hover {
  background: var(--muted, rgba(128, 128, 128, 0.14));
  color: var(--foreground, inherit);
}
.adam-type-chip.adam-chip-active {
  background: var(--primary, #2563eb);
  border-color: var(--primary, #2563eb);
  color: var(--primary-foreground, #ffffff);
}
.adam-telemetry-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.24));
  background: var(--secondary, rgba(128, 128, 128, 0.12));
  color: var(--muted-foreground, #9ca3af);
  font-size: 11px;
  white-space: nowrap;
}
.adam-telemetry-save {
  color: #10b981;
  font-weight: 600;
}
.adam-provider-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--border, rgba(128, 128, 128, 0.14));
  background: var(--muted, rgba(128, 128, 128, 0.04));
}
.adam-field-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.adam-field-lbl {
  font-size: 12px;
  color: var(--muted-foreground, #9ca3af);
  min-width: 110px;
}

/* Strictly preserve native LTR split-pane, browser-hole & side-panel geometry (Chat left | Browser/Agent/Preview right) */
html,
body,
#root,
.agy-shell,
.agy-inset-shell,
.agy-sheet,
.agy-sheet > *,
[data-testid="sidebar-split"],
[data-testid="sidebar-split"] > *,
[data-testid="aux-pane-split"],
[data-testid="aux-pane-split"] > *,
[data-split-panes],
[data-tiling-pane],
[data-pane-id],
[data-testid="tiling-splitter"],
[data-split-root],
[data-split-root] > *,
[data-split-sash],
[data-split-sized],
[data-main-content-header],
[data-main-content-body],
[data-aux-pane-open],
[data-side-panel-open],
[data-side-panel-strip],
[data-side-panel-body],
.browser-hole-ancestor,
.browser-hole-opaque,
[data-browser-hole],
[data-testid="builtin-browser-placeholder"],
[data-testid="wcv-browser-proxy"],
[data-testid="builtin-browser-overlay-host"],
[data-testid="sidecar-iframe-slot"],
[data-testid="mcp-app-frame-slot"],
[data-testid="builtin-browser-pane"],
[data-testid="builtin-browser-pane"] *,
[data-testid="browser-pane"],
[data-testid="browser-pane"] *,
[data-testid="webview-browser-pane"],
[data-testid="webview-browser-pane"] *,
[data-testid="sidecar-iframe-slot"] *,
[data-testid="mcp-app-frame-slot"] *,
iframe,
webview,
.monaco-workbench > .monaco-grid-view,
.monaco-split-view2,
.part.sidebar,
.part.editor,
.part.auxiliarybar,
.part.panel {
  direction: ltr !important;
}
#adam-ext-backdrop,
#adam-ext-modal,
#adam-zoom-hud {
  direction: rtl !important;
}
`;

// ─── RTL CSS (Dynamically Toggleable via "إضافة آدم") ───────────────

const RTL_CSS = `
/* Adam Technology Organization — antigravity arabic (إضافة آدم / Zero-Jitter BiDi) */

/* Frame-0 Pure CSS Plaintext BiDi across chats, subagents, swarm cards, inputs, dialogs, slash menus, tooltips & skill files */
[data-markdown-root] p,
[data-markdown-root] li,
[data-markdown-root] h1,
[data-markdown-root] h2,
[data-markdown-root] h3,
[data-markdown-root] h4,
[data-markdown-root] h5,
[data-markdown-root] h6,
[data-markdown-root] blockquote,
[data-markdown-root] td,
[data-markdown-root] th,
[data-print-root] p,
[data-print-root] li,
[data-print-root] h1,
[data-print-root] h2,
[data-print-root] h3,
[data-print-root] h4,
[data-print-root] h5,
[data-print-root] h6,
[data-print-root] blockquote,
[data-print-root] td,
[data-print-root] th,
[data-testid="markdown-frontmatter"] dd,
[data-testid="markdown-frontmatter"] pre,
[data-testid="user-message-content"] .whitespace-pre-wrap,
[data-testid="user-message-content"] p,
.agy-user-bubble .whitespace-pre-wrap,
[data-testid="conversation-list-sidebar"] .truncate,
[data-testid="coordinator-welcome"] p,
[data-testid="coordinator-worker-card"] .truncate,
[data-testid="coordinator-card-latest-line"],
[data-testid="subagent-tab-conversation"] p,
[data-testid="side-question-panel"] p,
[data-testid="side-question-question"] span,
[data-testid="toast-notification"],
[data-testid="input-box-notification-card"],
[data-testid="ask-question-option-text"],
[data-testid="menu-option-description"],
[data-testid="hover-card-description"],
[data-radix-popper-content-wrapper] .truncate,
[role="dialog"]:not(.agy-inset-shell > [role="dialog"]) p,
[role="dialog"]:not(.agy-inset-shell > [role="dialog"]) .text-muted-foreground,
[role="dialog"]:not(.agy-inset-shell > [role="dialog"]) h1,
[role="dialog"]:not(.agy-inset-shell > [role="dialog"]) h2,
[role="dialog"]:not(.agy-inset-shell > [role="dialog"]) h3,
.agy-dialog p,
.agy-dialog .text-muted-foreground,
[role="tooltip"],
.compact-tooltip,
textarea:not(.monaco-editor *):not(.xterm *):not(.adam-en-textarea):not(.adam-en-preview):not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *):not([data-testid="sidecar-iframe-slot"] *):not([data-testid="mcp-app-frame-slot"] *),
input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="hidden"]):not([data-testid="browser-url-input"]):not(.monaco-editor *):not(.xterm *):not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *):not([data-testid="sidecar-iframe-slot"] *):not([data-testid="mcp-app-frame-slot"] *),
[contenteditable="true"]:not(.monaco-editor *):not(.xterm *):not([data-lexical-editor="true"]):not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *),
[contenteditable="true"]:not([data-testid="builtin-browser-pane"] *) p:not([data-adam-dir]),
[contenteditable="true"]:not([data-testid="builtin-browser-pane"] *) li:not([data-adam-dir]) {
  unicode-bidi: plaintext !important;
  text-align: start !important;
}

/* Synchronized Direction for Lexical Empty Caret, Per-Paragraph Direction & Arrow Keys */
[data-lexical-editor="true"][data-adam-dir="rtl"],
[data-lexical-editor="true"] [data-adam-dir="rtl"],
[data-lexical-editor="true"][contenteditable="true"] [data-adam-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext !important;
}
[data-lexical-editor="true"][data-adam-dir="ltr"],
[data-lexical-editor="true"] [data-adam-dir="ltr"],
[data-lexical-editor="true"][contenteditable="true"] [data-adam-dir="ltr"] {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: plaintext !important;
}
[data-lexical-editor="true"][data-adam-empty="1"],
[data-lexical-editor="true"][data-adam-dir="rtl"] [data-adam-empty="1"],
[data-lexical-editor="true"]:not([data-adam-dir="ltr"]) > p:has(> br:only-child),
[data-lexical-editor="true"]:not([data-adam-dir="ltr"]) > p:empty,
[data-testid="agent-input-box"] p.pointer-events-none,
textarea:not(.monaco-editor *):not(.xterm *):not(.adam-en-preview):placeholder-shown {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: isolate !important;
}

:is(p, li, h1, h2, h3, h4, h5, h6, blockquote, summary, details, td, th, dd, ul, ol, input, textarea, [role="paragraph"], .whitespace-pre-wrap, [data-adam-block-dir], [data-adam-ui-rtl]):not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *):not([data-testid="sidecar-iframe-slot"] *):not([data-testid="mcp-app-frame-slot"] *)[dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
}
:is(p, li, h1, h2, h3, h4, h5, h6, blockquote, summary, details, td, th, dd, ul, ol, input, textarea, [role="paragraph"], .whitespace-pre-wrap, [data-adam-block-dir], [data-adam-ui-rtl])[dir="rtl"] li {
  text-align: right !important;
}
ul[dir="rtl"]:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *),
ol[dir="rtl"]:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *) {
  direction: rtl !important;
  padding-right: 1.5rem !important;
  padding-left: 0 !important;
  list-style-position: outside !important;
}
[data-adam-block-dir="rtl"].text-left, [data-adam-block-dir="rtl"] .text-left,
:is(p, li, span, div[data-adam-block-dir])[dir="rtl"].text-left {
  text-align: right !important;
}
.agy-user-bubble [dir="rtl"] {
  text-align: right !important;
}
:is(p, li, h1, h2, h3, h4, h5, h6, blockquote, summary, details, td, th, dd, ul, ol, input, textarea, [role="paragraph"], .whitespace-pre-wrap, [data-adam-block-dir])[dir="ltr"]:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *):not([data-testid="sidecar-iframe-slot"] *):not([data-testid="mcp-app-frame-slot"] *) {
  direction: ltr !important;
  text-align: left !important;
}
:is(p, li, h1, h2, h3, h4, h5, h6, blockquote, summary, details, td, th, dd, ul, ol, input, textarea, [role="paragraph"], .whitespace-pre-wrap, [data-adam-block-dir])[dir="ltr"] li {
  text-align: left !important;
}
ul[dir="ltr"]:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *),
ol[dir="ltr"]:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *) {
  direction: ltr !important;
  padding-left: 1.5rem !important;
  padding-right: 0 !important;
  list-style-position: outside !important;
}
[data-adam-block-dir="ltr"].text-right, [data-adam-block-dir="ltr"] .text-right {
  text-align: left !important;
}
td[dir="ltr"], th[dir="ltr"] {
  text-align: left;
}

/* Fix BiDi Run Isolation on streamed inline spans */
p span, li span, h1 span, h2 span, h3 span, h4 span, h5 span, h6 span, blockquote span,
.whitespace-pre-wrap span, .leading-relaxed span {
  direction: inherit !important;
  text-align: inherit !important;
  unicode-bidi: normal !important;
}

/* Preserve strictly LTR rendering for code, paths, editors, terminals, URL bar & model names */
pre, code, kbd, samp, .monaco-editor, .monaco-editor *, .xterm, .xterm *, pre *, code *,
[data-testid="browser-url-input"], [data-model-base], [data-model-label] {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate !important;
}
p > code, li > code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
}
[data-testid="markdown-frontmatter"] dt {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate !important;
}
table:not([data-testid="builtin-browser-pane"] *):not([data-testid="browser-pane"] *):not([data-testid="webview-browser-pane"] *) {
  direction: ltr;
}
td[dir="rtl"], th[dir="rtl"] {
  text-align: right;
}

/* Re-assert structural layout, split-pane & browser-hole LTR lock above all RTL rules */
html,
body,
#root,
.agy-shell,
.agy-inset-shell,
.agy-sheet,
.agy-sheet > *,
[data-testid="sidebar-split"],
[data-testid="sidebar-split"] > *,
[data-testid="aux-pane-split"],
[data-testid="aux-pane-split"] > *,
[data-split-panes],
[data-tiling-pane],
[data-pane-id],
[data-testid="tiling-splitter"],
[data-split-root],
[data-split-root] > *,
[data-split-sash],
[data-split-sized],
[data-main-content-header],
[data-main-content-body],
[data-aux-pane-open],
[data-side-panel-open],
[data-side-panel-strip],
[data-side-panel-body],
.browser-hole-ancestor,
.browser-hole-opaque,
[data-browser-hole],
[data-testid="builtin-browser-placeholder"],
[data-testid="wcv-browser-proxy"],
[data-testid="builtin-browser-overlay-host"],
[data-testid="sidecar-iframe-slot"],
[data-testid="mcp-app-frame-slot"],
[data-testid="builtin-browser-pane"],
[data-testid="builtin-browser-pane"] *,
[data-testid="browser-pane"],
[data-testid="browser-pane"] *,
[data-testid="webview-browser-pane"],
[data-testid="webview-browser-pane"] *,
[data-testid="sidecar-iframe-slot"] *,
[data-testid="mcp-app-frame-slot"] *,
iframe,
webview,
.monaco-workbench > .monaco-grid-view,
.monaco-split-view2,
.part.sidebar,
.part.editor,
.part.auxiliarybar,
.part.panel {
  direction: ltr !important;
}
`;

const RUNTIME_INJECTION_CODE = `
// === antigravity arabic (إضافة آدم) — Adam Technology Organization ===
(function initAntigravityArabic() {
  if (typeof window === 'undefined' && typeof globalThis.window === 'undefined') return;
  const g = typeof window !== 'undefined' ? window : globalThis;
  const locHref = (g.location && typeof g.location.href === 'string') ? g.location.href : '';
  const isAntigravityOrigin = /^(?:app:|file:|vscode-file:|vscode-webview:)/i.test(locHref)
    || (/^https?:\\/\\/(?:127\\.0\\.0\\.1|localhost)(?::\\d+)?(?:\\/|$)/i.test(locHref) && (
      typeof electron_1 !== 'undefined'
      || !!(g.electronNative || g.nativeStorage || g.__adamNativeBridge)
      || (g.document && (g.document.title === 'Jetski Web' || !!g.document.querySelector('.agy-shell, [data-testid="agent-input-box"], [data-testid="conversation-view"], .monaco-workbench')))
    ));
  if (locHref && !isAntigravityOrigin) return;
  if (g.__adamExtBuild === 'adam_ext_v2' && g.__agyActiveObserver) return;
  g.__adamExtBuild = 'adam_ext_v2';

  // Expose safe read-only & encrypted provider bridge from preload into main world
  try {
    if (typeof electron_1 !== 'undefined' && electron_1.ipcRenderer && electron_1.contextBridge && !g.__adamBridgeExposed) {
      g.__adamBridgeExposed = true;
      electron_1.contextBridge.exposeInMainWorld('__adamNativeBridge', {
        listSkills: () => electron_1.ipcRenderer.invoke('adam:list-skills'),
        readSkill: (p) => electron_1.ipcRenderer.invoke('adam:read-skill', p),
        listCustomizations: () => electron_1.ipcRenderer.invoke('adam:list-customizations'),
        readMcpServer: (k) => electron_1.ipcRenderer.invoke('adam:read-mcp-server', k),
        getProviderStatus: () => electron_1.ipcRenderer.invoke('adam:get-provider-status'),
        setProviderKey: (payload) => electron_1.ipcRenderer.invoke('adam:set-provider-key', payload),
        testProvider: (payload) => electron_1.ipcRenderer.invoke('adam:test-provider', payload),
        translateExternal: (payload) => electron_1.ipcRenderer.invoke('adam:translate-external', payload)
      });
    }
  } catch (e) {}

  async function callNativeBridge(method, arg) {
    const channelMap = {
      listSkills: 'adam:list-skills',
      readSkill: 'adam:read-skill',
      listCustomizations: 'adam:list-customizations',
      readMcpServer: 'adam:read-mcp-server',
      getProviderStatus: 'adam:get-provider-status',
      setProviderKey: 'adam:set-provider-key',
      testProvider: 'adam:test-provider',
      translateExternal: 'adam:translate-external'
    };
    try {
      if (typeof electron_1 !== 'undefined' && electron_1.ipcRenderer && typeof electron_1.ipcRenderer.invoke === 'function' && channelMap[method]) {
        return await electron_1.ipcRenderer.invoke(channelMap[method], arg);
      }
    } catch (e) {}
    try {
      if (g.__adamNativeBridge && typeof g.__adamNativeBridge[method] === 'function') {
        return await g.__adamNativeBridge[method](arg);
      }
    } catch (e) {}
    return null;
  }

  const CORE_CSS = ${JSON.stringify(CORE_CSS)};
  const RTL_CSS = ${JSON.stringify(RTL_CSS)};
  const UI_DICT = ${JSON.stringify(UI_DICT)};
  const ADAM_LOGO_URI = ${JSON.stringify(ADAM_LOGO_DATA_URI)};
  const UI_DICT_LOWER = Object.create(null);
  for (const k in UI_DICT) {
    if (Object.prototype.hasOwnProperty.call(UI_DICT, k) && k.length > 3) {
      const lk = k.toLowerCase();
      if (!(lk in UI_DICT_LOWER)) UI_DICT_LOWER[lk] = UI_DICT[k];
    }
  }

  const ARABIC_RE = /[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/;
  const BLOCK_TAGS = 'p,li,h1,h2,h3,h4,h5,h6,blockquote,summary,details,td,th,dd,[role="paragraph"],.whitespace-pre-wrap';
  const LAYOUT_CONTAINER_SELECTOR = 'html, body, #root, .agy-shell, .agy-inset-shell, .agy-sheet, [data-split-panes], [data-tiling-pane], [data-pane-id], [data-testid="tiling-splitter"], [data-split-root], [data-split-sash], [data-split-sized], [data-main-content-header], [data-main-content-body], [data-aux-pane-open], [data-side-panel-open], [data-side-panel-strip], [data-side-panel-body], .browser-hole-ancestor, .browser-hole-opaque, [data-browser-hole], [data-testid="builtin-browser-placeholder"], [data-testid="wcv-browser-proxy"], [data-testid="builtin-browser-overlay-host"], .monaco-workbench, .monaco-split-view2, .part.sidebar, .part.editor, .part.auxiliarybar, .part.panel';
  const BROWSER_SANDBOX_SELECTOR = '[data-testid="builtin-browser-pane"], [data-testid="browser-pane"], [data-testid="webview-browser-pane"], [data-testid="builtin-browser-placeholder"], [data-testid="wcv-browser-proxy"], [data-testid="builtin-browser-overlay-host"], [data-testid="sidecar-iframe-slot"], [data-testid="mcp-app-frame-slot"], [data-browser-hole], webview, iframe';
  const SKIP_SELECTOR = 'pre, .monaco-editor, .xterm, .agy-inplace-tr-btn, .adam-ext-ui, svg, [contenteditable="true"], [contenteditable=""], [data-model-base], [data-model-label], [data-testid="builtin-browser-pane"], [data-testid="browser-pane"], [data-testid="webview-browser-pane"], [data-testid="sidecar-iframe-slot"], [data-testid="mcp-app-frame-slot"], [data-browser-hole], webview, iframe';
  const PREFS_KEY = 'antigravity_arabic_prefs';
  const CACHE_KEY = 'adam_tr_cache_v1';
  const MAX_PERSISTED_CACHE = 2000;
  const MIN_ZOOM = 0.7;
  const MAX_ZOOM = 2.2;

  const DEFAULT_PREFS = {
    localizeUI: true,
    rtlEnabled: true,
    translationEnabled: true,
    autoTranslateThoughts: false,
    perThoughtButton: true,
    perMessageButton: true,
    translateSkillFiles: true,
    ctrlWheelZoom: true,
    chatZoom: 1,
    autoTranslateMessages: false,
    persistTrCache: true,
    showPromptTranslator: false,
    alwaysShowPromptTranslator: false,
    autoTranslatePrompt: false,
    translationProvider: 'google',
    ollamaUrl: 'http://127.0.0.1:11434',
    ollamaModel: 'qwen2.5:7b',
    geminiModel: 'gemini-2.5-flash',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiModel: 'gpt-4o-mini',
    providerFallbackGoogle: true
  };

  // Strict guard: never translate AI model identifiers
  const MODEL_NAME_RE = /^(?:Gemini(?:\\s+\\d+(?:\\.\\d+)?)?(?:\\s+(?:Pro|Flash|Ultra|Nano|Neon|Argon|Hydrogen|Carbon|Helium|Oxygen|Nitrogen|Experimental|Thinking|Lite|Mini|Preview))?(?:\\s*\\([^)]+\\))?|Claude(?:\\s+(?:\\d+(?:\\.\\d+)?|Opus|Sonnet|Haiku))+(?:\\s+\\d+(?:\\.\\d+)?)?(?:\\s*\\([^)]+\\))?|GPT[-\\s]*(?:OSS|4o?|5|o[1-9])(?:[^\\n]{0,30})?|Orchestrator(?:\\s*\\([^)]+\\))?|o[134](?:-mini|-pro)?|DeepSeek[-\\s]?[VR]\\d[^\\n]{0,20}|Llama[-\\s]?\\d[^\\n]{0,20})$/i;

  const trCache = g.__agyTrCache || (g.__agyTrCache = new Map());
  const origNodeText = g.__agyOrigNodeText || (g.__agyOrigNodeText = new WeakMap());
  const origUiText = g.__agyOrigUiText || (g.__agyOrigUiText = new WeakMap());
  const origAttrMap = g.__agyOrigAttrMap || (g.__agyOrigAttrMap = new WeakMap());
  const userManualOrigBlocks = g.__agyUserManualOrigBlocks || (g.__agyUserManualOrigBlocks = new WeakSet());
  const thoughtTimers = new WeakMap();
  const msgTimers = new WeakMap();

  function loadPrefs() {
    try {
      const raw = g.localStorage.getItem(PREFS_KEY) || g.localStorage.getItem('adam_extension_prefs_v2');
      if (raw) {
        const parsed = Object.assign({}, DEFAULT_PREFS, JSON.parse(raw));
        // Enforce prompt translator stays hidden on startup unless user opted to pin it open on every launch
        if (!parsed.alwaysShowPromptTranslator) {
          parsed.showPromptTranslator = false;
        }
        return parsed;
      }
      const prevRaw = g.localStorage.getItem('adam_extension_prefs_v1');
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        return Object.assign({}, DEFAULT_PREFS, {
          localizeUI: prev.localizeUI !== false,
          rtlEnabled: prev.rtlEnabled !== false,
          translationEnabled: prev.translationEnabled !== false,
          perThoughtButton: prev.perThoughtButton !== false,
          autoTranslateThoughts: false,
          showPromptTranslator: false,
          alwaysShowPromptTranslator: false
        });
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_PREFS);
  }

  let currentPrefs = loadPrefs();

  function loadPersistedCache() {
    if (!currentPrefs.persistTrCache) return;
    try {
      const raw = g.localStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const entries = JSON.parse(raw);
      if (Array.isArray(entries)) {
        for (const pair of entries) {
          if (Array.isArray(pair) && pair.length === 2 && !trCache.has(pair[0])) {
            trCache.set(pair[0], pair[1]);
          }
        }
      }
    } catch (e) {}
  }

  let cacheSaveTimer = null;
  function schedulePersistCache() {
    if (!currentPrefs.persistTrCache) return;
    if (cacheSaveTimer) clearTimeout(cacheSaveTimer);
    cacheSaveTimer = setTimeout(() => {
      try {
        const arr = Array.from(trCache.entries());
        const sliced = arr.length > MAX_PERSISTED_CACHE ? arr.slice(arr.length - MAX_PERSISTED_CACHE) : arr;
        g.localStorage.setItem(CACHE_KEY, JSON.stringify(sliced));
      } catch (e) {}
    }, 500);
  }

  loadPersistedCache();

  function savePrefs(patch) {
    currentPrefs = Object.assign({}, currentPrefs, patch);
    try {
      g.localStorage.setItem(PREFS_KEY, JSON.stringify(currentPrefs));
      g.localStorage.setItem('agy_auto_tr_all', currentPrefs.autoTranslateThoughts ? 'true' : 'false');
    } catch (e) {}
    return currentPrefs;
  }

  function applyPrefsAttributes() {
    try {
      const doc = g.document;
      if (!doc || !doc.documentElement) return;
      doc.documentElement.setAttribute('data-adam-tr-enabled', currentPrefs.translationEnabled ? 'true' : 'false');
      doc.documentElement.setAttribute('data-adam-per-thought', currentPrefs.perThoughtButton ? 'true' : 'false');
      doc.documentElement.setAttribute('data-adam-per-msg', currentPrefs.perMessageButton ? 'true' : 'false');
      doc.documentElement.setAttribute('data-adam-tr-files', currentPrefs.translateSkillFiles !== false ? 'true' : 'false');
    } catch (e) {}
  }

  function clampZoom(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 1;
    return Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, n)) * 100) / 100;
  }

  function applyChatZoom() {
    try {
      const doc = g.document;
      if (!doc || !doc.documentElement) return;
      const z = clampZoom(currentPrefs.chatZoom);
      currentPrefs.chatZoom = z;
      doc.documentElement.style.setProperty('--adam-chat-zoom', String(z));
    } catch (e) {}
  }

  let zoomHudTimer = null;
  function showZoomHud(zoom) {
    try {
      const doc = g.document;
      if (!doc || !doc.body) return;
      let hud = doc.getElementById('adam-zoom-hud');
      if (!hud) {
        hud = doc.createElement('div');
        hud.id = 'adam-zoom-hud';
        hud.className = 'adam-ext-ui';
        doc.body.appendChild(hud);
      }
      const pct = Math.round(clampZoom(zoom) * 100);
      hud.textContent = 'حجم النص: ' + pct + '%';
      hud.classList.add('adam-hud-visible');
      if (zoomHudTimer) clearTimeout(zoomHudTimer);
      zoomHudTimer = setTimeout(() => {
        if (hud && hud.isConnected) hud.classList.remove('adam-hud-visible');
      }, 1100);
    } catch (e) {}
  }

  function setChatZoom(nextZoom, showHud) {
    const clamped = clampZoom(nextZoom);
    savePrefs({ chatZoom: clamped });
    applyChatZoom();
    if (showHud) showZoomHud(clamped);
    const readout = g.document && g.document.getElementById('adam-zoom-readout');
    if (readout) readout.textContent = Math.round(clamped * 100) + '%';
    return clamped;
  }

  function normalizeWindowsFileUri(raw) {
    if (typeof raw !== 'string') return raw;
    const trimmed = raw.trim();
    if (/^[A-Za-z]:[/\\\\]/.test(trimmed)) {
      return 'file:///' + trimmed.replace(/\\\\/g, '/');
    }
    if (/^file:\\/\\/(?=[A-Za-z]:)/i.test(trimmed)) {
      return 'file:///' + trimmed.slice(7).replace(/\\\\/g, '/');
    }
    if (/^file:\\/(?=[A-Za-z]:)/i.test(trimmed)) {
      return 'file:///' + trimmed.slice(6).replace(/\\\\/g, '/');
    }
    return raw;
  }

  function fixWindowsLinksInRoot(root) {
    if (!root || root.nodeType !== 1) return;
    const links = [];
    if (root.matches && root.matches('a[href]')) links.push(root);
    if (root.querySelectorAll) root.querySelectorAll('a[href]').forEach(a => links.push(a));
    for (const a of links) {
      const href = a.getAttribute('href');
      if (!href) continue;
      const fixed = normalizeWindowsFileUri(href);
      if (fixed !== href) a.setAttribute('href', fixed);
    }
  }

  if (!g.__agyZombiePatch && typeof Element !== 'undefined') {
    g.__agyZombiePatch = true;
    const origRemove = Element.prototype.remove;
    Element.prototype.remove = function() {
      if (this && this.classList && this.classList.contains('agy-translate-btn')) return;
      return origRemove.apply(this, arguments);
    };
  }

  // Adaptive monochrome SVGs matching Antigravity icons (currentColor)
  const SVG_TRANSLATE = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';
  const SVG_LOADER = '<svg class="agy-spin" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';
  const SVG_ACTIVE = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

  function injectStyles() {
    try {
      const doc = g.document;
      if (!doc) return;
      const head = doc.head || doc.documentElement;

      const legacyCore = doc.getElementById('antigravity_arabic_core_styles');
      if (legacyCore) legacyCore.remove();
      const legacyRtl = doc.getElementById('antigravity_arabic_rtl_styles');
      if (legacyRtl) legacyRtl.remove();

      const coreId = 'adam_ext_core_styles';
      let coreEl = doc.getElementById(coreId);
      if (!coreEl) {
        coreEl = doc.createElement('style');
        coreEl.id = coreId;
        head.appendChild(coreEl);
      }
      if (coreEl.textContent !== CORE_CSS) coreEl.textContent = CORE_CSS;

      const rtlId = 'adam_ext_rtl_styles';
      let rtlEl = doc.getElementById(rtlId);
      if (!rtlEl) {
        rtlEl = doc.createElement('style');
        rtlEl.id = rtlId;
        head.appendChild(rtlEl);
      }
      if (rtlEl.textContent !== RTL_CSS) rtlEl.textContent = RTL_CSS;
      rtlEl.disabled = !currentPrefs.rtlEnabled;

      applyChatZoom();
      applyPrefsAttributes();
      sanitizeProtectedLayouts(doc);
    } catch (e) {}
  }

  function isProtectedLayoutOrBrowser(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches && el.matches(LAYOUT_CONTAINER_SELECTOR)) return true;
    if (el.parentElement && el.parentElement.matches && el.parentElement.matches('[data-split-root]')) return true;
    if (el.closest && el.closest(BROWSER_SANDBOX_SELECTOR)) return true;
    return false;
  }

  function sanitizeProtectedLayouts(doc) {
    try {
      if (!doc) return;
      const nodes = [];
      if (doc.documentElement) nodes.push(doc.documentElement);
      if (doc.body) nodes.push(doc.body);
      if (doc.querySelectorAll) {
        doc.querySelectorAll(LAYOUT_CONTAINER_SELECTOR + ', [data-split-root] > *, ' + BROWSER_SANDBOX_SELECTOR).forEach(el => nodes.push(el));
      }
      for (const el of nodes) {
        if (!el || el.nodeType !== 1) continue;
        if (el.getAttribute && el.getAttribute('dir') === 'rtl') el.removeAttribute('dir');
        if (el.hasAttribute && el.hasAttribute('data-adam-dir')) el.removeAttribute('data-adam-dir');
        if (el.hasAttribute && el.hasAttribute('data-adam-block-dir')) el.removeAttribute('data-adam-block-dir');
        if (el.style && el.style.direction === 'rtl') {
          el.style.direction = '';
          if (el.style.textAlign === 'right') el.style.textAlign = '';
        }
        if (el.classList && el.classList.contains('adam-tr-host')) el.classList.remove('adam-tr-host');
      }
    } catch (e) {}
  }

  function isProtectedModelName(str) {
    if (!str) return false;
    return MODEL_NAME_RE.test(str.trim());
  }

  function isProtectedModelNode(el) {
    if (!el || !el.closest) return false;
    if (el.closest('[data-model-base], [data-testid="model-selector-effort-group"]')) return true;
    const item = el.closest('[data-testid="model-selector-item"]');
    if (item) {
      const labelAttr = item.getAttribute('data-model-label') || '';
      const txt = (el.textContent || '').trim();
      if (txt && (txt === labelAttr.trim() || el.closest('span.truncate.text-left'))) return true;
    }
    return false;
  }

  function formatArDurationUnit(numStr, unit) {
    const n = parseInt(numStr, 10);
    if (unit === 's') {
      if (n === 1) return 'ثانية';
      if (n === 2) return 'ثانيتين';
      if (n >= 3 && n <= 10) return n + ' ثوانٍ';
      return n + ' ثانية';
    }
    if (unit === 'm') {
      if (n === 1) return 'دقيقة';
      if (n === 2) return 'دقيقتين';
      if (n >= 3 && n <= 10) return n + ' دقائق';
      return n + ' دقيقة';
    }
    if (unit === 'h') {
      if (n === 1) return 'ساعة';
      if (n === 2) return 'ساعتين';
      if (n >= 3 && n <= 10) return n + ' ساعات';
      return n + ' ساعة';
    }
    if (unit === 'd') {
      if (n === 1) return 'يوم واحد';
      if (n === 2) return 'يومين';
      if (n >= 3 && n <= 10) return n + ' أيام';
      return n + ' يوماً';
    }
    return numStr + unit;
  }

  function formatCompactArDuration(rawDuration) {
    const trimmed = String(rawDuration || '').trim();
    if (trimmed === '<1s' || trimmed === '< 1s') return 'أقل من ثانية';
    if (trimmed === '<1m' || trimmed === '< 1m') return 'أقل من دقيقة';
    const matches = [...trimmed.matchAll(/(\\d+)\\s*([dhms])/gi)];
    if (matches.length === 0) return formatArEnglishDurationPhrase(trimmed);
    return matches.map(m => formatArDurationUnit(m[1], m[2].toLowerCase())).join(' و ');
  }

  function formatArDurationStr(rawDuration) {
    const trimmed = rawDuration.trim();
    if (trimmed === '<1s' || trimmed === '< 1s') return 'أقل من ثانية';
    const matches = [...trimmed.matchAll(/(\\d+)([smh])/g)];
    if (matches.length === 0) return trimmed;
    return matches.map(m => formatArDurationUnit(m[1], m[2])).join(' و ');
  }

  function localizeStepSummary(raw) {
    const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
    const map = {
      'Explored': 'استكشف',
      'Explored files': 'استكشف الملفات',
      'ran commands': 'شغّل أوامر',
      'Ran commands': 'شغّل أوامر',
      'edited files': 'عدّل ملفات',
      'Edited files': 'عدّل ملفات',
      'searched': 'بحث',
      'Searched': 'بحث',
      'read files': 'قرأ ملفات'
    };
    return parts.map(p => map[p] || p).join('، ');
  }

  function detectStrongDirection(raw, opts) {
    let probe = String(raw || '');
    if (opts && opts.stripLeadingTokens) {
      probe = probe.replace(/^(?:\\s*(?:\\/[a-zA-Z0-9_-]+|@[^\\s]+))+\\s*/g, '');
    }
    const arM = probe.match(ARABIC_RE);
    const enM = probe.match(/[A-Za-z]/);
    if (arM && (!enM || arM.index <= enM.index)) return 'rtl';
    if (enM) return 'ltr';
    return '';
  }

  function fixBlockElement(el) {
    if (!currentPrefs.rtlEnabled) return;
    if (!el || !el.tagName) return;
    const tag = el.tagName;
    if (tag === 'PRE' || tag === 'CODE' || tag === 'STYLE' || tag === 'SCRIPT' || tag === 'SVG') return;
    if (isProtectedLayoutOrBrowser(el)) return;
    if (el.isContentEditable || (el.closest && el.closest(SKIP_SELECTOR))) return;

    const dir = detectStrongDirection(el.textContent, { stripLeadingTokens: true });
    const curDir = el.getAttribute('dir');
    if (dir === 'rtl') {
      if (curDir !== 'rtl' || el.style.direction !== 'rtl' || el.getAttribute('data-adam-block-dir') !== 'rtl') {
        el.setAttribute('dir', 'rtl');
        el.setAttribute('data-adam-block-dir', 'rtl');
        el.style.direction = 'rtl';
        el.style.textAlign = 'right';
      }
    } else if (dir === 'ltr') {
      if (curDir !== 'ltr' || el.style.direction !== 'ltr' || el.getAttribute('data-adam-block-dir') !== 'ltr') {
        el.setAttribute('dir', 'ltr');
        el.setAttribute('data-adam-block-dir', 'ltr');
        el.style.direction = 'ltr';
        el.style.textAlign = 'left';
      }
    } else if (curDir || el.hasAttribute('data-adam-block-dir')) {
      el.removeAttribute('dir');
      el.removeAttribute('data-adam-block-dir');
      el.style.direction = '';
      el.style.textAlign = '';
    }

    el.querySelectorAll('span[dir], span[style*="direction"], b[dir], strong[dir], em[dir], i[dir], a[dir]').forEach(child => {
      if (child.classList && (child.classList.contains('agy-inplace-tr-btn') || child.closest('.adam-ext-ui'))) return;
      if (isProtectedLayoutOrBrowser(child)) return;
      if (child.hasAttribute('dir')) child.removeAttribute('dir');
      if (child.style.direction) child.style.direction = '';
      if (child.style.textAlign) child.style.textAlign = '';
    });
  }

  function fixInputField(el) {
    if (!currentPrefs.rtlEnabled || !el || !el.tagName) return;
    if (isProtectedLayoutOrBrowser(el)) return;
    if (el.isContentEditable || (el.closest && el.closest(SKIP_SELECTOR))) return;
    if (el.getAttribute('data-testid') === 'browser-url-input') return;
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (el.tagName === 'INPUT' && /^(checkbox|radio|range|color|file|hidden|number)$/.test(type)) return;

    const val = el.value || '';
    if (val.trim().length > 0) {
      const dir = detectStrongDirection(val, { stripLeadingTokens: false });
      if (dir === 'rtl') {
        if (el.getAttribute('dir') !== 'rtl' || el.style.direction !== 'rtl') {
          el.setAttribute('dir', 'rtl');
          el.setAttribute('data-adam-block-dir', 'rtl');
          el.style.direction = 'rtl';
          el.style.textAlign = 'right';
        }
      } else if (dir === 'ltr') {
        if (el.getAttribute('dir') !== 'ltr' || el.style.direction !== 'ltr') {
          el.setAttribute('dir', 'ltr');
          el.setAttribute('data-adam-block-dir', 'ltr');
          el.style.direction = 'ltr';
          el.style.textAlign = 'left';
        }
      }
    } else if (ARABIC_RE.test(el.getAttribute('placeholder') || '')) {
      el.setAttribute('dir', 'rtl');
      el.setAttribute('data-adam-block-dir', 'rtl');
      el.style.direction = 'rtl';
      el.style.textAlign = 'right';
    } else if (el.getAttribute('dir') === 'rtl' || el.getAttribute('dir') === 'ltr') {
      el.removeAttribute('dir');
      el.removeAttribute('data-adam-block-dir');
      el.style.direction = '';
      el.style.textAlign = '';
    }
  }

  function fixSingleList(list) {
    if (!currentPrefs.rtlEnabled) return;
    if (isProtectedLayoutOrBrowser(list)) return;
    if (!list || list.isContentEditable || (list.closest && list.closest(SKIP_SELECTOR))) return;
    const items = list.querySelectorAll(':scope > li');
    if (items.length === 0) return;
    let rtlCount = 0;
    let ltrCount = 0;
    items.forEach(li => {
      const liDir = li.getAttribute('dir') || detectStrongDirection(li.textContent, { stripLeadingTokens: true });
      if (liDir === 'rtl') rtlCount++;
      else if (liDir === 'ltr') ltrCount++;
    });
    const curDir = list.getAttribute('dir');
    if (rtlCount > items.length / 2) {
      if (curDir !== 'rtl') {
        list.setAttribute('dir', 'rtl');
        list.setAttribute('data-adam-block-dir', 'rtl');
        list.style.direction = 'rtl';
      }
    } else if (ltrCount > 0) {
      if (curDir !== 'ltr') {
        list.setAttribute('dir', 'ltr');
        list.setAttribute('data-adam-block-dir', 'ltr');
        list.style.direction = 'ltr';
      }
    } else if (curDir) {
      list.removeAttribute('dir');
      list.removeAttribute('data-adam-block-dir');
      list.style.direction = '';
    }
  }

  function fixSingleSidebarItem(el) {
    if (!currentPrefs.rtlEnabled) return;
    if (!el || isProtectedLayoutOrBrowser(el)) return;
    if (el.closest && el.closest(BLOCK_TAGS + ', .adam-ext-ui')) return;
    if (!el.closest || !el.closest('[data-testid="conversation-list-sidebar"], .monaco-list-row')) return;
    const dir = detectStrongDirection(el.textContent, { stripLeadingTokens: false });
    if (dir === 'rtl' && el.getAttribute('dir') !== 'rtl') {
      el.setAttribute('dir', 'rtl');
      el.setAttribute('data-adam-block-dir', 'rtl');
      el.style.direction = 'rtl';
      el.style.textAlign = 'right';
    } else if (dir !== 'rtl' && el.getAttribute('dir') === 'rtl') {
      el.removeAttribute('dir');
      el.removeAttribute('data-adam-block-dir');
      el.style.direction = '';
      el.style.textAlign = '';
    }
  }

  function setSafeUiTextNode(tn, nextStr) {
    if (!tn || tn.nodeValue === nextStr) return;
    if (!ARABIC_RE.test(tn.nodeValue) || !origUiText.has(tn)) {
      origUiText.set(tn, tn.nodeValue);
    }
    tn.nodeValue = nextStr;
  }

  function setSafeUiElText(el, nextStr) {
    if (!el) return;
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tn = walker.nextNode();
    if (tn) setSafeUiTextNode(tn, nextStr);
  }

  function localizeWorkedForSpan(span) {
    if (!span || !currentPrefs.localizeUI) return;
    const t = span.textContent.trim();
    if (t === 'Working' || t === 'Working...') {
      setSafeUiElText(span, 'جاري العمل...');
      return;
    }
    const m = t.match(/^Worked for\\s+(.+)$/);
    if (m) setSafeUiElText(span, 'استغرق العمل ' + formatArDurationStr(m[1]));
  }

  function localizeThoughtSpan(span) {
    if (!span || !currentPrefs.localizeUI || (span.closest && span.closest('.agy-inplace-tr-btn'))) return;
    const t = span.textContent.trim();
    if (t === 'Thinking' || t === 'Thinking...') {
      setSafeUiElText(span, 'جاري التفكير...');
      return;
    }
    const m = t.match(/^Thought for\\s+(.+)$/);
    if (m) setSafeUiElText(span, 'فكّر لمدة ' + formatArDurationStr(m[1]));
  }

  const VERB_MAP = {
    'Ran': 'تم تشغيل',
    'Analyzed': 'تم تحليل',
    'Edited': 'تم تعديل',
    'Created': 'تم إنشاء',
    'Searched': 'تم البحث',
    'Deleted': 'تم حذف',
    'Listed': 'تم سرد',
    'Checked': 'تم فحص',
    'Read': 'تمت قراءة'
  };

  function localizeToolChipSpan(span) {
    if (!span || !currentPrefs.localizeUI || (span.closest && span.closest('pre, code, .monaco-editor, .xterm'))) return;
    const txt = span.textContent.trim();
    if (VERB_MAP[txt]) {
      setSafeUiElText(span, VERB_MAP[txt]);
      return;
    }
    if (/^(Explored|Searched|Ran|Edited)/i.test(txt)) {
      const ar = localizeStepSummary(txt);
      if (ar !== txt) setSafeUiElText(span, ar);
    }
  }

  function formatArEnglishDurationPhrase(phrase) {
    let out = phrase.trim();
    out = out.replace(/(\\d+)\\s*days?/gi, (_, n) => {
      const k = parseInt(n, 10);
      return k === 1 ? 'يوم واحد' : (k === 2 ? 'يومين' : (k <= 10 ? k + ' أيام' : k + ' يوماً'));
    });
    out = out.replace(/(\\d+)\\s*hours?/gi, (_, n) => {
      const k = parseInt(n, 10);
      return k === 1 ? 'ساعة واحدة' : (k === 2 ? 'ساعتين' : (k <= 10 ? k + ' ساعات' : k + ' ساعة'));
    });
    out = out.replace(/(\\d+)\\s*minutes?/gi, (_, n) => {
      const k = parseInt(n, 10);
      return k === 1 ? 'دقيقة واحدة' : (k === 2 ? 'دقيقتين' : (k <= 10 ? k + ' دقائق' : k + ' دقيقة'));
    });
    out = out.replace(/,\\s*/g, ' و ');
    return out;
  }

  function formatCompactLimitLabel(nStr, unit) {
    const u = unit.toLowerCase();
    const k = parseInt(nStr, 10);
    if (u === 'h') return k === 1 ? 'حد الساعة' : 'حد الـ ' + k + ' ساعات';
    if (u === 'd') return k === 1 ? 'الحد اليومي' : (k === 7 ? 'الحد الأسبوعي' : 'حد الـ ' + k + ' أيام');
    if (u === 'm') return 'حد الـ ' + k + ' دقائق';
    if (u === 's') return 'حد الـ ' + k + ' ثوانٍ';
    return 'حد ' + nStr + unit;
  }

  function localizeDynamicUI(str) {
    if (!str) return null;
    if (isProtectedModelName(str)) return null;
    if (UI_DICT[str]) return UI_DICT[str];
    if (str.length > 3) {
      const lowerHit = UI_DICT_LOWER[str.toLowerCase()];
      if (lowerHit) return lowerHit;
    }

    let m;
    if ((m = str.match(/^(\\d+)\\s*%\\s*left$/i))) {
      return m[1] + '% متبقٍ';
    }
    if ((m = str.match(/^(\\d+)([smhd])\\s+limit$/i))) {
      return formatCompactLimitLabel(m[1], m[2]);
    }
    if ((m = str.match(/^Resets in\\s+(.+)$/i))) {
      return 'يتجدد خلال ' + formatCompactArDuration(m[1]);
    }
    if ((m = str.match(/^(Daily|Weekly|\\d+[smhd])\\s+limit,\\s*resets in\\s+(.+)$/i))) {
      const w = m[1].toLowerCase();
      const prefix = w === 'daily'
        ? 'الحد اليومي'
        : (w === 'weekly' ? 'الحد الأسبوعي' : localizeDynamicUI(m[1] + ' limit'));
      return prefix + '، يتجدد خلال ' + formatCompactArDuration(m[2]);
    }
    if ((m = str.match(/^(\\d+) files? changed$/i))) {
      const n = parseInt(m[1], 10);
      return n === 1 ? 'تم تعديل ملف واحد' : (n === 2 ? 'تم تعديل ملفين' : 'تم تعديل ' + n + ' ملفات');
    }
    if ((m = str.match(/^Turn (\\d+) of (\\d+)$/))) {
      return 'الدور ' + m[1] + ' من ' + m[2];
    }
    if ((m = str.match(/^Load older messages, showing (\\d+) of (\\d+)$/))) {
      return 'تحميل الرسائل الأقدم (عرض ' + m[1] + ' من ' + m[2] + ')';
    }
    if ((m = str.match(/^Select model, current: (.+)$/))) {
      return 'اختيار النموذج، الحالي: ' + m[1];
    }
    if ((m = str.match(/^New Conversation in (.+)$/))) {
      return 'محادثة جديدة في ' + m[1];
    }
    if ((m = str.match(/^Your Plan:\\s*(.+)$/i))) {
      return 'خطتك: ' + m[1];
    }
    if ((m = str.match(/^(.+?)\\s+Weekly Limit$/))) {
      return 'الحد الأسبوعي لنموذج ' + m[1];
    }
    if ((m = str.match(/^(.+?)\\s+(?:Five Hour|5-Hour) Limit$/))) {
      return 'حد الـ 5 ساعات لنموذج ' + m[1];
    }
    if ((m = str.match(/^You have used some of your weekly limit, it will fully refresh in (.+?)\\.?$/i))) {
      return 'لقد استهلكت جزءاً من حدك الأسبوعي، وسيتجدد بالكامل خلال ' + formatCompactArDuration(m[1]) + '.';
    }
    if ((m = str.match(/^You have used some of your 5-hour limit, it will fully refresh in (.+?)\\.?$/i))) {
      return 'لقد استهلكت جزءاً من حد الـ 5 ساعات، وسيتجدد بالكامل خلال ' + formatCompactArDuration(m[1]) + '.';
    }
    if ((m = str.match(/^You have hit your weekly limit, it refreshes in (.+?)\\.\\s*If on a supported paid plan.*$/i))) {
      return 'لقد استهلكت كامل حدك الأسبوعي، وسيتجدد خلال ' + formatCompactArDuration(m[1]) + '. إذا كنت مشتركاً في خطة مدفوعة مدعومة يمكنك استخدام رصيد الذكاء الاصطناعي مؤقتاً أو الترقية لفئة أعلى.';
    }
    if ((m = str.match(/^You have hit your 5-hour limit, it refreshes in (.+?)\\./i))) {
      return 'لقد استهلكت كامل حد الـ 5 ساعات، وسيتجدد خلال ' + formatCompactArDuration(m[1]) + '.';
    }
    if ((m = str.match(/^Your quota for (.+?) will reset on ([^.]+)\\.\\s*Switch to another available model to continue\\.?(.*)$/i))) {
      const rest = m[3] ? (' ' + (localizeDynamicUI(m[3].trim()) || m[3].trim())) : '';
      return 'ستتجدد حصتك لنموذج ' + m[1] + ' في ' + m[2] + '. بدّل إلى نموذج متاح آخر للمتابعة.' + rest;
    }
    if ((m = str.match(/^Your quota for (.+?) has been reached\\.\\s*Switch to another available model to continue\\.?(.*)$/i))) {
      const rest = m[2] ? (' ' + (localizeDynamicUI(m[2].trim()) || m[2].trim())) : '';
      return 'بلغت الحد الأقصى لحصة نموذج ' + m[1] + '. بدّل إلى نموذج متاح آخر للمتابعة.' + rest;
    }
    if ((m = str.match(/^Your plan's baseline quota will refresh on ([^.]+)\\.?$/i))) {
      return 'ستتجدد الحصة الأساسية لخطتك في ' + m[1] + '.';
    }
    if ((m = str.match(/^You can upgrade to a (.+?) plan to receive higher rate limits\\.?$/i))) {
      return 'يمكنك الترقية إلى خطة ' + m[1] + ' للحصول على حدود استخدام أعلى.';
    }
    if ((m = str.match(/^Show (\\d+) earlier steps$/i))) {
      return 'عرض ' + m[1] + ' خطوات سابقة';
    }
    if ((m = str.match(/^Wants to run:\\s*(.+)$/i))) {
      return 'يرغب في تشغيل: ' + m[1];
    }
    if ((m = str.match(/^Open (.+)$/i)) && !/^Open in /i.test(str)) {
      return 'فتح ' + m[1];
    }
    if ((m = str.match(/^Stop (.+)$/i)) && !isProtectedModelName(m[1])) {
      return 'إيقاف ' + m[1];
    }
    if (str === 'Ran command') return 'تشغيل أمر';
    if (str === 'Ran background command') return 'تشغيل أمر في الخلفية';
    if (str === 'Checked command status') return 'فحص حالة الأمر';
    return null;
  }

  let dialogFallbackQueue = [];
  let dialogFallbackTimer = null;

  function applyCompositeTranslation(el, tns, tr, rtlWanted) {
    if (!el || !el.isConnected || !tns || tns.length === 0) return;
    let firstWritten = false;
    for (const tn of tns) {
      if (!tn || !tn.isConnected) continue;
      if (!origUiText.has(tn)) origUiText.set(tn, tn.nodeValue);
      if (!firstWritten) {
        tn.nodeValue = tr;
        firstWritten = true;
      } else {
        tn.nodeValue = '';
      }
    }
    el.setAttribute('data-adam-composite-owned', '1');
    if (rtlWanted && currentPrefs.rtlEnabled && !isProtectedLayoutOrBrowser(el) && el.getAttribute('dir') !== 'rtl') {
      el.setAttribute('dir', 'rtl');
      el.setAttribute('data-adam-ui-rtl', '1');
      el.style.textAlign = 'right';
    }
  }

  function canApplyUiRtlToNode(pe) {
    if (!pe || isProtectedLayoutOrBrowser(pe)) return false;
    if (pe.closest && pe.closest('.agy-inset-shell > [role="dialog"]')) return false;
    if (pe.children && pe.children.length > 0) {
      try {
        const disp = (g.getComputedStyle && g.getComputedStyle(pe).display) || '';
        if (/flex|grid/i.test(disp)) return false;
      } catch (e) {}
    }
    return true;
  }

  function scheduleDialogFallbackTranslate(immediate) {
    if (!currentPrefs.localizeUI) return;
    if (dialogFallbackTimer) clearTimeout(dialogFallbackTimer);
    dialogFallbackTimer = setTimeout(async () => {
      const items = dialogFallbackQueue.splice(0, 60).filter(it => {
        if (it.compositeEl) {
          return it.compositeEl.isConnected && !ARABIC_RE.test(it.compositeEl.textContent || '');
        }
        return it.tn && it.tn.isConnected && !ARABIC_RE.test(it.tn.nodeValue);
      });
      if (items.length === 0) return;
      const texts = items.map(it => it.compositeEl ? it.fullText : it.tn.nodeValue);
      try {
        const translated = await batchTranslate(texts);
        if (!currentPrefs.localizeUI) return;
        items.forEach((it, idx) => {
          const nextStr = translated[idx];
          if (!nextStr) return;
          if (it.compositeEl) {
            if (it.compositeEl.isConnected && nextStr !== it.fullText) {
              applyCompositeTranslation(it.compositeEl, it.tns, nextStr, it.fullText.length > 10);
            }
            return;
          }
          if (it.tn.isConnected && nextStr !== it.tn.nodeValue) {
            if (!origUiText.has(it.tn)) origUiText.set(it.tn, it.tn.nodeValue);
            it.tn.nodeValue = nextStr;
            const pe = it.tn.parentElement;
            if (currentPrefs.rtlEnabled && it.trimmed.length > 12 && canApplyUiRtlToNode(pe) && pe.closest && pe.closest('[role="dialog"], [role="tooltip"], .compact-tooltip, .col-span-2, [data-mention-menu]')) {
              if (pe.getAttribute('dir') !== 'rtl') {
                pe.setAttribute('dir', 'rtl');
                pe.setAttribute('data-adam-ui-rtl', '1');
                pe.style.textAlign = 'right';
              }
            }
          }
        });
        if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
      } finally {
        items.forEach(it => {
          if (it.ttHost && it.ttHost.isConnected) it.ttHost.removeAttribute('data-adam-pending-ui');
        });
      }
      if (dialogFallbackQueue.length > 0) scheduleDialogFallbackTranslate(immediate);
    }, immediate ? 0 : 20);
  }

  function localizeUIElementsWithDict(root) {
    if (!currentPrefs.localizeUI || !root || root.nodeType !== 1) return;
    const doc = g.document;
    if (root.closest && root.closest('[data-markdown-root], [data-print-root], [data-testid="markdown-frontmatter"], pre, code, .monaco-editor, .xterm, [contenteditable], .adam-ext-ui, ' + BROWSER_SANDBOX_SELECTOR)) return;

    // 0. Coherent whole-string translation for split-span slash/hover descriptions
    const compositeSel = '[data-testid="menu-option-description"], [data-testid="hover-card-description"], [data-testid="menu-option-trailing-label"], [data-testid="menu-section-header"]';
    const compSet = new Set();
    const hostComp = root.closest ? root.closest(compositeSel) : null;
    if (hostComp) compSet.add(hostComp);
    if (root.matches && root.matches(compositeSel)) compSet.add(root);
    if (root.querySelectorAll) root.querySelectorAll(compositeSel).forEach(el => compSet.add(el));

    let queuedFallback = false;
    let hasTooltipFallback = false;
    const markTooltipPending = (el) => {
      const ttHost = el && el.closest ? el.closest('[role="tooltip"], .compact-tooltip') : null;
      if (!ttHost) return null;
      if (ttHost.getAttribute('data-adam-pending-ui') !== '1') {
        ttHost.setAttribute('data-adam-pending-ui', '1');
        setTimeout(() => {
          try { if (ttHost.isConnected) ttHost.removeAttribute('data-adam-pending-ui'); } catch (e) {}
        }, 700);
      }
      hasTooltipFallback = true;
      return ttHost;
    };
    for (const el of compSet) {
      if (!el.isConnected) continue;
      if (el.closest('[data-testid="menu-option-label"], pre, code, .monaco-editor, .xterm')) continue;
      if (el.querySelector('[dir="ltr"]')) continue; // anchorEnd file path item
      const tw = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const tns = [];
      let combined = '';
      const isOwned = el.getAttribute('data-adam-composite-owned') === '1';
      while (tw.nextNode()) {
        const tn = tw.currentNode;
        const curVal = tn.nodeValue || '';
        let raw = curVal;
        if (isOwned && ARABIC_RE.test(curVal) && origUiText.has(tn)) {
          raw = origUiText.get(tn);
        } else if (curVal && !ARABIC_RE.test(curVal)) {
          origUiText.set(tn, curVal);
        }
        if (raw) {
          tns.push(tn);
          combined += raw;
        }
      }
      const fullText = combined.replace(/\\s+/g, ' ').trim();
      if (!fullText || ARABIC_RE.test(fullText) || isProtectedModelName(fullText)) continue;
      if (/^(?:[\\/~\\\\]|\\u2026|[A-Za-z]:[/\\\\])/.test(fullText)) continue;

      const cleanedKey = fullText.replace(/^'+|'+$/g, '').trim();
      const tr = localizeDynamicUI(fullText) || (cleanedKey !== fullText ? localizeDynamicUI(cleanedKey) : null)
        || (trCache.has(fullText) ? trCache.get(fullText) : null);
      if (tr && tr !== fullText) {
        applyCompositeTranslation(el, tns, tr, fullText.length > 10);
      } else {
        el.setAttribute('data-adam-composite-owned', '1');
        const words = fullText.split(/\\s+/);
        const isPureFileToken = /^[A-Za-z0-9_.~\\-\\/@\\\\:]+$/.test(fullText);
        if (words.length >= 2 && !isPureFileToken && !/^C:\\\\/i.test(fullText)) {
          const ttHost = markTooltipPending(el);
          dialogFallbackQueue.push({ compositeEl: el, tns, fullText, ttHost });
          queuedFallback = true;
        }
      }
    }

    // 1. Placeholders, aria-labels & tooltips
    const attrEls = [];
    if (root.matches && root.matches('[placeholder], [aria-label], [title]')) attrEls.push(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('[placeholder], [aria-label], [title]').forEach(el => attrEls.push(el));
    }
    attrEls.forEach(el => {
      if (el.closest && el.closest('[data-markdown-root], [data-print-root], [data-testid="markdown-frontmatter"], pre, code, .monaco-editor, .xterm, [contenteditable], .agy-inplace-tr-btn, .adam-ext-ui, ' + BROWSER_SANDBOX_SELECTOR)) return;
      ['placeholder', 'aria-label', 'title'].forEach(attr => {
        const val = el.getAttribute(attr);
        if (!val || ARABIC_RE.test(val)) return;
        const tr = localizeDynamicUI(val.trim());
        if (tr && tr !== val) {
          let map = origAttrMap.get(el);
          if (!map) {
            map = {};
            origAttrMap.set(el, map);
          }
          if (!(attr in map)) map[attr] = val;
          el.setAttribute('data-adam-orig-attrs', '1');
          el.setAttribute(attr, tr);
        }
      });
    });

    // 2. Exact leaf #text nodes outside markdown prose/code/editors/models/composite-owned
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest('[data-markdown-root], [data-print-root], [data-testid="markdown-frontmatter"], [data-adam-composite-owned="1"], [data-testid="user-message-content"], pre, code, kbd, samp, .monaco-editor, .xterm, .font-mono, [contenteditable], svg, style, script, .agy-inplace-tr-btn, .adam-ext-ui, ' + BROWSER_SANDBOX_SELECTOR)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (isProtectedModelNode(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const edits = [];
    while (walker.nextNode()) {
      const tn = walker.currentNode;
      const trimmed = tn.nodeValue.trim();
      if (ARABIC_RE.test(trimmed)) continue;
      if (isProtectedModelName(trimmed)) continue;

      const tr = localizeDynamicUI(trimmed) || (trCache.has(trimmed) ? trCache.get(trimmed) : null);
      if (tr && tr !== trimmed) {
        edits.push({ tn, nextVal: tn.nodeValue.replace(trimmed, tr), isLongDesc: trimmed.length > 12 });
      } else if (tn.parentElement && tn.parentElement.closest && tn.parentElement.closest('[role="dialog"], [role="menu"], [role="listbox"], [data-mention-menu], [role="tooltip"], .compact-tooltip, [data-radix-popper-content-wrapper], [data-testid="coordinator-worker-card"]')) {
        // Safe auto-fallback inside UI popovers, slash/mention menus, tooltips, modals & coordinator status lines
        if (tn.parentElement.closest('[data-testid="menu-option-label"]')) continue; // Keep /command names intact!
        const words = trimmed.split(/\\s+/);
        const isShortcut = /^(?:Ctrl|Alt|Shift|Cmd|Win|Meta|Enter|Esc|Tab|Space|⌘|⌥|⇧|⌃|[A-Z0-9])(?:\\s*\\+\\s*(?:Ctrl|Alt|Shift|Cmd|Enter|Esc|Tab|Space|[A-Z0-9,.\\/\\\\\\[\\]-]))*$/.test(trimmed);
        const isSafeProse = words.length >= 2 && !isShortcut && !/[@\\\\\\/]|^C:|\\.exe|\\.js|\\.json|\\.md|^(?:Google AI(?:\\s+(?:Pro|Ultra))?|Arlo)$/i.test(trimmed);
        if (isSafeProse) {
          const ttHost = markTooltipPending(tn.parentElement);
          dialogFallbackQueue.push({ tn, trimmed, ttHost });
          queuedFallback = true;
        }
      }
    }
    edits.forEach(item => {
      setSafeUiTextNode(item.tn, item.nextVal);
      const pe = item.tn.parentElement;
      if (currentPrefs.rtlEnabled && item.isLongDesc && canApplyUiRtlToNode(pe) && pe.closest && pe.closest('[role="dialog"], [role="tooltip"], .compact-tooltip, .col-span-2, [data-mention-menu]')) {
        if (pe.getAttribute('dir') !== 'rtl') {
          pe.setAttribute('dir', 'rtl');
          pe.setAttribute('data-adam-ui-rtl', '1');
          pe.style.textAlign = 'right';
        }
      }
    });
    if (queuedFallback) scheduleDialogFallbackTranslate(hasTooltipFallback);
  }

  function revertUILocalization() {
    const doc = g.document;
    if (!doc || !doc.body) return;
    dialogFallbackQueue = [];
    if (dialogFallbackTimer) {
      clearTimeout(dialogFallbackTimer);
      dialogFallbackTimer = null;
    }
    doc.querySelectorAll('[data-adam-pending-ui]').forEach(el => el.removeAttribute('data-adam-pending-ui'));
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const tn = walker.currentNode;
      if (origUiText.has(tn)) {
        tn.nodeValue = origUiText.get(tn);
      }
    }
    doc.querySelectorAll('[data-adam-orig-attrs="1"]').forEach(el => {
      const map = origAttrMap.get(el);
      if (map) {
        Object.keys(map).forEach(attr => el.setAttribute(attr, map[attr]));
      }
    });
    doc.querySelectorAll('[data-adam-composite-owned="1"]').forEach(el => {
      el.removeAttribute('data-adam-composite-owned');
    });
    if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
  }

  function revertRtlLayout() {
    const doc = g.document;
    if (!doc || !doc.body) return;
    doc.querySelectorAll('[data-adam-block-dir], [data-adam-ui-rtl], [dir="rtl"], [dir="ltr"]').forEach(el => {
      if (el.closest && el.closest('.adam-ext-ui')) return;
      if (el.closest && el.closest(BROWSER_SANDBOX_SELECTOR)) return;
      if (el.hasAttribute('data-adam-block-dir') || el.hasAttribute('data-adam-ui-rtl') || !isProtectedLayoutOrBrowser(el)) {
        el.removeAttribute('dir');
        el.removeAttribute('data-adam-block-dir');
        el.removeAttribute('data-adam-ui-rtl');
        el.style.direction = '';
        el.style.textAlign = '';
      }
    });
    doc.querySelectorAll('[data-adam-dir]').forEach(el => {
      if (el.closest && el.closest('.adam-ext-ui')) return;
      el.removeAttribute('data-adam-dir');
    });
    doc.querySelectorAll('[data-adam-empty]').forEach(el => {
      if (el.closest && el.closest('.adam-ext-ui')) return;
      el.removeAttribute('data-adam-empty');
    });
    sanitizeProtectedLayouts(doc);
    if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
  }

  function localizeSubtree(root) {
    if (!currentPrefs.localizeUI || !root || root.nodeType !== 1) return;
    const query = (sel) => {
      const list = Array.from(root.querySelectorAll(sel));
      if (root.matches && root.matches(sel)) list.unshift(root);
      return list;
    };

    query('[data-testid="worked-for-collapsible"] span.text-muted-foreground').forEach(localizeWorkedForSpan);
    query('[data-testid="thinking-collapsible-trigger"] > span').forEach(localizeThoughtSpan);
    query('[data-testid="tool-group-collapsible"] span.text-muted-foreground, [data-testid="worked-for-collapsible"] ~ div span.text-muted-foreground').forEach(localizeToolChipSpan);
    localizeUIElementsWithDict(root);
  }

  // Protect technical identifiers, code spans, URLs, paths, /commands, @mentions & proper technical names across translation
  function maskTechnicalTokens(text) {
    const tokens = [];
    const stash = (m) => {
      const id = 'QX' + tokens.length + 'XQ';
      tokens.push(m);
      return id;
    };
    let out = String(text || '');
    // 1. Fenced code blocks & inline code
    out = out.replace(/\\x60\\x60\\x60[\\s\\S]*?\\x60\\x60\\x60|\\x60[^\\x60\\n]+\\x60/g, stash);
    // 2. URLs and Windows / Unix file paths
    out = out.replace(/\\b(?:https?|file):\\/\\/[^\\s<>()"']+/gi, stash);
    out = out.replace(/[A-Za-z]:[\\\\/][^\\s"'\\x60<>()\\[\\]]+/g, stash);
    out = out.replace(/(?:^|\\s)((?:\\.\\/|~\\/)[A-Za-z0-9_./\\-]+)/g, (full, p1) => full.replace(p1, stash(p1)));
    // 3. Slash commands, @mentions, CLI flags, $ENV_VARS
    out = out.replace(/(^|[\\s(\\[{"'])(\\/[a-zA-Z0-9_-]{2,32}|@[a-zA-Z0-9_.-]{2,40}|--[a-zA-Z0-9-]+|\\$[A-Z_][A-Z0-9_]{1,32})/g, (full, pre, tok) => pre + stash(tok));
    // 4. Filenames, snake_case/camelCase identifiers & proper technical framework/protocol names (never translated)
    out = out.replace(/\\b(?:[A-Za-z0-9_-]+\\.(?:json|js|ts|jsx|tsx|py|md|mdc|yml|yaml|toml|html|css|exe|asar)|[a-z]+_[a-z0-9_]+|[A-Z]{2,}_[A-Z0-9_]+|[a-z]{2,}[A-Z][A-Za-z0-9]*|TypeScript|JavaScript|Next\\.js|Node\\.js|React|Angular|Vue|Flutter|Dart|Firebase|Firestore|BigQuery|Spanner|AlloyDB|Docker|Kubernetes|Electron|Lexical|Chromium|Antigravity|GitHub|GitLab|PostgreSQL|Postgres|MongoDB|Redis|GraphQL|gRPC|WebSocket|Webpack|Vite|Tailwind|Ollama|OAuth|Git|Middleware|Webhook|API|SDK|MCP|CLI|IDE|DOM|CSS|HTML|JSON|YAML|TOML|SQL|HTTP|HTTPS|URL|URI|JWT|CORS|CSP|RTL|LTR|BiDi|WSL|NPM|LLM|RAG|AST|RPC|IPC|ASAR)\\b/g, stash);
    return { masked: out, tokens };
  }

  function unmaskTechnicalTokens(text, tokens) {
    const cleaned = String(text || '').replace(/[\\u202A-\\u202E]/g, '');
    if (!tokens || tokens.length === 0) return cleaned;
    const hasAr = ARABIC_RE.test(cleaned);
    return cleaned.replace(/\\s*Q\\s*X\\s*(\\d+)\\s*X\\s*Q\\s*/gi, (_full, idxStr, offset, fullStr) => {
      const idx = parseInt(idxStr, 10);
      if (idx < 0 || idx >= tokens.length) return _full;
      const prevChar = offset > 0 ? fullStr[offset - 1] : '';
      const nextChar = fullStr[offset + _full.length] || '';
      const lead = prevChar && !/\\s/.test(prevChar) && _full[0] && /\\s/.test(_full[0]) ? ' ' : '';
      const trail = nextChar && !/\\s/.test(nextChar) && /\\s$/.test(_full) ? ' ' : '';
      const tok = tokens[idx];
      const wrappedTok = (hasAr && /[\\\/\\\\:._-]/.test(tok)) ? ('\\u2066' + tok + '\\u2069') : tok;
      return lead + wrappedTok + trail;
    }).replace(/[ ]{2,}/g, ' ').trim();
  }

  async function batchTranslate(strings, opts) {
    const o = opts || {};
    const sl = o.sl || 'auto';
    const tl = o.tl || 'ar';
    const activeProvider = o.provider || currentPrefs.translationProvider || 'google';
    const protectTokens = o.protectTokens !== false;
    const providerTag = activeProvider === 'google' ? '' : (activeProvider + ':');
    const prefix = providerTag + (tl === 'ar' ? '' : (sl + ':' + tl + ':'));
    const results = new Array(strings.length);
    const uniqueMap = new Map();

    strings.forEach((str, idx) => {
      const key = String(str || '').trim();
      const skip = tl === 'ar'
        ? (!key || ARABIC_RE.test(key) || isProtectedModelName(key))
        : (!key || (sl === 'ar' && !ARABIC_RE.test(key)));
      if (skip) {
        results[idx] = str;
        return;
      }
      const cacheKey = prefix + key;
      if (trCache.has(cacheKey)) {
        const m = str.match(/^(\\s*)([\\s\\S]*?)(\\s*)$/);
        results[idx] = m ? (m[1] + trCache.get(cacheKey) + m[3]) : trCache.get(cacheKey);
        return;
      }
      let entry = uniqueMap.get(cacheKey);
      if (!entry) {
        const maskRes = protectTokens ? maskTechnicalTokens(key) : { masked: key, tokens: [] };
        entry = { cacheKey, rawKey: key, queryText: maskRes.masked, tokens: maskRes.tokens, targets: [] };
        uniqueMap.set(cacheKey, entry);
      }
      entry.targets.push({ idx, raw: str });
    });

    const uniqueItems = Array.from(uniqueMap.values());
    if (uniqueItems.length === 0) return results;

    const sep = '\\nXZQ99QZX\\n';
    const splitRe = /\\s*X\\s*Z\\s*Q\\s*99\\s*Q\\s*Z\\s*X\\s*/i;

    async function postTranslate(qText) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 7500) : null;
      try {
        const endpoint = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl) + '&dt=t';
        const r = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: 'q=' + encodeURIComponent(qText),
          signal: controller ? controller.signal : undefined
        });
        if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
        const data = await r.json();
        if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Invalid response');
        return data[0].map(s => (Array.isArray(s) && s[0]) ? s[0] : '').join('');
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    function applyTranslatedEntry(it, rawOut) {
      let clean = unmaskTechnicalTokens(String(rawOut || '').trim(), it.tokens);
      if (!clean) clean = it.rawKey;
      trCache.set(it.cacheKey, clean);
      for (const t of it.targets) {
        const m = t.raw.match(/^(\\s*)([\\s\\S]*?)(\\s*)$/);
        results[t.idx] = m ? (m[1] + clean + m[3]) : clean;
      }
    }

    async function flushChunk(items, depth) {
      if (!items || items.length === 0) return;

      // Optional External AI Provider (Ollama / LM Studio / Gemini / OpenAI-compatible via Electron Main IPC)
      if (activeProvider !== 'google' && depth === 0) {
        const extEndpoint = activeProvider === 'ollama'
          ? (currentPrefs.ollamaUrl || 'http://127.0.0.1:11434')
          : (activeProvider === 'openai' ? (currentPrefs.openaiBaseUrl || 'https://api.openai.com/v1') : '');
        const extModel = activeProvider === 'ollama'
          ? (currentPrefs.ollamaModel || 'qwen2.5:7b')
          : (activeProvider === 'gemini' ? (currentPrefs.geminiModel || 'gemini-2.5-flash') : (currentPrefs.openaiModel || 'gpt-4o-mini'));
        try {
          const extRes = await callNativeBridge('translateExternal', {
            provider: activeProvider,
            endpointUrl: extEndpoint,
            model: extModel,
            sl,
            tl,
            items: items.map(it => it.queryText)
          });
          if (extRes && extRes.ok && Array.isArray(extRes.translations) && extRes.translations.length === items.length) {
            items.forEach((it, j) => applyTranslatedEntry(it, extRes.translations[j]));
            schedulePersistCache();
            return;
          }
        } catch (e) {}
        if (currentPrefs.providerFallbackGoogle === false) {
          for (const it of items) {
            for (const t of it.targets) results[t.idx] = t.raw;
          }
          return;
        }
      }

      if (items.length === 1) {
        const it = items[0];
        try {
          const out = await postTranslate(it.queryText);
          applyTranslatedEntry(it, out);
          schedulePersistCache();
        } catch (e) {
          for (const t of it.targets) results[t.idx] = t.raw;
        }
        return;
      }

      const joined = items.map(it => it.queryText).join(sep);
      try {
        const full = await postTranslate(joined);
        const parts = full.split(splitRe);
        if (parts.length === items.length) {
          items.forEach((it, j) => applyTranslatedEntry(it, parts[j]));
          schedulePersistCache();
          return;
        }
      } catch (e) {}

      if (depth >= 4) {
        await Promise.all(items.map(it => flushChunk([it], depth + 1)));
        return;
      }
      const mid = Math.floor(items.length / 2);
      await Promise.all([
        flushChunk(items.slice(0, mid), depth + 1),
        flushChunk(items.slice(mid), depth + 1)
      ]);
    }

    const chunks = [];
    let curChunk = [];
    let curLen = 0;
    const maxItems = activeProvider === 'google' ? 22 : 12;
    const maxChars = activeProvider === 'google' ? 1400 : 3200;
    for (const item of uniqueItems) {
      if ((curLen + item.queryText.length > maxChars || curChunk.length >= maxItems) && curChunk.length > 0) {
        chunks.push(curChunk);
        curChunk = [];
        curLen = 0;
      }
      curChunk.push(item);
      curLen += item.queryText.length + sep.length;
    }
    if (curChunk.length > 0) chunks.push(curChunk);

    let cursor = 0;
    const maxConc = activeProvider === 'google' ? 4 : 2;
    const workers = new Array(Math.min(maxConc, chunks.length)).fill(0).map(async () => {
      while (cursor < chunks.length) {
        const idx = cursor++;
        await flushChunk(chunks[idx], 0);
      }
    });
    await Promise.all(workers);
    return results;
  }

  function findThinkingContainer(el) {
    let cur = el;
    const body = g.document && g.document.body;
    while (cur && cur !== body) {
      if (isProtectedLayoutOrBrowser(cur)) return null;
      if (cur.nodeType === 1 && cur.querySelector && cur.querySelector(':scope > [data-testid="thinking-collapsible-trigger"]')) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function findWorkedContainer(el) {
    let cur = el;
    const body = g.document && g.document.body;
    while (cur && cur !== body) {
      if (isProtectedLayoutOrBrowser(cur)) return null;
      if (cur.nodeType === 1 && cur.querySelector) {
        const wf = cur.querySelector('[data-testid="worked-for-collapsible"]');
        if (wf && wf.closest('.relative') === cur) return cur;
        if (cur.querySelector(':scope > [data-testid="worked-for-collapsible"]')) return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  const SKIP_PROSE_TAGS = new Set(['STYLE', 'SCRIPT', 'NOSCRIPT', 'PRE', 'CODE', 'KBD', 'SAMP', 'SVG', 'TEXTAREA', 'INPUT', 'CANVAS', 'VIDEO', 'AUDIO', 'IMG']);
  const BLOCK_BREAK_TAGS = new Set(['P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'SUMMARY', 'DETAILS', 'TD', 'TH', 'DD', 'DT', 'TR', 'DIV', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER']);
  const INLINE_BREAK_TAGS = new Set(['STRONG', 'B', 'EM', 'I', 'U', 'S', 'DEL', 'MARK', 'SUB', 'SUP', 'A', 'BUTTON', 'BR', 'HR']);

  function collectTextSegments(roots, opts) {
    const o = opts || {};
    const segments = [];
    const nodes = [];
    for (const root of roots) {
      if (!root) continue;
      let curTns = [];
      let insideFrontDd = false;
      const flush = () => {
        if (curTns.length === 0) return;
        const raw = curTns.map(t => t.nodeValue || '').join('');
        const trimmed = raw.trim();
        if (trimmed) {
          let skip = false;
          if (o.checkFrontmatter && insideFrontDd) {
            if (!/\\s/.test(trimmed) || /^(?:[\\/~\\\\]|[A-Za-z]:[/\\\\]|https?:\\/\\/)/i.test(trimmed)) skip = true;
          }
          if (!skip) segments.push({ tns: curTns, text: raw });
        }
        curTns = [];
      };
      const walk = (node) => {
        if (!node) return;
        if (node.nodeType === 3) {
          if (node.nodeValue && node.nodeValue.trim()) nodes.push(node);
          if (origNodeText.has(node)) {
            flush();
            return;
          }
          if (node.nodeValue) curTns.push(node);
          return;
        }
        if (node.nodeType !== 1) return;
        const tag = node.tagName;
        if (SKIP_PROSE_TAGS.has(tag)) { flush(); return; }
        if (node.isContentEditable || (node.getAttribute && (node.getAttribute('contenteditable') === 'true' || node.getAttribute('contenteditable') === ''))) { flush(); return; }
        if (node.classList && (node.classList.contains('agy-inplace-tr-btn') || node.classList.contains('adam-ext-ui'))) { flush(); return; }
        if (o.protectModels && isProtectedModelNode(node)) { flush(); return; }
        if (o.checkFrontmatter && tag === 'DT' && node.closest && node.closest('[data-testid="markdown-frontmatter"]')) { flush(); return; }
        if (tag === 'BR' || tag === 'HR') { flush(); return; }

        const isDd = o.checkFrontmatter && tag === 'DD' && node.closest && node.closest('[data-testid="markdown-frontmatter"]');
        const isBoundary = BLOCK_BREAK_TAGS.has(tag) || INLINE_BREAK_TAGS.has(tag) || (node.matches && node.matches('[role="paragraph"], .whitespace-pre-wrap'));
        if (isBoundary) flush();
        const prevDd = insideFrontDd;
        if (isDd) insideFrontDd = true;
        for (let ch = node.firstChild; ch; ch = ch.nextSibling) {
          walk(ch);
        }
        if (isBoundary) flush();
        insideFrontDd = prevDd;
      };
      walk(root);
      flush();
    }
    return { segments, nodes };
  }

  // Collect coherent text segments & readable nodes inside thinking blocks (merging per-word animated spans)
  function collectThinkingTextNodes(scope) {
    const mdRoots = [];
    const candidates = scope.matches && scope.matches('[data-markdown-root]')
      ? [scope]
      : Array.from(scope.querySelectorAll('[data-markdown-root]'));

    for (const root of candidates) {
      if (findThinkingContainer(root)) {
        mdRoots.push(root);
      }
    }
    const res = collectTextSegments(mdRoots, { protectModels: false, checkFrontmatter: false });
    return { segments: res.segments, nodes: res.nodes, mdRoots };
  }

  // Collect coherent text segments & readable nodes inside general chat / subagent / coordinator / outgoing / skill-file elements
  function collectMessageTextNodes(targetEl) {
    if (!targetEl) return { segments: [], nodes: [] };
    return collectTextSegments([targetEl], { protectModels: true, checkFrontmatter: true });
  }

  function hasSubstantiveEnglish(targetEl) {
    const { nodes } = collectMessageTextNodes(targetEl);
    let latinChars = 0;
    let latinWords = 0;
    let arChars = 0;
    for (const tn of nodes) {
      const txt = tn.nodeValue.trim();
      if (isProtectedModelName(txt)) continue;
      const ar = txt.match(/[\\u0600-\\u06FF]/g);
      if (ar) arChars += ar.length;
      const en = txt.match(/[A-Za-z]/g);
      if (en) {
        latinChars += en.length;
        const words = txt.match(/[A-Za-z]{2,}/g);
        if (words) latinWords += words.length;
      }
    }
    return latinWords >= 3 && latinChars >= 14 && latinChars > arChars;
  }

  function setButtonVisual(btn, state, mode) {
    if (!btn) return;
    if (state === 'loading') {
      btn.innerHTML = SVG_LOADER + '<span>جاري الترجمة...</span>';
      return;
    }
    if (state === 'active') {
      btn.setAttribute('data-active', 'true');
      btn.setAttribute('title', mode === 'master' ? 'عرض نصوص التفكير الأصلية بالإنجليزية' : 'عرض النص الأصلي بالإنجليزية');
      btn.innerHTML = SVG_ACTIVE + '<span>عرض الأصل</span>';
      return;
    }
    btn.setAttribute('data-active', 'false');
    if (mode === 'master') {
      btn.setAttribute('title', 'فتح وترجمة كامل تفكير النموذج إلى العربية');
      btn.innerHTML = SVG_TRANSLATE + '<span>ترجمة الكل</span>';
    } else if (mode === 'file') {
      btn.setAttribute('title', 'ترجمة ملف المهارة أو مستند Markdown إلى العربية');
      btn.innerHTML = SVG_TRANSLATE + '<span>ترجمة الملف</span>';
    } else if (mode === 'msg') {
      btn.setAttribute('title', 'ترجمة هذه الرسالة إلى العربية');
      btn.innerHTML = SVG_TRANSLATE + '<span>ترجمة</span>';
    } else {
      btn.setAttribute('title', 'ترجمة هذا التفكير إلى العربية');
      btn.innerHTML = SVG_TRANSLATE + '<span>ترجمة</span>';
    }
  }

  function isNodeListTranslated(nodes) {
    if (!nodes || nodes.length === 0) return false;
    let hasOrig = false;
    let hasUnar = false;
    for (const tn of nodes) {
      if (origNodeText.has(tn)) hasOrig = true;
      const v = tn.nodeValue ? tn.nodeValue.trim() : '';
      if (v.length > 2 && /[A-Za-z]{2,}/.test(v) && !ARABIC_RE.test(v) && !isProtectedModelName(v)) {
        hasUnar = true;
      }
    }
    return hasOrig && !hasUnar;
  }

  function isThinkingBlockTranslated(thContainer) {
    const { nodes } = collectThinkingTextNodes(thContainer);
    return isNodeListTranslated(nodes);
  }

  function syncTurnButtonsState(turnContainer) {
    if (!turnContainer) return;
    const thBtns = Array.from(turnContainer.querySelectorAll('[data-testid="thinking-collapsible-trigger"]'));
    let activeCount = 0;
    thBtns.forEach(tb => {
      const thCont = findThinkingContainer(tb);
      if (!thCont) return;
      const singleBtn = thCont.querySelector(':scope > .agy-thought-tr-btn');
      const translated = isThinkingBlockTranslated(thCont);
      if (translated) activeCount++;
      setButtonVisual(singleBtn, translated ? 'active' : 'idle', 'thought');
    });
    const masterBtn = turnContainer.querySelector(':scope > .agy-master-tr-btn');
    if (masterBtn) {
      const allActive = thBtns.length > 0 && activeCount === thBtns.length;
      setButtonVisual(masterBtn, allActive ? 'active' : 'idle', 'master');
    }
  }

  function getArCacheHit(rawText) {
    const key = String(rawText || '').trim();
    if (!key) return null;
    const prov = currentPrefs.translationProvider || 'google';
    const cKey = (prov === 'google' ? '' : (prov + ':')) + key;
    if (!trCache.has(cKey)) return null;
    const m = String(rawText).match(/^(\\s*)([\\s\\S]*?)(\\s*)$/);
    const tr = trCache.get(cKey);
    return m ? (m[1] + tr + m[3]) : tr;
  }

  function getPendingSegments(segments) {
    return (segments || []).filter(seg => {
      const v = seg.text.trim();
      return v.length > 1 && /[A-Za-z]{2,}/.test(v) && !ARABIC_RE.test(v) && !isProtectedModelName(v)
        && !seg.tns.some(tn => origNodeText.has(tn));
    });
  }

  function applyTranslatedSegments(pendingSegs, translated) {
    pendingSegs.forEach((seg, idx) => {
      const nextRaw = translated[idx];
      if (!nextRaw) return;
      const clean = String(nextRaw).replace(/[\\u202A-\\u202E]/g, '');
      seg.tns.forEach((tn, ti) => {
        if (!tn.isConnected) return;
        if (!origNodeText.has(tn)) origNodeText.set(tn, tn.nodeValue);
        tn.nodeValue = ti === 0 ? clean : '';
      });
    });
  }

  function restoreOrigTextNodes(root) {
    const doc = g.document;
    if (!doc || !root) return;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const tn = walker.currentNode;
      if (origNodeText.has(tn)) {
        tn.nodeValue = origNodeText.get(tn);
        origNodeText.delete(tn);
      }
    }
  }

  function revertSingleScope(scope) {
    const { mdRoots } = collectThinkingTextNodes(scope);
    restoreOrigTextNodes(scope);
    mdRoots.forEach(r => {
      r.removeAttribute('data-agy-pending-tr');
      r.querySelectorAll(BLOCK_TAGS).forEach(el => {
        if (currentPrefs.rtlEnabled) fixBlockElement(el);
        else {
          el.removeAttribute('dir');
          el.style.direction = '';
          el.style.textAlign = '';
        }
      });
    });
    if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
  }

  function revertSingleMessageEl(targetEl, btn) {
    const isFile = !!(targetEl && targetEl.matches && targetEl.matches('[data-print-root]'));
    restoreOrigTextNodes(targetEl);
    targetEl.removeAttribute('data-agy-pending-tr');
    targetEl.removeAttribute('data-adam-msg-tr');
    targetEl.querySelectorAll(BLOCK_TAGS).forEach(el => {
      if (currentPrefs.rtlEnabled) fixBlockElement(el);
      else {
        el.removeAttribute('dir');
        el.style.direction = '';
        el.style.textAlign = '';
      }
    });
    if (currentPrefs.rtlEnabled && !isFile) fixBlockElement(targetEl);
    if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
    setButtonVisual(btn, 'idle', isFile ? 'file' : 'msg');
  }

  function revertAllTranslations() {
    const doc = g.document;
    if (!doc || !doc.body) return;
    doc.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach(tb => {
      const thCont = findThinkingContainer(tb);
      if (thCont) revertSingleScope(thCont);
    });
    doc.querySelectorAll('[data-testid="worked-for-collapsible"]').forEach(wf => {
      const turnCont = findWorkedContainer(wf);
      if (turnCont) syncTurnButtonsState(turnCont);
    });
    doc.querySelectorAll('[data-adam-msg-tr="true"]').forEach(el => {
      const btn = findMsgButtonForEl(el);
      revertSingleMessageEl(el, btn);
    });
  }

  async function translateThoughtsInScope(scope, triggerPillBtn, forceMask) {
    if (!currentPrefs.translationEnabled || !scope || !scope.isConnected) return;
    const { segments, mdRoots } = collectThinkingTextNodes(scope);
    const pending = getPendingSegments(segments);

    const turnWrap = findWorkedContainer(scope) || scope;

    if (pending.length === 0) {
      mdRoots.forEach(r => r.removeAttribute('data-agy-pending-tr'));
      syncTurnButtonsState(turnWrap);
      return;
    }

    const allCached = pending.every(seg => getArCacheHit(seg.text) !== null);

    if (!allCached && forceMask) {
      mdRoots.forEach(r => r.setAttribute('data-agy-pending-tr', 'true'));
    }
    if (triggerPillBtn && !allCached) {
      setButtonVisual(triggerPillBtn, 'loading', triggerPillBtn.classList.contains('agy-master-tr-btn') ? 'master' : 'thought');
    }

    const originals = pending.map(seg => seg.text);

    try {
      const translated = await batchTranslate(originals);
      if (!scope.isConnected || !currentPrefs.translationEnabled) return;
      if (userManualOrigBlocks.has(scope)) return;

      applyTranslatedSegments(pending, translated);
      mdRoots.forEach(r => {
        if (currentPrefs.rtlEnabled) r.querySelectorAll(BLOCK_TAGS).forEach(fixBlockElement);
        r.removeAttribute('data-agy-pending-tr');
      });
      if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
    } finally {
      mdRoots.forEach(r => r.removeAttribute('data-agy-pending-tr'));
      syncTurnButtonsState(turnWrap);
    }
  }

  async function translateMessageElement(targetEl, btn, forceMask) {
    if (!currentPrefs.translationEnabled || !targetEl || !targetEl.isConnected) return;
    const isFile = !!(targetEl.matches && targetEl.matches('[data-print-root]'));
    const btnMode = isFile ? 'file' : 'msg';
    const { segments, nodes } = collectMessageTextNodes(targetEl);
    const pending = getPendingSegments(segments);

    if (pending.length === 0) {
      targetEl.removeAttribute('data-agy-pending-tr');
      if (isNodeListTranslated(nodes)) {
        targetEl.setAttribute('data-adam-msg-tr', 'true');
        setButtonVisual(btn, 'active', btnMode);
      }
      return;
    }

    const allCached = pending.every(seg => getArCacheHit(seg.text) !== null);
    if (!allCached && forceMask) {
      targetEl.setAttribute('data-agy-pending-tr', 'true');
    }
    if (btn && !allCached) setButtonVisual(btn, 'loading', btnMode);

    const originals = pending.map(seg => seg.text);

    try {
      const translated = await batchTranslate(originals);
      if (!targetEl.isConnected || !currentPrefs.translationEnabled) return;
      if (userManualOrigBlocks.has(targetEl)) return;

      applyTranslatedSegments(pending, translated);
      if (currentPrefs.rtlEnabled) {
        targetEl.querySelectorAll(BLOCK_TAGS).forEach(fixBlockElement);
        if (!isFile) fixBlockElement(targetEl);
      }
      targetEl.setAttribute('data-adam-msg-tr', 'true');
      setButtonVisual(btn, 'active', btnMode);
      if (g.__agyActiveObserver) g.__agyActiveObserver.takeRecords();
    } finally {
      targetEl.removeAttribute('data-agy-pending-tr');
      if (btn && targetEl.getAttribute('data-adam-msg-tr') !== 'true') {
        setButtonVisual(btn, 'idle', btnMode);
      }
    }
  }

  function schedulePreDisplayThoughtTranslation(thContainer) {
    if (!currentPrefs.translationEnabled || !currentPrefs.autoTranslateThoughts) return;
    if (!thContainer || !thContainer.isConnected) return;
    if (userManualOrigBlocks.has(thContainer)) return;

    const turnContainer = findWorkedContainer(thContainer);
    if (turnContainer && userManualOrigBlocks.has(turnContainer)) return;

    const triggerBtn = thContainer.querySelector(':scope > [data-testid="thinking-collapsible-trigger"]');
    if (!triggerBtn) return;
    const mdRoot = thContainer.querySelector('[data-markdown-root]');
    if (!mdRoot) return;

    const { segments } = collectThinkingTextNodes(thContainer);
    const pending = getPendingSegments(segments);
    if (pending.length === 0) {
      if (turnContainer) syncTurnButtonsState(turnContainer);
      return;
    }

    const turnMasterBtn = turnContainer ? turnContainer.querySelector(':scope > .agy-master-tr-btn') : null;
    const cachedHits = pending.map(seg => getArCacheHit(seg.text));

    if (cachedHits.every(Boolean)) {
      applyTranslatedSegments(pending, cachedHits);
      if (currentPrefs.rtlEnabled) mdRoot.querySelectorAll(BLOCK_TAGS).forEach(fixBlockElement);
      mdRoot.removeAttribute('data-agy-pending-tr');
      if (turnContainer) syncTurnButtonsState(turnContainer);
      return;
    }

    mdRoot.setAttribute('data-agy-pending-tr', 'true');

    const existingTimer = thoughtTimers.get(thContainer);
    if (existingTimer) clearTimeout(existingTimer);

    const headerTxt = triggerBtn.textContent.trim();
    const isStreaming = headerTxt.includes('Thinking') || headerTxt.includes('جاري التفكير');
    const delay = isStreaming ? 650 : 20;

    const tid = setTimeout(() => {
      thoughtTimers.delete(thContainer);
      if (!thContainer.isConnected || !currentPrefs.translationEnabled || !currentPrefs.autoTranslateThoughts) {
        mdRoot.removeAttribute('data-agy-pending-tr');
        return;
      }
      translateThoughtsInScope(thContainer, turnMasterBtn, true);
    }, delay);
    thoughtTimers.set(thContainer, tid);
  }

  function scheduleAutoMessageTranslation(msgEl, btn) {
    if (!currentPrefs.translationEnabled || !currentPrefs.autoTranslateMessages) return;
    if (!msgEl || !msgEl.isConnected || userManualOrigBlocks.has(msgEl)) return;
    if (!hasSubstantiveEnglish(msgEl)) return;

    const existing = msgTimers.get(msgEl);
    if (existing) clearTimeout(existing);
    const tid = setTimeout(() => {
      msgTimers.delete(msgEl);
      if (!msgEl.isConnected || !currentPrefs.translationEnabled || !currentPrefs.autoTranslateMessages) return;
      translateMessageElement(msgEl, btn, false);
    }, 350);
    msgTimers.set(msgEl, tid);
  }

  async function expandThoughtsInsideTurn(turnContainer) {
    const wf = turnContainer.querySelector('[data-testid="worked-for-collapsible"]');
    if (wf && wf.getAttribute('aria-expanded') === 'false') {
      wf.click();
      await new Promise(r => setTimeout(r, 140));
    }
    for (let pass = 0; pass < 3; pass++) {
      const closed = Array.from(turnContainer.querySelectorAll('button[aria-expanded="false"]')).filter(b => {
        const tid = b.getAttribute('data-testid');
        return tid === 'tool-group-collapsible' || tid === 'thinking-collapsible-trigger';
      });
      if (closed.length === 0) break;
      closed.forEach(b => b.click());
      await new Promise(r => setTimeout(r, 140));
    }
  }

  async function toggleMasterTurnTranslate(trBtn, turnContainer) {
    const isCurrentlyAr = trBtn.getAttribute('data-active') === 'true';

    if (isCurrentlyAr) {
      userManualOrigBlocks.add(turnContainer);
      turnContainer.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach(tb => {
        const thCont = findThinkingContainer(tb);
        if (thCont) userManualOrigBlocks.add(thCont);
      });
      revertSingleScope(turnContainer);
      syncTurnButtonsState(turnContainer);
      return;
    }

    userManualOrigBlocks.delete(turnContainer);
    turnContainer.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach(tb => {
      const thCont = findThinkingContainer(tb);
      if (thCont) userManualOrigBlocks.delete(thCont);
    });
    setButtonVisual(trBtn, 'loading', 'master');
    await expandThoughtsInsideTurn(turnContainer);
    localizeSubtree(turnContainer);
    attachPerThoughtButtons(turnContainer);
    await translateThoughtsInScope(turnContainer, trBtn, true);
  }

  async function toggleSingleThoughtTranslate(thoughtBtn, thContainer, triggerBtn) {
    const isCurrentlyAr = thoughtBtn.getAttribute('data-active') === 'true';
    const turnContainer = findWorkedContainer(thContainer);

    if (isCurrentlyAr) {
      userManualOrigBlocks.add(thContainer);
      revertSingleScope(thContainer);
      if (turnContainer) syncTurnButtonsState(turnContainer);
      else setButtonVisual(thoughtBtn, 'idle', 'thought');
      return;
    }

    userManualOrigBlocks.delete(thContainer);
    if (turnContainer) userManualOrigBlocks.delete(turnContainer);
    setButtonVisual(thoughtBtn, 'loading', 'thought');

    if (triggerBtn && triggerBtn.getAttribute('aria-expanded') === 'false') {
      triggerBtn.click();
      await new Promise(r => setTimeout(r, 120));
    }

    await translateThoughtsInScope(thContainer, thoughtBtn, true);
  }

  function findMsgButtonForEl(msgEl) {
    if (!msgEl) return null;
    if (msgEl.matches && msgEl.matches('[data-print-root]')) {
      const innerBar = msgEl.querySelector(':scope > .adam-file-tr-bar');
      if (innerBar) return innerBar.querySelector('.agy-msg-tr-btn');
    }
    if (msgEl.previousElementSibling && msgEl.previousElementSibling.classList && msgEl.previousElementSibling.classList.contains('adam-msg-tr-bar')) {
      return msgEl.previousElementSibling.querySelector('.agy-msg-tr-btn');
    }
    return null;
  }

  // Attach master pill ("ترجمة الكل") on every [data-testid="worked-for-collapsible"]
  function attachTurnMasterButtons(root) {
    if (!root || root.nodeType !== 1) return;
    const selector = '[data-testid="worked-for-collapsible"]';
    const btns = Array.from(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) btns.unshift(root);

    const doc = g.document;
    for (const btn of btns) {
      const container = findWorkedContainer(btn) || (!isProtectedLayoutOrBrowser(btn.parentElement) ? btn.parentElement : null);
      if (!container || isProtectedLayoutOrBrowser(container) || container.querySelector(':scope > .agy-master-tr-btn')) continue;
      container.classList.add('adam-tr-host');

      const trBtn = doc.createElement('span');
      trBtn.setAttribute('role', 'button');
      trBtn.setAttribute('tabindex', '0');
      trBtn.className = 'agy-inplace-tr-btn agy-master-tr-btn adam-ext-ui';
      trBtn.setAttribute('data-active', 'false');
      setButtonVisual(trBtn, 'idle', 'master');

      const activate = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        await toggleMasterTurnTranslate(trBtn, container);
      };
      trBtn.onclick = activate;
      trBtn.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') activate(e);
      };

      container.appendChild(trBtn);
      syncTurnButtonsState(container);
    }
  }

  // Attach per-thought pill ("ترجمة") next to EVERY [data-testid="thinking-collapsible-trigger"]
  function attachPerThoughtButtons(root) {
    if (!root || root.nodeType !== 1) return;
    const selector = '[data-testid="thinking-collapsible-trigger"]';
    const triggers = Array.from(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) triggers.unshift(root);

    const doc = g.document;
    for (const trigger of triggers) {
      const thContainer = findThinkingContainer(trigger) || (!isProtectedLayoutOrBrowser(trigger.parentElement) ? trigger.parentElement : null);
      if (!thContainer || isProtectedLayoutOrBrowser(thContainer) || thContainer.querySelector(':scope > .agy-thought-tr-btn')) continue;
      thContainer.classList.add('adam-tr-host');

      const thBtn = doc.createElement('span');
      thBtn.setAttribute('role', 'button');
      thBtn.setAttribute('tabindex', '0');
      thBtn.className = 'agy-inplace-tr-btn agy-thought-tr-btn adam-ext-ui';
      thBtn.setAttribute('data-active', 'false');
      setButtonVisual(thBtn, isThinkingBlockTranslated(thContainer) ? 'active' : 'idle', 'thought');

      const activate = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        await toggleSingleThoughtTranslate(thBtn, thContainer, trigger);
      };
      thBtn.onclick = activate;
      thBtn.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') activate(e);
      };

      thContainer.appendChild(thBtn);
    }
  }

  // Attach clean translate pills above English chat replies, agent messages, subagents & opened Skill/Markdown files
  function attachMessageTranslateButtons(root) {
    if (!root || root.nodeType !== 1) return;
    const selector = '[data-print-root], [data-markdown-root], [data-testid="user-message-content"], [data-testid="browser-subagent-outgoing-message-row"], [data-testid="coordinator-card-latest-line"]';
    const candidates = Array.from(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) candidates.unshift(root);

    const doc = g.document;
    for (const msgEl of candidates) {
      if (!msgEl || !msgEl.parentElement) continue;
      if (isProtectedLayoutOrBrowser(msgEl) || isProtectedLayoutOrBrowser(msgEl.parentElement)) continue;
      if (msgEl.closest('.adam-ext-ui, pre, code, .monaco-editor, [contenteditable], ' + BROWSER_SANDBOX_SELECTOR)) continue;
      if (msgEl.matches('[data-markdown-root]') && findThinkingContainer(msgEl)) continue;
      if (msgEl.matches('[data-markdown-root]') && msgEl.closest('[data-testid="user-message-content"]')) continue;
      // File viewer ([data-print-root]) gets one unified file translation button covering frontmatter + all markdown chunks
      if (msgEl.matches('[data-markdown-root]') && msgEl.closest('[data-print-root]')) continue;

      const isFileViewer = msgEl.matches('[data-print-root]');
      const btnMode = isFileViewer ? 'file' : 'msg';
      const isTranslated = msgEl.getAttribute('data-adam-msg-tr') === 'true';
      const needsBtn = isTranslated || hasSubstantiveEnglish(msgEl);
      let existingBtn = findMsgButtonForEl(msgEl);

      if (!needsBtn) {
        if (existingBtn && existingBtn.parentElement) existingBtn.parentElement.remove();
        continue;
      }

      if (!existingBtn) {
        const bar = doc.createElement('div');
        bar.className = isFileViewer ? 'adam-msg-tr-bar adam-file-tr-bar adam-ext-ui' : 'adam-msg-tr-bar adam-ext-ui';

        const msgBtn = doc.createElement('span');
        msgBtn.setAttribute('role', 'button');
        msgBtn.setAttribute('tabindex', '0');
        msgBtn.className = 'agy-inplace-tr-btn agy-msg-tr-btn adam-ext-ui';
        msgBtn.setAttribute('data-active', isTranslated ? 'true' : 'false');
        setButtonVisual(msgBtn, isTranslated ? 'active' : 'idle', btnMode);

        const activate = async (e) => {
          e.stopPropagation();
          e.preventDefault();
          const curActive = msgBtn.getAttribute('data-active') === 'true';
          if (curActive) {
            userManualOrigBlocks.add(msgEl);
            revertSingleMessageEl(msgEl, msgBtn);
          } else {
            userManualOrigBlocks.delete(msgEl);
            await translateMessageElement(msgEl, msgBtn, false);
          }
        };
        msgBtn.onclick = activate;
        msgBtn.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') activate(e);
        };

        bar.appendChild(msgBtn);
        if (isFileViewer) {
          msgEl.classList.add('adam-tr-host');
          msgEl.appendChild(bar);
        } else {
          msgEl.parentElement.insertBefore(bar, msgEl);
        }
        existingBtn = msgBtn;
      } else {
        setButtonVisual(existingBtn, isTranslated ? 'active' : 'idle', btnMode);
      }

      if (!isFileViewer && currentPrefs.autoTranslateMessages && !isTranslated) {
        scheduleAutoMessageTranslation(msgEl, existingBtn);
      }
    }
  }

  // Sync data-adam-dir on Lexical editor & its blocks so getComputedStyle().direction matches BiDi for ArrowLeft/Right
  function syncLexicalCursorDirection(root) {
    const doc = g.document;
    if (!doc) return;
    const editors = [];
    if (root && root.nodeType === 1) {
      const host = root.closest ? root.closest('[data-lexical-editor="true"]') : null;
      if (host) editors.push(host);
      else if (root.matches && root.matches('[data-lexical-editor="true"]')) editors.push(root);
      if (root.querySelectorAll) {
        root.querySelectorAll('[data-lexical-editor="true"]').forEach(ed => editors.push(ed));
      }
    } else if (doc.body) {
      doc.body.querySelectorAll('[data-lexical-editor="true"]').forEach(ed => editors.push(ed));
    }

    const seen = new Set();
    for (const editor of editors) {
      if (!editor || seen.has(editor) || !editor.isConnected) continue;
      if (editor.closest && editor.closest('.adam-ext-ui, .monaco-editor, .xterm')) continue;
      seen.add(editor);

      if (!currentPrefs.rtlEnabled) {
        if (editor.hasAttribute('data-adam-dir')) editor.removeAttribute('data-adam-dir');
        if (editor.hasAttribute('data-adam-empty')) editor.removeAttribute('data-adam-empty');
        editor.querySelectorAll('[data-adam-dir]').forEach(el => el.removeAttribute('data-adam-dir'));
        editor.querySelectorAll('[data-adam-empty]').forEach(el => el.removeAttribute('data-adam-empty'));
        continue;
      }

      const blocks = Array.from(editor.querySelectorAll('p, li'));
      if (blocks.length === 0) blocks.push(editor);

      let editorDir = '';
      for (const blk of blocks) {
        const raw = blk.textContent || '';
        const isEmpty = !raw.trim();
        const nextEmptyAttr = isEmpty ? '1' : '0';
        if (blk.getAttribute('data-adam-empty') !== nextEmptyAttr) {
          blk.setAttribute('data-adam-empty', nextEmptyAttr);
        }
        const detected = detectStrongDirection(raw, { stripLeadingTokens: true });
        let dir = detected || editorDir || 'rtl';
        if (!isEmpty && !editorDir && detected) editorDir = detected;
        if (blk.getAttribute('data-adam-dir') !== dir) blk.setAttribute('data-adam-dir', dir);
      }

      const resolvedRootDir = editorDir || 'rtl';
      if (editor.getAttribute('data-adam-dir') !== resolvedRootDir) {
        editor.setAttribute('data-adam-dir', resolvedRootDir);
      }
      const rootEmptyAttr = (editor.textContent || '').trim() ? '0' : '1';
      if (editor.getAttribute('data-adam-empty') !== rootEmptyAttr) {
        editor.setAttribute('data-adam-empty', rootEmptyAttr);
      }
    }
  }

  // Insert translated English prompt / command safely into Antigravity Lexical input box
  function insertEnglishIntoLexical(text, replaceAll) {
    const doc = g.document;
    if (!doc || !text) return false;
    const editor = doc.querySelector('[data-testid="agent-input-box"] [data-lexical-editor="true"]')
      || doc.querySelector('[data-lexical-editor="true"]:not(.adam-ext-ui *)');
    if (!editor) return false;

    editor.focus();
    const existing = (editor.textContent || '').trim();
    const payload = (!replaceAll && existing)
      ? ((/[\\s\\n]$/.test(editor.textContent || '') ? '' : ' ') + text)
      : text;

    try {
      const sel = g.getSelection ? g.getSelection() : doc.getSelection();
      if (sel) {
        const range = doc.createRange();
        range.selectNodeContents(editor);
        if (!replaceAll) range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } catch (e) {}

    let handled = false;
    try {
      if (typeof g.ClipboardEvent === 'function' && typeof g.DataTransfer === 'function') {
        const dt = new g.DataTransfer();
        dt.setData('text/plain', payload);
        const pasteEv = new g.ClipboardEvent('paste', {
          clipboardData: dt,
          bubbles: true,
          cancelable: true
        });
        const res = editor.dispatchEvent(pasteEv);
        if (!res || (editor.textContent || '').includes(text.slice(0, Math.min(8, text.length)))) {
          handled = true;
        }
      }
    } catch (e) {}

    if (!handled) {
      try {
        if (replaceAll) doc.execCommand('selectAll', false, null);
        handled = doc.execCommand('insertText', false, payload);
      } catch (e) {}
    }

    syncLexicalCursorDirection(editor);
    return handled;
  }

  // Local heuristic token estimator (Arabic consumes ~2.1 chars/token vs English ~3.8 chars/token)
  function estimateTokenCount(text) {
    const s = String(text || '').trim();
    if (!s) return { tokens: 0, words: 0, chars: 0 };
    const arChars = (s.match(/[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/g) || []).length;
    const otherChars = Math.max(0, s.length - arChars);
    const words = s.split(/\\s+/).filter(Boolean).length;
    const tokens = Math.max(1, Math.round(arChars / 2.1 + otherChars / 3.8));
    return { tokens, words, chars: s.length };
  }

  // Mount optional Smart Arabic -> English Composer Bar right above [data-testid="agent-input-box"]
  function attachPromptTranslatorBar(root) {
    const doc = g.document;
    if (!doc || !doc.body) return;

    if (!currentPrefs.showPromptTranslator) {
      doc.querySelectorAll('.adam-en-composer-wrap').forEach(el => el.remove());
      return;
    }

    const boxes = [];
    if (root && root.nodeType === 1) {
      if (root.matches && root.matches('[data-testid="agent-input-box"]')) boxes.push(root);
      if (root.querySelectorAll) root.querySelectorAll('[data-testid="agent-input-box"]').forEach(b => boxes.push(b));
    }
    if (boxes.length === 0) {
      doc.querySelectorAll('[data-testid="agent-input-box"]').forEach(b => boxes.push(b));
    }

    const draftState = g.__adamComposerDraft || (g.__adamComposerDraft = { src: '', out: '', replaceMode: false });

    for (const agentBox of boxes) {
      if (!agentBox || !agentBox.parentElement || agentBox.closest('.adam-ext-ui, [role="dialog"]')) continue;
      if (agentBox.previousElementSibling && agentBox.previousElementSibling.classList && agentBox.previousElementSibling.classList.contains('adam-en-composer-wrap')) {
        continue;
      }

      const wrap = doc.createElement('div');
      wrap.className = 'adam-en-composer-wrap adam-ext-ui';
      wrap.innerHTML =
        '<div class="adam-en-composer-hdr">' +
          '<span class="adam-en-composer-title">' + SVG_TRANSLATE + '<span>مترجم الإدخال الذكي (عربي ← إنجليزي)</span></span>' +
          '<div class="adam-en-composer-controls">' +
            '<span class="adam-telemetry-pill" title="تقدير محلي تقريبي لاستهلاك التوكنز وموازنتها قبل الإرسال">المؤشر: جاهز</span>' +
            '<label class="adam-btn-sm" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">' +
              '<input type="checkbox" class="adam-en-auto-chk"' + (currentPrefs.autoTranslatePrompt ? ' checked' : '') + ' />' +
              '<span>معاينة فورية</span>' +
            '</label>' +
            '<button type="button" class="adam-btn-sm adam-en-mode-btn">' + (draftState.replaceMode ? 'الوضع: استبدال الإدخال' : 'الوضع: إضافة عند المؤشر') + '</button>' +
            '<button type="button" class="adam-btn-sm adam-en-hide-btn" title="إخفاء الشريط">✕ إخفاء</button>' +
          '</div>' +
        '</div>' +
        '<textarea class="adam-en-textarea" dir="rtl" placeholder="اكتب طلبك بالعربية هنا... تُحمى الأوامر والمسارات مثل /plan و @file و C:\\\\... تلقائياً. (Ctrl+Enter للترجمة والإدراج)"></textarea>' +
        '<textarea class="adam-en-preview" dir="ltr" style="display:' + (draftState.out ? 'block' : 'none') + ';" placeholder="English preview..."></textarea>' +
        '<div class="adam-en-composer-controls">' +
          '<button type="button" class="adam-btn adam-btn-primary adam-en-go-btn" style="padding:4px 11px;font-size:11.5px;">ترجمة وإدراج ↓</button>' +
          '<button type="button" class="adam-btn-sm adam-en-preview-btn">معاينة الإنجليزية</button>' +
          '<button type="button" class="adam-btn-sm adam-en-insert-out-btn" style="display:' + (draftState.out ? 'inline-flex' : 'none') + ';">إدراج المعاينة ↓</button>' +
          '<button type="button" class="adam-btn-sm adam-en-clear-btn">مسح</button>' +
          '<span class="adam-en-status" style="font-size:11px;color:var(--muted-foreground,#9ca3af);"></span>' +
        '</div>';

      const srcEl = wrap.querySelector('.adam-en-textarea');
      const outEl = wrap.querySelector('.adam-en-preview');
      const statusEl = wrap.querySelector('.adam-en-status');
      const telemetryEl = wrap.querySelector('.adam-telemetry-pill');
      const insertOutBtn = wrap.querySelector('.adam-en-insert-out-btn');
      const goBtn = wrap.querySelector('.adam-en-go-btn');
      const autoChk = wrap.querySelector('.adam-en-auto-chk');
      const modeBtn = wrap.querySelector('.adam-en-mode-btn');

      srcEl.value = draftState.src || '';
      outEl.value = draftState.out || '';

      const refreshTelemetry = () => {
        if (!telemetryEl) return;
        const arStat = estimateTokenCount(srcEl.value);
        const enStat = estimateTokenCount(outEl.value);
        telemetryEl.innerHTML = '';
        if (arStat.tokens === 0 && enStat.tokens === 0) {
          telemetryEl.textContent = 'المؤشر: جاهز';
          return;
        }
        if (enStat.tokens > 0 && arStat.tokens > 0) {
          const base = doc.createElement('span');
          base.textContent = 'عربي ~' + arStat.tokens + ' توكن ← EN ~' + enStat.tokens + ' توكن';
          telemetryEl.appendChild(base);
          const diffPct = Math.round(((arStat.tokens - enStat.tokens) / arStat.tokens) * 100);
          if (diffPct > 0) {
            const sav = doc.createElement('span');
            sav.className = 'adam-telemetry-save';
            sav.textContent = '• توفير ~' + diffPct + '%';
            telemetryEl.appendChild(sav);
          }
        } else {
          telemetryEl.textContent = 'تقدير: ~' + (arStat.tokens || enStat.tokens) + ' توكن (' + (arStat.words || enStat.words) + ' كلمة)';
        }
      };
      refreshTelemetry();

      let debounceTimer = null;
      const runTranslate = async (insertAfter) => {
        const text = (srcEl.value || '').trim();
        if (!text) return;
        statusEl.textContent = 'جاري الترجمة الذكية...';
        goBtn.disabled = true;
        try {
          const [res] = await batchTranslate([text], { sl: 'ar', tl: 'en', protectTokens: true });
          const enText = (res || text).trim();
          outEl.value = enText;
          outEl.style.display = 'block';
          insertOutBtn.style.display = 'inline-flex';
          draftState.out = enText;
          refreshTelemetry();
          statusEl.textContent = insertAfter ? 'تم الإدراج بالإنجليزية' : 'جاهز للمعاينة';
          if (insertAfter) insertEnglishIntoLexical(enText, draftState.replaceMode);
        } catch (e) {
          statusEl.textContent = 'تعذّر الاتصال بخدمة الترجمة';
        } finally {
          goBtn.disabled = false;
        }
      };

      srcEl.setAttribute('data-adam-dir', detectStrongDirection(srcEl.value, { stripLeadingTokens: false }) || 'rtl');
      srcEl.addEventListener('input', () => {
        draftState.src = srcEl.value;
        srcEl.setAttribute('data-adam-dir', detectStrongDirection(srcEl.value, { stripLeadingTokens: false }) || 'rtl');
        refreshTelemetry();
        if (autoChk.checked) {
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => runTranslate(false), 650);
        }
      });
      srcEl.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runTranslate(true);
        }
      });
      outEl.addEventListener('input', () => {
        draftState.out = outEl.value;
        refreshTelemetry();
      });
      autoChk.addEventListener('change', () => {
        savePrefs({ autoTranslatePrompt: !!autoChk.checked });
      });
      modeBtn.addEventListener('click', () => {
        draftState.replaceMode = !draftState.replaceMode;
        modeBtn.textContent = draftState.replaceMode ? 'الوضع: استبدال الإدخال' : 'الوضع: إضافة عند المؤشر';
      });
      goBtn.addEventListener('click', () => runTranslate(true));
      wrap.querySelector('.adam-en-preview-btn').addEventListener('click', () => runTranslate(false));
      insertOutBtn.addEventListener('click', () => {
        if (outEl.value.trim()) insertEnglishIntoLexical(outEl.value.trim(), draftState.replaceMode);
      });
      wrap.querySelector('.adam-en-clear-btn').addEventListener('click', () => {
        srcEl.value = '';
        outEl.value = '';
        outEl.style.display = 'none';
        insertOutBtn.style.display = 'none';
        draftState.src = '';
        draftState.out = '';
        statusEl.textContent = '';
        refreshTelemetry();
      });
      wrap.querySelector('.adam-en-hide-btn').addEventListener('click', () => {
        savePrefs({ showPromptTranslator: false });
        attachPromptTranslatorBar(doc.body);
      });

      agentBox.parentElement.insertBefore(wrap, agentBox);
    }
  }

  // Safe DOM Markdown renderer for Built-in Skill Reader (no innerHTML injection on markdown content)
  function renderSafeSkillMarkdown(mdText, container) {
    const doc = g.document;
    container.innerHTML = '';
    let body = String(mdText || '').replace(/\\r\\n/g, '\\n');

    const fmMatch = body.match(/^---\\n([\\s\\S]*?)\\n---\\n?/);
    if (fmMatch) {
      const fmRaw = fmMatch[1];
      body = body.slice(fmMatch[0].length);
      const fmCard = doc.createElement('div');
      fmCard.className = 'adam-util-card';
      const nameM = fmRaw.match(/^name:\\s*(.+)$/m);
      const descM = fmRaw.match(/^description:\\s*(?:"([^"]*)"|'([^']*)'|([^\\n]+))/m);
      if (nameM) {
        const h = doc.createElement('div');
        h.className = 'adam-skill-name';
        h.textContent = nameM[1].replace(/^['"]|['"]$/g, '').trim();
        fmCard.appendChild(h);
      }
      if (descM) {
        const p = doc.createElement('p');
        p.className = 'adam-skill-tr-target';
        const dTxt = (descM[1] || descM[2] || descM[3] || '').trim();
        p.textContent = localizeDynamicUI(dTxt) || dTxt;
        fmCard.appendChild(p);
      }
      container.appendChild(fmCard);
    }

    const lines = body.split('\\n');
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\\s*\\x60\\x60\\x60/.test(line)) {
        const codeLines = [];
        i++;
        while (i < lines.length && !/^\\s*\\x60\\x60\\x60/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        const pre = doc.createElement('pre');
        const code = doc.createElement('code');
        code.textContent = codeLines.join('\\n');
        pre.appendChild(code);
        container.appendChild(pre);
        i++;
        continue;
      }
      const hm = line.match(/^(#{1,4})\\s+(.+)$/);
      if (hm) {
        const tag = hm[1].length === 1 ? 'h1' : (hm[1].length === 2 ? 'h2' : 'h3');
        const hEl = doc.createElement(tag);
        hEl.className = 'adam-skill-tr-target';
        hEl.textContent = hm[2].trim();
        container.appendChild(hEl);
        i++;
        continue;
      }
      const lm = line.match(/^\\s*(?:[-*]|\\d+\\.)\\s+(.+)$/);
      if (lm) {
        const li = doc.createElement('li');
        li.className = 'adam-skill-tr-target';
        li.textContent = lm[1].trim();
        container.appendChild(li);
        i++;
        continue;
      }
      if (line.trim()) {
        const para = [line.trim()];
        i++;
        while (i < lines.length && lines[i].trim() && !/^(?:#{1,4}\\s|\\s*(?:[-*]|\\d+\\.)\\s|\\s*\\x60\\x60\\x60)/.test(lines[i])) {
          para.push(lines[i].trim());
          i++;
        }
        const p = doc.createElement('p');
        p.className = 'adam-skill-tr-target';
        p.textContent = para.join(' ');
        container.appendChild(p);
        continue;
      }
      i++;
    }
  }

  // Open Native Antigravity-styled "إضافة آدم" Control Center (Settings | Skills Browser | Dev Tools)
  function openAdamModal() {
    const doc = g.document;
    if (!doc || !doc.body) return;
    const existing = doc.getElementById('adam-ext-backdrop');
    if (existing) {
      existing.remove();
      return;
    }

    const backdrop = doc.createElement('div');
    backdrop.id = 'adam-ext-backdrop';
    backdrop.className = 'adam-ext-ui';

    const modal = doc.createElement('div');
    modal.id = 'adam-ext-modal';
    modal.className = 'agy-dialog adam-ext-ui';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'إعدادات إضافة آدم');

    const sectionsMeta = [
      {
        title: 'الواجهة والاتجاه',
        badge: Object.keys(UI_DICT).length + '+ عبارة محلية',
        items: [
          {
            key: 'localizeUI',
            label: 'تعريب واجهة التطبيق والقوائم والأوامر (/)',
            desc: 'يعرّب نوافذ الإعدادات، أوامر الشرطة المائلة (/)، شريط النماذج وعدّادات الاستخدام، التلميحات، والقوائم مع حماية أسماء النماذج.'
          },
          {
            key: 'rtlEnabled',
            label: 'إصلاح اتجاه النص العربي وحركة الأسهم (RTL / BiDi)',
            desc: 'يضبط اتجاه الفقرات والقوائم وحقول الإدخال (بما فيها تزامن مؤشر الأسهم في الإدخال) بسلاسة دون وميض، مع حماية الأكواد والطرفية.'
          }
        ]
      },
      {
        title: 'مترجم الإدخال (عربي → إنجليزي)',
        badge: 'حماية ذكية للأوامر والمسارات',
        items: [
          {
            key: 'showPromptTranslator',
            label: 'إظهار شريط الكتابة والترجمة فوق حقل الإدخال الآن',
            desc: 'يعرض حقلاً أنيقاً أعلى صندوق الدردشة لكتابة طلبك بالعربية وترجمته فوراً إلى الإنجليزية مع حماية /commands و @mentions ومسارات النظام.'
          },
          {
            key: 'alwaysShowPromptTranslator',
            label: 'إبقاء شريط المترجم ظاهراً تلقائياً مع كل فتح للتطبيق',
            desc: 'عند تعطيله (الافتراضي)، يختفي الشريط في كل جلسة جديدة حتى تقرر تفعيله يدوياً متى احتجت.'
          }
        ]
      },
      {
        title: 'الترجمة الذكية للتفكير والدردشة والوكلاء',
        badge: 'حفظ تلقائي',
        items: [
          {
            key: 'translationEnabled',
            label: 'تفعيل ميزة الترجمة داخل المحادثات',
            desc: 'المفتاح الرئيسي لإظهار أزرار الترجمة وتشغيل محرك ترجمة تفكير النموذج ورسائل الدردشة والوكلاء.'
          },
          {
            key: 'autoTranslateThoughts',
            label: 'ترجمة تلقائية لكل تفكير فور ظهوره',
            desc: 'يترجم فقرات تفكير النموذج تلقائياً عند فتحها دون الحاجة للنقر على «ترجمة الكل» (معطّل افتراضياً).'
            , dependsOn: 'translationEnabled'
          },
          {
            key: 'perThoughtButton',
            label: 'إظهار زر «ترجمة» بجانب كل حقل تفكير',
            desc: 'يعرض زر «ترجمة / عرض الأصل» مستقلاً بجانب كل فقرة تفكير مع استمرار وجود زر «ترجمة الكل» أعلى كل دور.',
            dependsOn: 'translationEnabled'
          },
          {
            key: 'perMessageButton',
            label: 'إظهار زر «ترجمة» على رسائل الدردشة والوكلاء',
            desc: 'يضيف زر «ترجمة» أنيقاً أعلى الردود الإنجليزية في الدردشة العادية، ورسائل الوكلاء الفرعيين، والوكيل المنسّق.',
            dependsOn: 'translationEnabled'
          },
          {
            key: 'autoTranslateMessages',
            label: 'ترجمة تلقائية لرسائل الدردشة والوكلاء الإنجليزية',
            desc: 'يترجم الردود الإنجليزية الجديدة في الدردشة وبين الوكلاء تلقائياً دون انتظار النقر (معطّل افتراضياً).',
            dependsOn: 'translationEnabled'
          },
          {
            key: 'persistTrCache',
            label: 'الاحتفاظ بذاكرة الترجمة محلياً',
            desc: 'يحفظ التلميحات والرسائل المترجمة في المتصفح لتظهر فوراً باللغة العربية في الجلسات القادمة دون انتظار.',
            dependsOn: 'translationEnabled'
          }
        ]
      },
      {
        title: 'القراءة والتكبير وملفات المهارات',
        badge: 'أدوات القراءة',
        items: [
          {
            key: 'translateSkillFiles',
            label: 'إظهار زر «ترجمة الملف» على ملفات المهارات وMarkdown',
            desc: 'يضيف زراً أعلى ملفات المهارات (SKILL.md) والمستندات المفتوحة وكذلك نافذة تفاصيل المهارة لترجمة الوصف والمحتوى بسرعة.',
            dependsOn: 'translationEnabled'
          },
          {
            key: 'ctrlWheelZoom',
            label: 'التكبير والتصغير بعجلة الماوس (Ctrl + Wheel)',
            desc: 'يتيح تكبير أو تصغير نصوص المحادثة والمدخلات وقوائم الأوامر بتمرير عجلة الماوس مع Ctrl، و Ctrl+0 لإعادة الحجم الطبيعي.'
          },
          {
            key: 'chatZoom',
            type: 'zoom-stepper',
            label: 'حجم نص المحادثة والإدخال والأوامر',
            desc: 'التحكم المباشر بنسبة تكبير منطقة القراءة وصندوق الإدخال وقائمة الأوامر (70% – 220%).'
          }
        ]
      }
    ];

    const curProvider = currentPrefs.translationProvider || 'google';
    const providerSectionHtml =
      '<div class="adam-sec-group">' +
        '<div class="adam-sec-hdr">' +
          '<h3 class="adam-sec-title">محرك الترجمة الاختياري</h3>' +
          '<span class="adam-sec-badge">Google • Ollama • Gemini • OpenAI</span>' +
        '</div>' +
        '<div class="adam-card">' +
          '<div class="adam-opt-row">' +
            '<div class="adam-opt-info">' +
              '<span class="adam-opt-label">اختيار مزوّد الترجمة الذكية</span>' +
              '<span class="adam-opt-desc">يُستخدم لترجمة التفكير والرسائل وملفات التخصيص ومترجم الإدخال (بينما تبقى الأسماء التقنية محمية).</span>' +
            '</div>' +
            '<select id="adam-provider-select" class="adam-select">' +
              '<option value="google"' + (curProvider === 'google' ? ' selected' : '') + '>Google Translate (افتراضي مجاني)</option>' +
              '<option value="ollama"' + (curProvider === 'ollama' ? ' selected' : '') + '>Ollama / نموذج محلي</option>' +
              '<option value="gemini"' + (curProvider === 'gemini' ? ' selected' : '') + '>Google Gemini API</option>' +
              '<option value="openai"' + (curProvider === 'openai' ? ' selected' : '') + '>OpenAI / LM Studio / متوافق</option>' +
            '</select>' +
          '</div>' +
          '<div id="adam-provider-config-box" class="adam-provider-box" style="display:' + (curProvider === 'google' ? 'none' : 'flex') + ';">' +
            '<div id="adam-prov-url-row" class="adam-field-row">' +
              '<span class="adam-field-lbl">رابط الخادم (URL)</span>' +
              '<input id="adam-provider-url" class="adam-input" dir="ltr" placeholder="http://127.0.0.1:11434" />' +
            '</div>' +
            '<div class="adam-field-row">' +
              '<span class="adam-field-lbl">اسم النموذج (Model)</span>' +
              '<input id="adam-provider-model" class="adam-input" dir="ltr" placeholder="qwen2.5:7b" />' +
            '</div>' +
            '<div id="adam-prov-key-row" class="adam-field-row">' +
              '<span class="adam-field-lbl">مفتاح API (مشفّر)</span>' +
              '<input id="adam-provider-key" type="password" class="adam-input" dir="ltr" placeholder="أدخل المفتاح لحفظه مشفّراً محلياً..." />' +
              '<button type="button" class="adam-btn-sm" id="adam-save-key-btn">حفظ المفتاح</button>' +
              '<button type="button" class="adam-btn-sm" id="adam-clear-key-btn">مسح</button>' +
              '<span id="adam-provider-key-badge" class="adam-sec-badge">غير محفوظ</span>' +
            '</div>' +
            '<div class="adam-field-row" style="justify-content:space-between;">' +
              '<label class="adam-btn-sm" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">' +
                '<input type="checkbox" id="adam-prov-fallback-chk"' + (currentPrefs.providerFallbackGoogle !== false ? ' checked' : '') + ' />' +
                '<span>الرجوع تلقائياً لـ Google عند تعثّر الاتصال</span>' +
              '</label>' +
              '<div class="adam-skill-actions">' +
                '<span id="adam-provider-test-status" style="font-size:11.5px;color:var(--muted-foreground,#9ca3af);"></span>' +
                '<button type="button" class="adam-btn adam-btn-secondary" id="adam-test-provider-btn">اختبار الاتصال</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const settingsHtml = providerSectionHtml + sectionsMeta.map(sec =>
      '<div class="adam-sec-group">' +
        '<div class="adam-sec-hdr">' +
          '<h3 class="adam-sec-title">' + sec.title + '</h3>' +
          '<span class="adam-sec-badge">' + sec.badge + '</span>' +
        '</div>' +
        '<div class="adam-card">' +
          sec.items.map(opt => {
            if (opt.type === 'zoom-stepper') {
              const pct = Math.round(clampZoom(currentPrefs.chatZoom) * 100);
              return '<div class="adam-opt-row" data-opt-key="' + opt.key + '">' +
                '<div class="adam-opt-info">' +
                  '<span class="adam-opt-label">' + opt.label + '</span>' +
                  '<span class="adam-opt-desc">' + opt.desc + '</span>' +
                '</div>' +
                '<div class="adam-zoom-stepper">' +
                  '<button type="button" class="adam-zoom-btn" data-zoom-delta="-0.1" aria-label="تصغير النص">−</button>' +
                  '<button type="button" id="adam-zoom-readout" class="adam-zoom-btn adam-zoom-readout" data-zoom-reset="1" title="انقر لإعادة الحجم إلى 100%">' + pct + '%</button>' +
                  '<button type="button" class="adam-zoom-btn" data-zoom-delta="0.1" aria-label="تكبير النص">+</button>' +
                '</div>' +
              '</div>';
            }
            return '<div class="adam-opt-row" data-opt-key="' + opt.key + '"' + (opt.dependsOn ? ' data-depends="' + opt.dependsOn + '"' : '') + '>' +
              '<div class="adam-opt-info">' +
                '<span class="adam-opt-label">' + opt.label + '</span>' +
                '<span class="adam-opt-desc">' + opt.desc + '</span>' +
              '</div>' +
              '<button type="button" role="switch" class="adam-switch" data-pref="' + opt.key + '" aria-checked="false" aria-label="' + opt.label + '">' +
                '<span class="adam-switch-thumb"></span>' +
              '</button>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>'
    ).join('');

    const slashRef = [
      { cmd: '/plan', desc: 'تخطيط دقيق خطوة بخطوة قبل تنفيذ المهمة.' },
      { cmd: '/compact', desc: 'ضغط وتلخيص سجل المحادثة لتفريغ نافذة السياق.' },
      { cmd: '/goal', desc: 'متابعة المهمة حتى تحقيق الهدف المحدد بالكامل.' },
      { cmd: '/teamwork', desc: 'تشغيل فريق من الوكلاء المستقلين للعمل معاً بالتوازي.' },
      { cmd: '/grill-me', desc: 'مقابلة تفاعلية لمواءمة الخطة وحسم قرارات التصميم.' },
      { cmd: '/learn', desc: 'مراجعة النجاحات أو التصحيحات لاستخلاص مهارة أو قاعدة قابلة لإعادة الاستخدام.' },
      { cmd: '/boost', desc: 'منسّق متعدد الوكلاء للمهام البرمجية والبحثية العميقة.' },
      { cmd: '/schedule', desc: 'جدولة تعليمات دورية أو مؤقت زمني بالخلفية.' },
      { cmd: '/btw', desc: 'طرح سؤال جانبي سريع دون مقاطعة المحادثة الرئيسية.' },
      { cmd: '/browser', desc: 'مهام تصفح الويب والتفاعل مع الصفحات عبر المتصفح.' }
    ];

    const toolsHtml =
      '<div class="adam-util-card">' +
        '<h3 class="adam-sec-title">مترجم تعليمات المبرمج السريع (عربي ← إنجليزي)</h3>' +
        '<p class="adam-opt-desc">صِغ طلبك بالعربية مع أي رموز أو أوامر مثل /plan أو @file أو مسار، وسيتم تحويله لإنجليزية تقنية واضحة جاهزة للإدراج.</p>' +
        '<textarea id="adam-tool-ar-in" class="adam-en-textarea" dir="rtl" placeholder="مثال: حلل ملف C:\\\\app\\\\index.js وأصلح الخطأ بدون تغيير التصميم"></textarea>' +
        '<textarea id="adam-tool-en-out" class="adam-en-preview" dir="ltr" placeholder="English output..."></textarea>' +
        '<div class="adam-skill-actions">' +
          '<button type="button" class="adam-btn adam-btn-primary" id="adam-tool-tr-btn">ترجمة الآن</button>' +
          '<button type="button" class="adam-btn adam-btn-secondary" id="adam-tool-insert-btn">إدراج في الدردشة</button>' +
          '<button type="button" class="adam-btn adam-btn-secondary" id="adam-tool-copy-btn">نسخ الإنجليزية</button>' +
        '</div>' +
      '</div>' +
      '<div class="adam-util-card">' +
        '<h3 class="adam-sec-title">الأوامر السريعة (/) والإدراج الفوري</h3>' +
        '<div class="adam-skills-list">' +
          slashRef.map(it =>
            '<div class="adam-skill-top" style="padding:5px 0;border-bottom:1px solid var(--border,rgba(128,128,128,0.12));">' +
              '<div style="min-width:0;flex:1;">' +
                '<span class="adam-skill-name">' + it.cmd + '</span>' +
                '<div class="adam-skill-desc">' + it.desc + '</div>' +
              '</div>' +
              '<button type="button" class="adam-btn-sm adam-insert-cmd-btn" data-cmd="' + it.cmd + '">إدراج</button>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>' +
      '<div class="adam-util-card">' +
        '<h3 class="adam-sec-title">محوّل مسارات Windows / File URI / WSL</h3>' +
        '<input id="adam-path-in" class="adam-input" dir="ltr" placeholder="C:\\\\Users\\\\ADAM\\\\Desktop\\\\SKILL.md  أو  file:///C:/...  أو  /mnt/c/..." />' +
        '<div id="adam-path-out" class="adam-skills-list" style="font-size:12px;"></div>' +
      '</div>';

    const logoHdrHtml = ADAM_LOGO_URI
      ? '<img class="adam-modal-hdr-logo" src="' + ADAM_LOGO_URI + '" alt="شعار إضافة آدم" />'
      : '';

    modal.innerHTML =
      '<div class="adam-modal-hdr">' +
        '<div class="adam-modal-title-wrap">' +
          logoHdrHtml +
          '<div>' +
            '<h2 class="adam-modal-title">إضافة آدم للتعريب والترجمة</h2>' +
            '<p class="adam-modal-sub">مؤسسة آدم التقنية • antigravity arabic (Adam Extension)</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="adam-modal-close" aria-label="إغلاق">✕</button>' +
      '</div>' +
      '<div class="adam-tabs" role="tablist">' +
        '<button type="button" role="tab" class="adam-tab-btn adam-tab-active" data-tab="settings" aria-selected="true">الإعدادات</button>' +
        '<button type="button" role="tab" class="adam-tab-btn" data-tab="skills" aria-selected="false">التخصيصات والموارد</button>' +
        '<button type="button" role="tab" class="adam-tab-btn" data-tab="tools" aria-selected="false">أدوات المبرمج</button>' +
      '</div>' +
      '<div class="adam-modal-body">' +
        '<div class="adam-tab-pane" data-pane="settings" style="display:flex;flex-direction:column;gap:16px;">' + settingsHtml + '</div>' +
        '<div class="adam-tab-pane" data-pane="skills" style="display:none;flex-direction:column;gap:12px;">' +
          '<div id="adam-skills-browser-view" style="display:flex;flex-direction:column;gap:10px;">' +
            '<div class="adam-chip-row">' +
              '<button type="button" class="adam-type-chip adam-chip-active" data-kind="all">الكل</button>' +
              '<button type="button" class="adam-type-chip" data-kind="skill">المهارات</button>' +
              '<button type="button" class="adam-type-chip" data-kind="rule">القواعد</button>' +
              '<button type="button" class="adam-type-chip" data-kind="agent">الوكلاء والعمل</button>' +
              '<button type="button" class="adam-type-chip" data-kind="mcp">خوادم MCP</button>' +
            '</div>' +
            '<div class="adam-skills-toolbar">' +
              '<input id="adam-skills-search" type="search" class="adam-input" placeholder="ابحث في المهارات، القواعد، الوكلاء، أو خوادم MCP..." />' +
              '<select id="adam-skills-filter" class="adam-select"><option value="">كل المصادر</option></select>' +
              '<span id="adam-skills-count" class="adam-sec-badge">جاري التحميل...</span>' +
            '</div>' +
            '<div id="adam-skills-list" class="adam-skills-list"></div>' +
          '</div>' +
          '<div id="adam-skill-reader-view" style="display:none;flex-direction:column;gap:10px;">' +
            '<div class="adam-skill-viewer-hdr">' +
              '<div class="adam-skill-actions">' +
                '<button type="button" class="adam-btn adam-btn-secondary" id="adam-skill-back-btn">← العودة للقائمة</button>' +
                '<span id="adam-reader-title" class="adam-skill-name"></span>' +
              '</div>' +
              '<div class="adam-skill-actions">' +
                '<button type="button" class="adam-btn adam-btn-primary" id="adam-skill-tr-btn">ترجمة المحتوى بالكامل</button>' +
                '<button type="button" class="adam-btn adam-btn-secondary" id="adam-skill-insert-btn">إدراج في المحادثة</button>' +
                '<button type="button" class="adam-btn adam-btn-secondary" id="adam-skill-copy-btn">نسخ المسار</button>' +
              '</div>' +
            '</div>' +
            '<div id="adam-skill-md-body" class="adam-skill-md-body"></div>' +
          '</div>' +
        '</div>' +
        '<div class="adam-tab-pane" data-pane="tools" style="display:none;flex-direction:column;gap:12px;">' + toolsHtml + '</div>' +
      '</div>' +
      '<div class="adam-modal-ftr">' +
        '<span id="adam-cache-stat">الذاكرة المخبأة: ' + trCache.size + ' عبارة</span>' +
        '<div class="adam-ftr-actions">' +
          '<button type="button" class="adam-btn adam-btn-secondary" data-action="translate-visible">ترجمة الرسائل الظاهرة</button>' +
          '<button type="button" class="adam-btn adam-btn-secondary" data-action="clear-cache">مسح الذاكرة</button>' +
          '<button type="button" class="adam-btn adam-btn-secondary" data-action="reset">الافتراضي</button>' +
          '<button type="button" class="adam-btn adam-btn-primary" data-action="close">تم</button>' +
        '</div>' +
      '</div>';

    function syncModalControls() {
      modal.querySelectorAll('button[role="switch"][data-pref]').forEach(sw => {
        const k = sw.getAttribute('data-pref');
        sw.setAttribute('aria-checked', currentPrefs[k] ? 'true' : 'false');
      });
      modal.querySelectorAll('.adam-opt-row[data-depends]').forEach(row => {
        const dep = row.getAttribute('data-depends');
        if (!currentPrefs[dep]) row.classList.add('adam-opt-dimmed');
        else row.classList.remove('adam-opt-dimmed');
      });
      const zEl = modal.querySelector('#adam-zoom-readout');
      if (zEl) zEl.textContent = Math.round(clampZoom(currentPrefs.chatZoom) * 100) + '%';
      const stat = modal.querySelector('#adam-cache-stat');
      if (stat) stat.textContent = 'الذاكرة المخبأة: ' + trCache.size + ' عبارة';
    }

    function applyPrefChange(changedKey, nextVal) {
      if (changedKey === 'alwaysShowPromptTranslator' && nextVal) {
        savePrefs({ alwaysShowPromptTranslator: true, showPromptTranslator: true });
      } else {
        savePrefs({ [changedKey]: nextVal });
      }
      injectStyles();
      syncModalControls();

      if (changedKey === 'showPromptTranslator' || changedKey === 'alwaysShowPromptTranslator') {
        attachPromptTranslatorBar(doc.body);
      } else if (changedKey === 'localizeUI') {
        if (nextVal) processSubtree(doc.body);
        else revertUILocalization();
      } else if (changedKey === 'rtlEnabled') {
        if (nextVal) processSubtree(doc.body);
        else revertRtlLayout();
      } else if (changedKey === 'translationEnabled') {
        if (!nextVal) {
          revertAllTranslations();
        } else {
          attachTurnMasterButtons(doc.body);
          attachPerThoughtButtons(doc.body);
          attachMessageTranslateButtons(doc.body);
          if (currentPrefs.autoTranslateThoughts) {
            doc.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach(tb => {
              const thCont = findThinkingContainer(tb);
              if (thCont) {
                userManualOrigBlocks.delete(thCont);
                schedulePreDisplayThoughtTranslation(thCont);
              }
            });
          }
        }
      } else if (changedKey === 'autoTranslateThoughts') {
        if (nextVal && currentPrefs.translationEnabled) {
          doc.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach(tb => {
            const thCont = findThinkingContainer(tb);
            if (thCont) {
              userManualOrigBlocks.delete(thCont);
              const turnCont = findWorkedContainer(thCont);
              if (turnCont) userManualOrigBlocks.delete(turnCont);
              schedulePreDisplayThoughtTranslation(thCont);
            }
          });
        }
      } else if (changedKey === 'perThoughtButton') {
        if (nextVal && currentPrefs.translationEnabled) attachPerThoughtButtons(doc.body);
      } else if (changedKey === 'perMessageButton' || changedKey === 'translateSkillFiles') {
        if (nextVal && currentPrefs.translationEnabled) attachMessageTranslateButtons(doc.body);
      } else if (changedKey === 'ctrlWheelZoom') {
        applyChatZoom();
      } else if (changedKey === 'autoTranslateMessages') {
        if (nextVal && currentPrefs.translationEnabled) attachMessageTranslateButtons(doc.body);
      } else if (changedKey === 'persistTrCache') {
        if (nextVal) schedulePersistCache();
      }
    }

    syncModalControls();

    // Sync Optional Translation Provider UI + Secure Keyring Status
    const provSelect = modal.querySelector('#adam-provider-select');
    const provBox = modal.querySelector('#adam-provider-config-box');
    const provUrlRow = modal.querySelector('#adam-prov-url-row');
    const provUrlIn = modal.querySelector('#adam-provider-url');
    const provModelIn = modal.querySelector('#adam-provider-model');
    const provKeyRow = modal.querySelector('#adam-prov-key-row');
    const provKeyIn = modal.querySelector('#adam-provider-key');
    const provKeyBadge = modal.querySelector('#adam-provider-key-badge');
    const provTestStatus = modal.querySelector('#adam-provider-test-status');
    const provFallbackChk = modal.querySelector('#adam-prov-fallback-chk');
    let cachedProvStatus = { hasGeminiKey: false, geminiHint: '', hasOpenaiKey: false, openaiHint: '' };

    const syncProviderFields = async (refreshKeys) => {
      const p = provSelect.value || 'google';
      provBox.style.display = p === 'google' ? 'none' : 'flex';
      if (p === 'ollama') {
        provUrlRow.style.display = 'flex';
        provKeyRow.style.display = 'none';
        provUrlIn.value = currentPrefs.ollamaUrl || 'http://127.0.0.1:11434';
        provUrlIn.placeholder = 'http://127.0.0.1:11434';
        provModelIn.value = currentPrefs.ollamaModel || 'qwen2.5:7b';
        provModelIn.placeholder = 'qwen2.5:7b أو llama3.1';
      } else if (p === 'gemini') {
        provUrlRow.style.display = 'none';
        provKeyRow.style.display = 'flex';
        provModelIn.value = currentPrefs.geminiModel || 'gemini-2.5-flash';
        provModelIn.placeholder = 'gemini-2.5-flash';
      } else if (p === 'openai') {
        provUrlRow.style.display = 'flex';
        provKeyRow.style.display = 'flex';
        provUrlIn.value = currentPrefs.openaiBaseUrl || 'https://api.openai.com/v1';
        provUrlIn.placeholder = 'https://api.openai.com/v1 أو http://127.0.0.1:1234/v1';
        provModelIn.value = currentPrefs.openaiModel || 'gpt-4o-mini';
        provModelIn.placeholder = 'gpt-4o-mini أو local-model';
      }
      if (refreshKeys) {
        const st = await callNativeBridge('getProviderStatus');
        if (st && typeof st === 'object') cachedProvStatus = st;
      }
      if (p === 'gemini') {
        provKeyBadge.textContent = cachedProvStatus.hasGeminiKey
          ? ('محفوظ (' + cachedProvStatus.geminiHint + ')')
          : 'غير محفوظ';
      } else if (p === 'openai') {
        provKeyBadge.textContent = cachedProvStatus.hasOpenaiKey
          ? ('محفوظ (' + cachedProvStatus.openaiHint + ')')
          : 'اختياري للخادم المحلي';
      }
    };
    syncProviderFields(true);

    provSelect.addEventListener('change', () => {
      savePrefs({ translationProvider: provSelect.value || 'google' });
      provTestStatus.textContent = '';
      syncProviderFields(false);
    });
    provUrlIn.addEventListener('input', () => {
      const p = provSelect.value;
      if (p === 'ollama') savePrefs({ ollamaUrl: provUrlIn.value.trim() });
      else if (p === 'openai') savePrefs({ openaiBaseUrl: provUrlIn.value.trim() });
    });
    provModelIn.addEventListener('input', () => {
      const p = provSelect.value;
      if (p === 'ollama') savePrefs({ ollamaModel: provModelIn.value.trim() });
      else if (p === 'gemini') savePrefs({ geminiModel: provModelIn.value.trim() });
      else if (p === 'openai') savePrefs({ openaiModel: provModelIn.value.trim() });
    });
    provFallbackChk.addEventListener('change', () => {
      savePrefs({ providerFallbackGoogle: !!provFallbackChk.checked });
    });
    modal.querySelector('#adam-save-key-btn').addEventListener('click', async () => {
      const p = provSelect.value;
      const val = (provKeyIn.value || '').trim();
      if (!val || (p !== 'gemini' && p !== 'openai')) return;
      const res = await callNativeBridge('setProviderKey', { provider: p, apiKey: val });
      provKeyIn.value = '';
      if (res && res.ok) {
        provTestStatus.textContent = res.encrypted ? 'تم التشفير والحفظ بأمان' : 'حُفظ للجلسة الحالية فقط';
      } else {
        provTestStatus.textContent = 'غير متاح في هذا الوضع';
      }
      syncProviderFields(true);
    });
    modal.querySelector('#adam-clear-key-btn').addEventListener('click', async () => {
      const p = provSelect.value;
      if (p !== 'gemini' && p !== 'openai') return;
      await callNativeBridge('setProviderKey', { provider: p, apiKey: '' });
      provKeyIn.value = '';
      provTestStatus.textContent = 'تم مسح المفتاح';
      syncProviderFields(true);
    });
    modal.querySelector('#adam-test-provider-btn').addEventListener('click', async () => {
      const p = provSelect.value;
      const b = modal.querySelector('#adam-test-provider-btn');
      b.disabled = true;
      provTestStatus.textContent = 'جاري الاختبار...';
      try {
        const res = await callNativeBridge('testProvider', {
          provider: p,
          endpointUrl: provUrlIn.value.trim(),
          model: provModelIn.value.trim()
        });
        if (res && res.ok) {
          provTestStatus.textContent = 'متصل: ' + (res.detail || 'جاهز للعمل');
        } else {
          provTestStatus.textContent = 'تعذّر: ' + ((res && res.error) || 'تحقق من الإعدادات');
        }
      } finally {
        b.disabled = false;
      }
    });

    // Tab switching + lazy Unified Customizations Browser (Skills | Rules | Agents | MCP)
    let skillsLoaded = false;
    let skillsData = [];
    let activeKindFilter = 'all';
    let currentReaderSkill = null;
    let readerTranslated = false;

    const kindLabels = {
      skill: 'مهارة',
      rule: 'قاعدة',
      agent: 'وكيل / سير عمل',
      workflow: 'وكيل / سير عمل',
      mcp: 'خادم MCP'
    };

    const renderMcpDetails = (info, container) => {
      container.innerHTML = '';
      if (!info) {
        container.textContent = 'تعذر تحميل بيانات خادم MCP.';
        return;
      }
      const metaCard = doc.createElement('div');
      metaCard.className = 'adam-util-card';
      const titleEl = doc.createElement('div');
      titleEl.className = 'adam-skill-name';
      titleEl.textContent = info.name || '';
      metaCard.appendChild(titleEl);
      if (info.transport) {
        const trEl = doc.createElement('pre');
        const cdEl = doc.createElement('code');
        cdEl.textContent = info.transport;
        trEl.appendChild(cdEl);
        metaCard.appendChild(trEl);
      }
      if (Array.isArray(info.envKeys) && info.envKeys.length > 0) {
        const envEl = doc.createElement('p');
        envEl.textContent = 'المتغيرات البيئية المعرّفة (مقنّعة للأمان): ' + info.envKeys.join(' ، ');
        metaCard.appendChild(envEl);
      }
      container.appendChild(metaCard);

      if (Array.isArray(info.tools) && info.tools.length > 0) {
        const hdr = doc.createElement('h2');
        hdr.textContent = 'الأدوات المتاحة (' + info.tools.length + ')';
        container.appendChild(hdr);
        for (const tl of info.tools) {
          const itemCard = doc.createElement('div');
          itemCard.className = 'adam-skill-card';
          const nm = doc.createElement('span');
          nm.className = 'adam-skill-name';
          nm.textContent = tl.name;
          itemCard.appendChild(nm);
          if (tl.description) {
            const dp = doc.createElement('p');
            dp.className = 'adam-skill-desc adam-skill-tr-target';
            dp.textContent = localizeDynamicUI(tl.description) || tl.description;
            itemCard.appendChild(dp);
          }
          container.appendChild(itemCard);
        }
      }
      if (info.instructionsMd) {
        const ih = doc.createElement('h2');
        ih.textContent = 'التعليمات المرفقة (instructions.md)';
        container.appendChild(ih);
        const subBox = doc.createElement('div');
        subBox.className = 'adam-skill-md-body';
        renderSafeSkillMarkdown(info.instructionsMd, subBox);
        container.appendChild(subBox);
      }
    };

    const closeModal = () => {
      backdrop.remove();
      doc.removeEventListener('keydown', onEsc);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    doc.addEventListener('keydown', onEsc);

    const renderSkillsList = () => {
      const q = (modal.querySelector('#adam-skills-search').value || '').trim().toLowerCase();
      const plug = modal.querySelector('#adam-skills-filter').value || '';
      const listEl = modal.querySelector('#adam-skills-list');
      const cntEl = modal.querySelector('#adam-skills-count');
      listEl.innerHTML = '';

      const filtered = skillsData.filter(s => {
        const sKind = (s.kind === 'workflow') ? 'agent' : (s.kind || 'skill');
        if (activeKindFilter !== 'all' && sKind !== activeKindFilter) return false;
        if (plug && s.plugin !== plug) return false;
        if (!q) return true;
        return (s.name && s.name.toLowerCase().includes(q))
          || (s.plugin && s.plugin.toLowerCase().includes(q))
          || (s.description && s.description.toLowerCase().includes(q))
          || (s.descriptionAr && s.descriptionAr.toLowerCase().includes(q))
          || (s.globs && s.globs.toLowerCase().includes(q));
      });
      cntEl.textContent = filtered.length + ' عنصر';

      if (filtered.length === 0) {
        const empty = doc.createElement('div');
        empty.className = 'adam-opt-desc';
        empty.textContent = skillsData.length === 0
          ? 'تعذر قراءة التخصيصات من القرص في هذه النافذة.'
          : 'لا توجد عناصر مطابقة لبحثك.';
        listEl.appendChild(empty);
        return;
      }

      const cap = filtered.slice(0, 140);
      for (const sk of cap) {
        const card = doc.createElement('div');
        card.className = 'adam-skill-card';

        const top = doc.createElement('div');
        top.className = 'adam-skill-top';
        const leftMeta = doc.createElement('div');
        leftMeta.style.display = 'flex';
        leftMeta.style.alignItems = 'center';
        leftMeta.style.gap = '6px';
        const kindBadge = doc.createElement('span');
        kindBadge.className = 'adam-sec-badge';
        kindBadge.textContent = kindLabels[sk.kind || 'skill'] || 'مهارة';
        const nm = doc.createElement('span');
        nm.className = 'adam-skill-name';
        nm.textContent = sk.name;
        leftMeta.appendChild(nm);
        leftMeta.appendChild(kindBadge);
        const badge = doc.createElement('span');
        badge.className = 'adam-sec-badge';
        badge.textContent = sk.plugin || 'عام';
        top.appendChild(leftMeta);
        top.appendChild(badge);
        card.appendChild(top);

        const desc = doc.createElement('div');
        desc.className = 'adam-skill-desc';
        const arDesc = sk.descriptionAr || localizeDynamicUI(sk.description) || (trCache.get(sk.description) || '');
        const extraRuleInfo = (sk.kind === 'rule' && (sk.trigger || sk.globs))
          ? ('[' + [sk.trigger, sk.globs].filter(Boolean).join(' • ') + '] ')
          : '';
        desc.textContent = extraRuleInfo + (arDesc || sk.description || '');
        card.appendChild(desc);

        const acts = doc.createElement('div');
        acts.className = 'adam-skill-actions';

        if (sk.path || sk.kind === 'mcp') {
          const readBtn = doc.createElement('button');
          readBtn.type = 'button';
          readBtn.className = 'adam-btn-sm';
          readBtn.textContent = sk.kind === 'mcp' ? 'استعراض الخادم' : 'قراءة الملف';
          readBtn.onclick = async () => {
            modal.querySelector('#adam-skills-browser-view').style.display = 'none';
            modal.querySelector('#adam-skill-reader-view').style.display = 'flex';
            modal.querySelector('#adam-reader-title').textContent = sk.name;
            const bodyEl = modal.querySelector('#adam-skill-md-body');
            bodyEl.textContent = 'جاري التحميل...';
            currentReaderSkill = sk;
            readerTranslated = false;
            modal.querySelector('#adam-skill-tr-btn').textContent = 'ترجمة المحتوى بالكامل';
            if (sk.kind === 'mcp') {
              const info = await callNativeBridge('readMcpServer', sk.serverKey || sk.name);
              renderMcpDetails(info, bodyEl);
            } else {
              const rawMd = await callNativeBridge('readSkill', sk.path);
              if (!rawMd) {
                bodyEl.textContent = 'تعذر فتح الملف من: ' + sk.path;
                return;
              }
              renderSafeSkillMarkdown(rawMd, bodyEl);
            }
          };
          acts.appendChild(readBtn);
        }

        const insBtn = doc.createElement('button');
        insBtn.type = 'button';
        insBtn.className = 'adam-btn-sm';
        insBtn.textContent = 'إدراج في المحادثة';
        insBtn.onclick = () => {
          const refTxt = sk.kind === 'mcp'
            ? ('Use MCP server "' + sk.name + '" ')
            : (sk.kind === 'rule'
              ? ('Follow rule "' + sk.name + '" (' + (sk.path || sk.name) + ') ')
              : ('Use ' + (sk.kind === 'agent' ? 'agent' : 'skill') + ' "' + sk.name + '" (' + (sk.path || sk.name) + ') '));
          insertEnglishIntoLexical(refTxt, false);
          closeModal();
        };
        acts.appendChild(insBtn);

        if (sk.path) {
          const cpBtn = doc.createElement('button');
          cpBtn.type = 'button';
          cpBtn.className = 'adam-btn-sm';
          cpBtn.textContent = 'نسخ المسار';
          cpBtn.onclick = () => {
            if (g.navigator && g.navigator.clipboard) g.navigator.clipboard.writeText(sk.path).catch(() => {});
            cpBtn.textContent = 'تم النسخ';
            setTimeout(() => { cpBtn.textContent = 'نسخ المسار'; }, 1200);
          };
          acts.appendChild(cpBtn);
        }

        if (!arDesc && sk.description && !sk.description.startsWith('Tools:')) {
          const trOneBtn = doc.createElement('button');
          trOneBtn.type = 'button';
          trOneBtn.className = 'adam-btn-sm';
          trOneBtn.textContent = 'ترجمة الوصف';
          trOneBtn.onclick = async () => {
            trOneBtn.textContent = '...';
            const [res] = await batchTranslate([sk.description], { sl: 'en', tl: 'ar', protectTokens: true });
            if (res) {
              sk.descriptionAr = res;
              desc.textContent = extraRuleInfo + res;
              syncModalControls();
            }
            trOneBtn.remove();
          };
          acts.appendChild(trOneBtn);
        }

        card.appendChild(acts);
        listEl.appendChild(card);
      }
    };

    const loadSkillsCatalog = async () => {
      if (skillsLoaded) return;
      skillsLoaded = true;
      const cntEl = modal.querySelector('#adam-skills-count');
      let list = await callNativeBridge('listCustomizations');
      if (!Array.isArray(list)) list = await callNativeBridge('listSkills');
      if (Array.isArray(list) && list.length > 0) {
        skillsData = list.map(s => Object.assign({}, s, {
          descriptionAr: s.descriptionAr || localizeDynamicUI(s.description) || ''
        }));
      } else {
        skillsData = [];
      }
      const filterEl = modal.querySelector('#adam-skills-filter');
      const plugins = Array.from(new Set(skillsData.map(s => s.plugin).filter(Boolean))).sort();
      plugins.forEach(p => {
        const opt = doc.createElement('option');
        opt.value = p;
        opt.textContent = p;
        filterEl.appendChild(opt);
      });
      if (skillsData.length === 0) cntEl.textContent = 'غير متاح في هذا الوضع';
      renderSkillsList();
    };

    modal.querySelectorAll('.adam-type-chip').forEach(ch => {
      ch.addEventListener('click', () => {
        activeKindFilter = ch.getAttribute('data-kind') || 'all';
        modal.querySelectorAll('.adam-type-chip').forEach(x => {
          x.classList.toggle('adam-chip-active', x === ch);
        });
        renderSkillsList();
      });
    });

    modal.querySelectorAll('.adam-tab-btn').forEach(tb => {
      tb.addEventListener('click', () => {
        const targetTab = tb.getAttribute('data-tab');
        modal.querySelectorAll('.adam-tab-btn').forEach(b => {
          const active = b.getAttribute('data-tab') === targetTab;
          b.classList.toggle('adam-tab-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        modal.querySelectorAll('.adam-tab-pane').forEach(p => {
          p.style.display = p.getAttribute('data-pane') === targetTab ? 'flex' : 'none';
        });
        if (targetTab === 'skills') loadSkillsCatalog();
      });
    });

    modal.querySelector('#adam-skills-search').addEventListener('input', renderSkillsList);
    modal.querySelector('#adam-skills-filter').addEventListener('change', renderSkillsList);
    modal.querySelector('#adam-skill-back-btn').addEventListener('click', () => {
      modal.querySelector('#adam-skill-reader-view').style.display = 'none';
      modal.querySelector('#adam-skills-browser-view').style.display = 'flex';
    });
    modal.querySelector('#adam-skill-insert-btn').addEventListener('click', () => {
      if (!currentReaderSkill) return;
      const sk = currentReaderSkill;
      const refTxt = sk.kind === 'mcp'
        ? ('Use MCP server "' + sk.name + '" ')
        : (sk.kind === 'rule'
          ? ('Follow rule "' + sk.name + '" (' + (sk.path || sk.name) + ') ')
          : ('Read and follow ' + (sk.kind === 'agent' ? 'agent' : 'skill') + ' "' + sk.name + '" (' + (sk.path || sk.name) + ') '));
      insertEnglishIntoLexical(refTxt, false);
      closeModal();
    });
    modal.querySelector('#adam-skill-copy-btn').addEventListener('click', () => {
      if (!currentReaderSkill) return;
      const copyVal = currentReaderSkill.path || currentReaderSkill.name || '';
      if (copyVal && g.navigator && g.navigator.clipboard) g.navigator.clipboard.writeText(copyVal).catch(() => {});
      const b = modal.querySelector('#adam-skill-copy-btn');
      b.textContent = 'تم النسخ';
      setTimeout(() => { b.textContent = 'نسخ المسار'; }, 1200);
    });
    modal.querySelector('#adam-skill-tr-btn').addEventListener('click', async () => {
      const bodyEl = modal.querySelector('#adam-skill-md-body');
      const trBtn = modal.querySelector('#adam-skill-tr-btn');
      const targets = Array.from(bodyEl.querySelectorAll('.adam-skill-tr-target'));
      if (readerTranslated) {
        targets.forEach(el => {
          const orig = el.getAttribute('data-orig-text');
          if (orig) el.textContent = orig;
        });
        readerTranslated = false;
        trBtn.textContent = 'ترجمة المحتوى بالكامل';
        return;
      }
      const pending = targets.filter(el => {
        const t = (el.textContent || '').trim();
        return t.length > 2 && /[A-Za-z]{2,}/.test(t) && !ARABIC_RE.test(t);
      });
      if (pending.length === 0) return;
      trBtn.disabled = true;
      trBtn.textContent = 'جاري الترجمة السريعة...';
      try {
        const origs = pending.map(el => {
          if (!el.getAttribute('data-orig-text')) el.setAttribute('data-orig-text', el.textContent);
          return el.getAttribute('data-orig-text');
        });
        const out = await batchTranslate(origs, { sl: 'auto', tl: 'ar', protectTokens: true });
        pending.forEach((el, i) => {
          if (out[i]) el.textContent = out[i];
        });
        readerTranslated = true;
        trBtn.textContent = 'عرض الأصل بالإنجليزية';
        syncModalControls();
      } finally {
        trBtn.disabled = false;
      }
    });

    // Dev Tools Tab handlers
    modal.querySelector('#adam-tool-tr-btn').addEventListener('click', async () => {
      const arIn = (modal.querySelector('#adam-tool-ar-in').value || '').trim();
      if (!arIn) return;
      const btn = modal.querySelector('#adam-tool-tr-btn');
      btn.disabled = true;
      btn.textContent = 'جاري الترجمة...';
      try {
        const [enOut] = await batchTranslate([arIn], { sl: 'ar', tl: 'en', protectTokens: true });
        modal.querySelector('#adam-tool-en-out').value = (enOut || arIn).trim();
        syncModalControls();
      } finally {
        btn.disabled = false;
        btn.textContent = 'ترجمة الآن';
      }
    });
    modal.querySelector('#adam-tool-insert-btn').addEventListener('click', () => {
      const txt = (modal.querySelector('#adam-tool-en-out').value || '').trim();
      if (txt) {
        insertEnglishIntoLexical(txt, false);
        closeModal();
      }
    });
    modal.querySelector('#adam-tool-copy-btn').addEventListener('click', () => {
      const txt = (modal.querySelector('#adam-tool-en-out').value || '').trim();
      if (txt && g.navigator && g.navigator.clipboard) {
        g.navigator.clipboard.writeText(txt).catch(() => {});
        const b = modal.querySelector('#adam-tool-copy-btn');
        b.textContent = 'تم النسخ';
        setTimeout(() => { b.textContent = 'نسخ الإنجليزية'; }, 1200);
      }
    });
    modal.querySelectorAll('.adam-insert-cmd-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        if (cmd) {
          insertEnglishIntoLexical(cmd + ' ', false);
          closeModal();
        }
      });
    });
    modal.querySelector('#adam-path-in').addEventListener('input', (e) => {
      const raw = (e.target.value || '').trim();
      const outBox = modal.querySelector('#adam-path-out');
      outBox.innerHTML = '';
      if (!raw) return;
      let winPath = raw;
      if (/^file:\\/\\/\\//i.test(raw)) winPath = decodeURIComponent(raw.slice(8)).replace(/\\//g, '\\\\');
      else if (/^\\/mnt\\/([a-zA-Z])\\//i.test(raw)) winPath = raw.replace(/^\\/mnt\\/([a-zA-Z])\\//i, (_m, d) => d.toUpperCase() + ':\\\\').replace(/\\//g, '\\\\');
      const posixSlash = winPath.replace(/\\\\/g, '/');
      const fileUri = /^[A-Za-z]:\\//.test(posixSlash) ? 'file:///' + posixSlash : posixSlash;
      const wslPath = /^[A-Za-z]:\\//.test(posixSlash) ? '/mnt/' + posixSlash[0].toLowerCase() + posixSlash.slice(2) : posixSlash;
      [
        { lbl: 'Windows', val: winPath },
        { lbl: 'File URI (لفتح الملفات)', val: fileUri },
        { lbl: 'WSL / Linux', val: wslPath }
      ].forEach(item => {
        const row = doc.createElement('div');
        row.className = 'adam-skill-top';
        const txt = doc.createElement('code');
        txt.style.direction = 'ltr';
        txt.style.wordBreak = 'break-all';
        txt.textContent = item.lbl + ': ' + item.val;
        const cp = doc.createElement('button');
        cp.type = 'button';
        cp.className = 'adam-btn-sm';
        cp.textContent = 'نسخ';
        cp.onclick = () => {
          if (g.navigator && g.navigator.clipboard) g.navigator.clipboard.writeText(item.val).catch(() => {});
          cp.textContent = 'تم';
          setTimeout(() => { cp.textContent = 'نسخ'; }, 1000);
        };
        row.appendChild(txt);
        row.appendChild(cp);
        outBox.appendChild(row);
      });
    });

    modal.querySelectorAll('button[role="switch"][data-pref]').forEach(sw => {
      sw.addEventListener('click', () => {
        const key = sw.getAttribute('data-pref');
        const nextVal = sw.getAttribute('aria-checked') !== 'true';
        applyPrefChange(key, nextVal);
      });
    });
    modal.querySelectorAll('[data-zoom-delta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = parseFloat(btn.getAttribute('data-zoom-delta')) || 0;
        setChatZoom((currentPrefs.chatZoom || 1) + d, true);
        syncModalControls();
      });
    });
    const resetZoomBtn = modal.querySelector('[data-zoom-reset]');
    if (resetZoomBtn) {
      resetZoomBtn.addEventListener('click', () => {
        setChatZoom(1, true);
        syncModalControls();
      });
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    modal.querySelector('.adam-modal-close').addEventListener('click', closeModal);
    modal.querySelector('[data-action="close"]').addEventListener('click', closeModal);
    modal.querySelector('[data-action="clear-cache"]').addEventListener('click', () => {
      trCache.clear();
      try { g.localStorage.removeItem(CACHE_KEY); } catch (e) {}
      syncModalControls();
    });
    modal.querySelector('[data-action="translate-visible"]').addEventListener('click', () => {
      if (!currentPrefs.translationEnabled) applyPrefChange('translationEnabled', true);
      attachMessageTranslateButtons(doc.body);
      doc.querySelectorAll('[data-print-root], [data-markdown-root], [data-testid="user-message-content"], [data-testid="coordinator-card-latest-line"]').forEach(el => {
        if (el.closest('.adam-ext-ui')) return;
        if (el.matches('[data-markdown-root]') && (findThinkingContainer(el) || el.closest('[data-print-root]'))) return;
        if (hasSubstantiveEnglish(el)) {
          userManualOrigBlocks.delete(el);
          translateMessageElement(el, findMsgButtonForEl(el), false);
        }
      });
      closeModal();
    });
    modal.querySelector('[data-action="reset"]').addEventListener('click', () => {
      savePrefs(DEFAULT_PREFS);
      provSelect.value = DEFAULT_PREFS.translationProvider;
      provFallbackChk.checked = DEFAULT_PREFS.providerFallbackGoogle;
      syncProviderFields(true);
      injectStyles();
      syncModalControls();
      processSubtree(doc.body);
    });

    backdrop.appendChild(modal);
    doc.body.appendChild(backdrop);
  }

  // Mount "إضافة آدم" using native R6 (SideBarButton) aesthetic above Settings
  function attachAdamExtensionButton(root) {
    const doc = g.document;
    if (!doc) return;

    const settingsBtn = (root && root.querySelector ? root.querySelector('[data-testid="settings-button"]') : null)
      || doc.querySelector('[data-testid="settings-button"]');

    const syncSidebarBtnWithSettings = (btn, settingsBtn) => {
      try {
        if (settingsBtn.className) {
          btn.className = settingsBtn.className + ' adam-ext-ui';
        }
        const cs = g.getComputedStyle ? g.getComputedStyle(settingsBtn) : null;
        if (cs) {
          btn.style.direction = cs.direction || 'ltr';
          btn.style.textAlign = cs.textAlign || 'left';
          btn.style.justifyContent = cs.justifyContent || 'flex-start';
          btn.style.alignItems = cs.alignItems || 'center';
          btn.style.paddingTop = cs.paddingTop;
          btn.style.paddingRight = cs.paddingRight;
          btn.style.paddingBottom = cs.paddingBottom;
          btn.style.paddingLeft = cs.paddingLeft;
          if (cs.gap && cs.gap !== 'normal') btn.style.gap = cs.gap;
          if (cs.fontSize) btn.style.fontSize = cs.fontSize;
          if (cs.fontWeight) btn.style.fontWeight = cs.fontWeight;
          if (cs.borderRadius) btn.style.borderRadius = cs.borderRadius;
        }
      } catch (e) {}
    };

    if (settingsBtn && settingsBtn.parentElement) {
      const container = settingsBtn.parentElement;
      const existingBtn = doc.getElementById('adam-ext-sidebar-btn');
      if (existingBtn) {
        syncSidebarBtnWithSettings(existingBtn, settingsBtn);
        return;
      }
      const btn = doc.createElement('button');
      btn.id = 'adam-ext-sidebar-btn';
      btn.type = 'button';
      btn.className = 'adam-ext-ui';
      btn.setAttribute('aria-label', 'إضافة آدم');
      btn.setAttribute('title', 'فتح إعدادات إضافة آدم للتعريب والترجمة');
      const svgIco = settingsBtn.querySelector('svg');
      const ics = svgIco && g.getComputedStyle ? g.getComputedStyle(svgIco) : null;
      const iw = (ics && ics.width && ics.width !== 'auto' && ics.width !== '0px') ? ics.width : '16px';
      const ih = (ics && ics.height && ics.height !== 'auto' && ics.height !== '0px') ? ics.height : '16px';
      const sideIconHtml = ADAM_LOGO_URI
        ? '<img class="adam-sidebar-logo" src="' + ADAM_LOGO_URI + '" alt="" style="width:' + iw + ';height:' + ih + ';" />'
        : '';
      btn.innerHTML = sideIconHtml + '<span class="truncate">إضافة آدم</span>';
      syncSidebarBtnWithSettings(btn, settingsBtn);
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        openAdamModal();
      };
      container.insertBefore(btn, settingsBtn);
      return;
    }

    // Fallback for Antigravity IDE (VS Code activitybar gear)
    const gearIcon = doc.querySelector('.monaco-workbench .part.activitybar .codicon-settings-gear');
    const actionItem = gearIcon ? gearIcon.closest('li.action-item') : null;
    if (actionItem && actionItem.parentElement && !doc.getElementById('adam-ext-ide-btn')) {
      const li = doc.createElement('li');
      li.className = 'action-item adam-ext-ui';
      const btn = doc.createElement('button');
      btn.id = 'adam-ext-ide-btn';
      btn.type = 'button';
      btn.className = 'adam-ext-ui';
      btn.setAttribute('title', 'إضافة آدم للتعريب والترجمة');
      btn.setAttribute('aria-label', 'إضافة آدم');
      btn.innerHTML = ADAM_LOGO_URI
        ? '<img class="adam-ide-logo" src="' + ADAM_LOGO_URI + '" alt="إضافة آدم" />'
        : '<span style="font-size:13px;font-weight:700;line-height:1;">ع</span>';
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        openAdamModal();
      };
      li.appendChild(btn);
      actionItem.parentElement.insertBefore(li, actionItem);
    }
  }

  function scheduleFileViewerRefresh(printRoot) {
    if (!printRoot || !printRoot.isConnected || !currentPrefs.translationEnabled) return;
    if (printRoot.getAttribute('data-adam-msg-tr') !== 'true' || userManualOrigBlocks.has(printRoot)) return;
    const prev = msgTimers.get(printRoot);
    if (prev) clearTimeout(prev);
    const tid = setTimeout(() => {
      msgTimers.delete(printRoot);
      if (!printRoot.isConnected || printRoot.getAttribute('data-adam-msg-tr') !== 'true') return;
      translateMessageElement(printRoot, findMsgButtonForEl(printRoot), false);
    }, 100);
    msgTimers.set(printRoot, tid);
  }

  function processSubtree(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.closest && root.closest(BROWSER_SANDBOX_SELECTOR)) return;
    fixWindowsLinksInRoot(root);
    if (root.isContentEditable || (root.closest && root.closest(SKIP_SELECTOR))) {
      syncLexicalCursorDirection(root);
      return;
    }

    if (currentPrefs.rtlEnabled) {
      sanitizeProtectedLayouts(root.ownerDocument || g.document);
      if (!isProtectedLayoutOrBrowser(root)) {
        if (root.matches && root.matches(BLOCK_TAGS)) fixBlockElement(root);
        if (root.matches && (root.matches('input') || root.matches('textarea'))) fixInputField(root);
        if (root.matches && (root.matches('ul') || root.matches('ol'))) fixSingleList(root);
        if (root.matches && root.matches('span.truncate.w-full, div.truncate.w-full')) fixSingleSidebarItem(root);
      }

      if (root.querySelectorAll) {
        root.querySelectorAll(BLOCK_TAGS).forEach(fixBlockElement);
        root.querySelectorAll('input, textarea').forEach(fixInputField);
        root.querySelectorAll('ul, ol').forEach(fixSingleList);
        root.querySelectorAll('span.truncate.w-full, div.truncate.w-full').forEach(fixSingleSidebarItem);
      }
    }

    syncLexicalCursorDirection(root);

    if (currentPrefs.localizeUI) {
      localizeSubtree(root);
    }

    attachAdamExtensionButton(root);
    attachPromptTranslatorBar(root);

    if (currentPrefs.translationEnabled) {
      attachTurnMasterButtons(root);
      attachPerThoughtButtons(root);
      attachMessageTranslateButtons(root);

      const printHost = root.closest ? root.closest('[data-print-root]') : null;
      if (printHost && printHost !== root) scheduleFileViewerRefresh(printHost);

      if (currentPrefs.autoTranslateThoughts) {
        const thDirect = root.matches && root.matches('[data-testid="thinking-collapsible-trigger"]')
          ? [root]
          : Array.from(root.querySelectorAll ? root.querySelectorAll('[data-testid="thinking-collapsible-trigger"]') : []);
        thDirect.forEach(tb => {
          const thCont = findThinkingContainer(tb);
          if (thCont) schedulePreDisplayThoughtTranslation(thCont);
        });

        const parentTh = findThinkingContainer(root);
        if (parentTh) schedulePreDisplayThoughtTranslation(parentTh);
      }
    }
  }

  function init() {
    injectStyles();
    const doc = g.document;
    if (!doc) return;
    const targetNode = doc.body || doc.documentElement;
    if (!targetNode) return;

    processSubtree(targetNode);

    if (g.__agyActiveObserver) {
      try { g.__agyActiveObserver.disconnect(); } catch (e) {}
    }

    g.__agyInputHandler = (e) => {
      if (!currentPrefs.rtlEnabled) return;
      const target = e.target;
      if (target && !target.isContentEditable && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) {
        fixInputField(target);
      }
      if (target && target.closest && target.closest('[data-lexical-editor="true"]')) {
        syncLexicalCursorDirection(target);
      }
    };

    if (!g.__agyInputHooked) {
      g.__agyInputHooked = true;
      ['input', 'keyup', 'mouseup', 'focusin', 'paste'].forEach(evName => {
        doc.addEventListener(evName, (e) => {
          if (g.__agyInputHandler) g.__agyInputHandler(e);
        }, true);
      });
    }

    // Fix Lexical word-by-word navigation (Ctrl+ArrowLeft / Ctrl+ArrowRight) in RTL blocks:
    // Lexical's ABb() calls selection.modify(..., isBackward, "word") without flipping direction for RTL.
    let flippingWordArrow = false;
    g.__agyWordArrowHandler = (e) => {
      if (!currentPrefs.rtlEnabled || flippingWordArrow) return;
      if (!e || !e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target;
      const ed = t && t.closest ? t.closest('[data-lexical-editor="true"]') : null;
      if (!ed || (ed.closest && ed.closest('.adam-ext-ui, .monaco-editor, .xterm'))) return;

      let activeDir = ed.getAttribute('data-adam-dir') || '';
      try {
        const sel = g.getSelection ? g.getSelection() : doc.getSelection();
        let node = sel && sel.focusNode ? sel.focusNode : null;
        if (node && node.nodeType === 3) node = node.parentElement;
        const blk = node && node.closest ? node.closest('[data-adam-dir], p, li, [data-lexical-editor="true"]') : null;
        if (blk && (ed === blk || ed.contains(blk))) {
          activeDir = (g.getComputedStyle ? g.getComputedStyle(blk).direction : blk.getAttribute('data-adam-dir')) || activeDir;
        }
      } catch (err) {}
      if (activeDir !== 'rtl') return;

      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();

      const nextKey = e.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      const nextCode = nextKey === 'ArrowRight' ? 39 : 37;
      flippingWordArrow = true;
      try {
        const synth = new g.KeyboardEvent('keydown', {
          key: nextKey,
          code: nextKey,
          keyCode: nextCode,
          which: nextCode,
          ctrlKey: true,
          shiftKey: !!e.shiftKey,
          bubbles: true,
          cancelable: true,
          composed: true
        });
        ed.dispatchEvent(synth);
      } finally {
        flippingWordArrow = false;
      }
    };

    if (!g.__agyWordNavHooked) {
      g.__agyWordNavHooked = true;
      doc.addEventListener('keydown', (e) => {
        if (g.__agyWordArrowHandler) g.__agyWordArrowHandler(e);
      }, true);
    }

    g.__agyWheelZoomHandler = (e) => {
      if (!currentPrefs.ctrlWheelZoom) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest('.monaco-editor, .xterm, [data-testid="browser-pane"], webview')) return;
      e.preventDefault();
      e.stopPropagation();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      setChatZoom((currentPrefs.chatZoom || 1) + step, true);
    };

    g.__agyKeyZoomHandler = (e) => {
      if (!currentPrefs.ctrlWheelZoom) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (e.key !== '0' && e.code !== 'Digit0' && e.code !== 'Numpad0') return;
      const t = e.target;
      if (t && t.closest && t.closest('.monaco-editor, .xterm')) return;
      e.preventDefault();
      setChatZoom(1, true);
    };

    if (!g.__agyZoomHooked) {
      g.__agyZoomHooked = true;
      doc.addEventListener('wheel', (e) => {
        if (g.__agyWheelZoomHandler) g.__agyWheelZoomHandler(e);
      }, { passive: false, capture: true });
      doc.addEventListener('keydown', (e) => {
        if (g.__agyKeyZoomHandler) g.__agyKeyZoomHandler(e);
      }, true);
    }

    g.__agyLinkClickHandler = (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const raw = a.getAttribute('href');
      if (!raw) return;
      const fixed = normalizeWindowsFileUri(raw);
      if (fixed !== raw) a.setAttribute('href', fixed);
    };

    if (!g.__agyLinkClickHooked) {
      g.__agyLinkClickHooked = true;
      doc.addEventListener('click', (e) => {
        if (g.__agyLinkClickHandler) g.__agyLinkClickHandler(e);
      }, true);
    }

    g.__agyHoverLocalizeHandler = (e) => {
      if (!currentPrefs.localizeUI) return;
      const raw = e && e.target;
      const target = raw && raw.nodeType === 1 ? raw : (raw && raw.parentElement);
      if (!target || (target.closest && target.closest('.adam-ext-ui, .monaco-editor, .xterm, ' + BROWSER_SANDBOX_SELECTOR))) return;
      const tipEl = target.closest ? target.closest('[title], [aria-label]') : null;
      if (!tipEl) return;
      ['title', 'aria-label'].forEach(attr => {
        const val = tipEl.getAttribute(attr);
        if (!val || ARABIC_RE.test(val)) return;
        const trimmed = val.trim();
        const tr = localizeDynamicUI(trimmed) || (trCache.has(trimmed) ? trCache.get(trimmed) : null);
        if (tr && tr !== val) {
          let map = origAttrMap.get(tipEl);
          if (!map) {
            map = {};
            origAttrMap.set(tipEl, map);
          }
          if (!(attr in map)) map[attr] = val;
          tipEl.setAttribute('data-adam-orig-attrs', '1');
          tipEl.setAttribute(attr, tr);
        }
      });
    };

    if (!g.__agyHoverHooked) {
      g.__agyHoverHooked = true;
      ['pointerenter', 'mouseover', 'focusin'].forEach(evName => {
        doc.addEventListener(evName, (e) => {
          if (g.__agyHoverLocalizeHandler) g.__agyHoverLocalizeHandler(e);
        }, true);
      });
    }

    const observer = new MutationObserver((mutations) => {
      try {
        for (const m of mutations) {
          if (m.type === 'childList') {
            if (m.target && m.target.nodeType === 1 && !(m.target.closest && m.target.closest(SKIP_SELECTOR))) {
              if (currentPrefs.rtlEnabled) {
                const hostBlock = m.target.closest ? m.target.closest(BLOCK_TAGS) : null;
                if (hostBlock) fixBlockElement(hostBlock);
                const hostList = m.target.closest ? m.target.closest('ul, ol') : null;
                if (hostList) fixSingleList(hostList);
              }
            }
            for (const node of m.addedNodes) {
              if (node.nodeType === 1) {
                processSubtree(node);
              } else if (node.nodeType === 3 && node.parentElement && !(node.parentElement.closest && node.parentElement.closest(SKIP_SELECTOR))) {
                const pe = node.parentElement;
                if (currentPrefs.rtlEnabled) {
                  const b = pe.closest(BLOCK_TAGS);
                  if (b) fixBlockElement(b);
                  const l = pe.closest('ul, ol');
                  if (l) fixSingleList(l);
                }
                if (currentPrefs.localizeUI) localizeUIElementsWithDict(pe);
                if (currentPrefs.translationEnabled) {
                  const printContainer = pe.closest('[data-print-root]');
                  const mdContainer = printContainer || pe.closest('[data-markdown-root], [data-testid="user-message-content"], [data-testid="coordinator-card-latest-line"]');
                  if (mdContainer) {
                    const thCont = findThinkingContainer(mdContainer);
                    if (thCont) {
                      if (currentPrefs.autoTranslateThoughts) schedulePreDisplayThoughtTranslation(thCont);
                    } else {
                      attachMessageTranslateButtons(mdContainer);
                      if (printContainer) scheduleFileViewerRefresh(printContainer);
                    }
                  }
                }
              }
            }
          } else if (m.type === 'characterData' && m.target && m.target.parentElement) {
            const pe = m.target.parentElement;
            if (pe.isContentEditable || (pe.closest && pe.closest(SKIP_SELECTOR))) {
              if (currentPrefs.rtlEnabled && pe.closest && pe.closest('[data-lexical-editor="true"]')) {
                syncLexicalCursorDirection(pe);
              }
              continue;
            }
            if (currentPrefs.rtlEnabled) {
              const b = pe.closest(BLOCK_TAGS);
              if (b) fixBlockElement(b);
              const l = pe.closest('ul, ol');
              if (l) fixSingleList(l);
            }
            const wfSpan = pe.closest('[data-testid="worked-for-collapsible"] span.text-muted-foreground');
            if (wfSpan) localizeWorkedForSpan(wfSpan);
            const thSpan = pe.closest('[data-testid="thinking-collapsible-trigger"] > span');
            if (thSpan) {
              localizeThoughtSpan(thSpan);
              if (currentPrefs.translationEnabled && currentPrefs.autoTranslateThoughts) {
                const thContainer = findThinkingContainer(thSpan);
                if (thContainer) schedulePreDisplayThoughtTranslation(thContainer);
              }
            }
            const printHost = pe.closest('[data-print-root]');
            const mdRoot = printHost || pe.closest('[data-markdown-root], [data-testid="user-message-content"], [data-testid="coordinator-card-latest-line"]');
            if (mdRoot) {
              if (currentPrefs.translationEnabled) {
                const rel = findThinkingContainer(mdRoot);
                if (rel) {
                  if (currentPrefs.autoTranslateThoughts) schedulePreDisplayThoughtTranslation(rel);
                } else {
                  attachMessageTranslateButtons(mdRoot);
                  if (printHost) scheduleFileViewerRefresh(printHost);
                }
              }
            } else if (currentPrefs.localizeUI) {
              localizeUIElementsWithDict(pe);
            }
          } else if (m.type === 'attributes' && currentPrefs.localizeUI && m.target && m.target.nodeType === 1) {
            const el = m.target;
            if (!(el.closest && el.closest('[data-markdown-root], [data-print-root], [data-testid="markdown-frontmatter"], pre, code, .monaco-editor, .xterm, [contenteditable], .agy-inplace-tr-btn, .adam-ext-ui, ' + BROWSER_SANDBOX_SELECTOR))) {
              localizeUIElementsWithDict(el);
            }
          }
        }
      } finally {
        observer.takeRecords();
      }
    });

    g.__agyActiveObserver = observer;

    observer.observe(targetNode, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'aria-label', 'placeholder']
    });
    observer.takeRecords();
  }

  if (g.document && g.document.readyState !== 'loading') {
    init();
  } else if (g.document) {
    g.document.addEventListener('DOMContentLoaded', init);
  }
  if (g.addEventListener) {
    g.addEventListener('load', init);
  }
})();
`;

// Runs in Page Main World (bypasses contextIsolation) to normalize bare Windows paths like "C:/.../SKILL.md" -> "file:///C:/.../SKILL.md"
// so ConnectRPC (StatUri/ReadFile/GetFileContents) over WebSocket/fetch never fails with "unknown uri scheme".
const MAIN_WORLD_URI_FIX_CODE = String.raw`
(function fixAntigravityWindowsUris() {
  if (typeof window === 'undefined' || window.__agyUriSchemeFixApplied) return;
  window.__agyUriSchemeFixApplied = true;

  const normUri = function(raw) {
    if (typeof raw !== 'string') return raw;
    const s = raw.trim();
    if (/^[A-Za-z]:[/\\]/.test(s)) {
      return 'file:///' + s.replace(/\\/g, '/');
    }
    if (/^file:\/\/(?=[A-Za-z]:)/i.test(s)) {
      return 'file:///' + s.slice(7).replace(/\\/g, '/');
    }
    if (/^file:\/(?=[A-Za-z]:)/i.test(s)) {
      return 'file:///' + s.slice(6).replace(/\\/g, '/');
    }
    return raw;
  };

  const URI_KEYS = new Set(['uri', 'fileUri', 'absoluteUri', 'targetUri', 'directoryUri', 'sourceUri']);
  const patchObj = function(obj, depth) {
    if (!obj || typeof obj !== 'object' || depth > 6) return false;
    let changed = false;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) {
        if (obj[i] && typeof obj[i] === 'object' && patchObj(obj[i], depth + 1)) changed = true;
      }
      return changed;
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = obj[k];
      if (typeof v === 'string' && URI_KEYS.has(k)) {
        const nv = normUri(v);
        if (nv !== v) {
          obj[k] = nv;
          changed = true;
        }
      } else if (v && typeof v === 'object') {
        if (patchObj(v, depth + 1)) changed = true;
      }
    }
    return changed;
  };

  if (typeof window.WebSocket === 'function' && window.WebSocket.prototype && typeof window.WebSocket.prototype.send === 'function') {
    const origSend = window.WebSocket.prototype.send;
    window.WebSocket.prototype.send = function(data) {
      try {
        if (typeof data === 'string' && data.indexOf('"type":"start"') !== -1 && data.indexOf(':') !== -1) {
          const parsed = JSON.parse(data);
          if (parsed && parsed.payload && patchObj(parsed.payload, 0)) {
            data = JSON.stringify(parsed);
          }
        }
      } catch (e) {}
      return origSend.call(this, data);
    };
  }

  if (typeof window.fetch === 'function') {
    const origFetch = window.fetch;
    window.fetch = function(input, init) {
      try {
        if (init && init.body) {
          if (typeof init.body === 'string' && init.body[0] === '{' && init.body.indexOf(':') !== -1) {
            const parsed = JSON.parse(init.body);
            if (patchObj(parsed, 0)) {
              init = Object.assign({}, init, { body: JSON.stringify(parsed) });
            }
          } else if (init.body instanceof Uint8Array && init.body.byteLength > 6 && init.body[0] === 0 && init.body[5] === 123) {
            const txt = new TextDecoder('utf-8').decode(init.body.subarray(5));
            if (txt.indexOf(':') !== -1) {
              const parsed = JSON.parse(txt);
              if (patchObj(parsed, 0)) {
                const enc = new TextEncoder().encode(JSON.stringify(parsed));
                const nextBuf = new Uint8Array(5 + enc.byteLength);
                nextBuf[0] = 0;
                const len = enc.byteLength;
                nextBuf[1] = (len >>> 24) & 0xff;
                nextBuf[2] = (len >>> 16) & 0xff;
                nextBuf[3] = (len >>> 8) & 0xff;
                nextBuf[4] = len & 0xff;
                nextBuf.set(enc, 5);
                init = Object.assign({}, init, { body: nextBuf });
              }
            }
          }
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', function(e) {
      try {
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        const href = a.getAttribute('href');
        if (!href) return;
        const next = normUri(href);
        if (next !== href) a.setAttribute('href', next);
      } catch (err) {}
    }, true);
  }
})();
`;

function buildBootstrapCode() {
  const lines = [
    '/*',
    ' * antigravity arabic — إضافة آدم (Adam Extension)',
    ' * Adam Technology Organization — مؤسسة آدم التقنية',
    ' * Auto-generated bootstrap. Re-run install.js to update.',
    ' */',
    "import { app } from 'electron';",
    '',
    'const CORE_CSS = ' + JSON.stringify(CORE_CSS) + ';',
    'const MAIN_WORLD_URI_FIX = ' + JSON.stringify(MAIN_WORLD_URI_FIX_CODE) + ';',
    'const CONTENT_SCRIPT = ' + JSON.stringify(RUNTIME_INJECTION_CODE) + ';',
    '',
    "app.on('web-contents-created', (_event, webContents) => {",
    "  webContents.on('dom-ready', () => {",
    "    try {",
    "      const url = typeof webContents.getURL === 'function' ? webContents.getURL() : '';",
    "      if (!/^(?:app:|file:|vscode-file:|vscode-webview:)/i.test(url)) return;",
    "      webContents.insertCSS(CORE_CSS).catch(() => {});",
    "      webContents.executeJavaScript(MAIN_WORLD_URI_FIX).catch(() => {});",
    "      webContents.executeJavaScript(CONTENT_SCRIPT).catch(() => {});",
    "    } catch (e) {}",
    "  });",
    '});',
    '',
    "await import('./main.orig.js');",
    '',
  ];
  return lines.join('\n');
}

// ─── Cross-Platform Target Discovery (Win / macOS / Linux) ───────────

function findInstallations() {
  const platform = os.platform();
  const home = os.homedir();
  const found = [];
  const seenDirs = new Set();

  const candidateDirs = [];
  if (process.env.ANTIGRAVITY_PATH) {
    candidateDirs.push(process.env.ANTIGRAVITY_PATH);
  }

  if (platform === 'win32') {
    candidateDirs.push(
      path.join(home, 'AppData', 'Local', 'Programs', 'antigravity'),
      path.join(home, 'AppData', 'Local', 'Programs', 'Antigravity IDE'),
      path.join('C:', 'Program Files', 'antigravity'),
      path.join('C:', 'Program Files', 'Antigravity IDE')
    );
  } else if (platform === 'darwin') {
    candidateDirs.push(
      '/Applications/Antigravity.app/Contents',
      '/Applications/Antigravity IDE.app/Contents',
      path.join(home, 'Applications', 'Antigravity.app', 'Contents'),
      path.join(home, 'Applications', 'Antigravity IDE.app', 'Contents')
    );
  } else {
    candidateDirs.push(
      '/usr/share/antigravity',
      '/usr/share/antigravity-ide',
      '/opt/antigravity',
      '/opt/antigravity-ide',
      '/usr/lib/antigravity',
      path.join(home, '.local', 'share', 'antigravity')
    );
  }

  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;

    let canonical = dir;
    try {
      canonical = fs.realpathSync(dir);
    } catch (e) {}
    const key = platform === 'win32' ? canonical.toLowerCase() : canonical;
    if (seenDirs.has(key)) continue;
    seenDirs.add(key);

    const resDir = fs.existsSync(path.join(canonical, 'Resources'))
      ? path.join(canonical, 'Resources')
      : path.join(canonical, 'resources');

    const asarPath = path.join(resDir, 'app.asar');
    if (fs.existsSync(asarPath)) {
      found.push({
        type: 'asar',
        name: 'Antigravity (Desktop App)',
        dir: canonical,
        resDir,
        asarPath,
        origAsarPath: path.join(resDir, 'app.asar.orig')
      });
      continue;
    }

    const mainJs = path.join(resDir, 'app', 'out', 'main.js');
    if (fs.existsSync(mainJs)) {
      found.push({
        type: 'ide',
        name: 'Antigravity IDE',
        dir: canonical,
        resDir,
        mainJs,
        origJs: path.join(resDir, 'app', 'out', 'main.orig.js')
      });
    }
  }

  return found;
}

// ─── Installers ──────────────────────────────────────────────────────

function buildMenuArabizerBlock() {
  return `
// === Antigravity Menu Arabizer ===
(function hookAntigravityMenus() {
  try {
    const MENU_DICT = ${JSON.stringify(UI_DICT)};
    const MENU_DICT_LOWER = Object.create(null);
    for (const k in MENU_DICT) {
      if (Object.prototype.hasOwnProperty.call(MENU_DICT, k) && k.length > 3) {
        const lk = k.toLowerCase();
        if (!(lk in MENU_DICT_LOWER)) MENU_DICT_LOWER[lk] = MENU_DICT[k];
      }
    }
    const trMenuLbl = (lbl) => {
      if (typeof lbl !== 'string') return lbl;
      const trimmed = lbl.trim();
      if (MENU_DICT[trimmed]) return MENU_DICT[trimmed];
      if (trimmed.length > 3 && MENU_DICT_LOWER[trimmed.toLowerCase()]) return MENU_DICT_LOWER[trimmed.toLowerCase()];
      const m = trimmed.match(/^(No|\\d+) agent(s?) running$/);
      if (m) return m[1] === 'No' ? 'لا يوجد وكلاء قيد التشغيل' : (m[1] === '1' ? 'وكيل واحد قيد التشغيل' : m[1] + ' وكلاء قيد التشغيل');
      return lbl;
    };
    const mapTpl = (tpl) => Array.isArray(tpl) ? tpl.map(it => {
      if (!it || typeof it !== 'object') return it;
      const next = Object.assign({}, it);
      if (next.label) next.label = trMenuLbl(next.label);
      if (Array.isArray(next.submenu)) next.submenu = mapTpl(next.submenu);
      return next;
    }) : tpl;
    if (typeof electron_1 !== 'undefined' && electron_1.Menu && !electron_1.Menu.__agyHooked) {
      electron_1.Menu.__agyHooked = true;
      const origBuild = electron_1.Menu.buildFromTemplate.bind(electron_1.Menu);
      electron_1.Menu.buildFromTemplate = (tpl) => origBuild(mapTpl(tpl));
    }
    if (typeof electron_1 !== 'undefined' && electron_1.ipcMain && !electron_1.ipcMain.__adamSkillsHooked) {
      electron_1.ipcMain.__adamSkillsHooked = true;
      const fsSk = require('fs');
      const pathSk = require('path');
      const osSk = require('os');
      const geminiRoot = pathSk.join(osSk.homedir(), '.gemini');
      const TRUSTED_ORIGIN_RE = /^(?:app:|file:|vscode-file:|vscode-webview:|https?:\\/\\/(?:127\\.0\\.0\\.1|localhost)(?::\\d+)?(?:\\/|$))/i;
      const isTrustedIpcSender = (ev) => {
        try {
          const url = (ev && ev.senderFrame && typeof ev.senderFrame.url === 'string')
            ? ev.senderFrame.url
            : ((ev && ev.sender && typeof ev.sender.getURL === 'function') ? ev.sender.getURL() : '');
          return TRUSTED_ORIGIN_RE.test(url);
        } catch (e) {
          return false;
        }
      };

      const parseSkillMeta = (raw) => {
        const m = String(raw || '').match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---/);
        if (!m) return {};
        const lines = m[1].split(/\\r?\\n/);
        let name = '';
        let desc = '';
        for (let i = 0; i < lines.length; i++) {
          const nm = lines[i].match(/^name:\\s*(.+)$/);
          if (nm) name = nm[1].replace(/^['"]|['"]$/g, '').trim();
          const dm = lines[i].match(/^description:\\s*(.*)$/);
          if (dm) {
            const rest = dm[1].trim();
            if (rest === '>-' || rest === '>' || rest === '|-' || rest === '|') {
              const parts = [];
              for (let j = i + 1; j < lines.length; j++) {
                if (/^[a-zA-Z0-9_-]+:\\s*/.test(lines[j]) && !/^\\s+/.test(lines[j])) break;
                parts.push(lines[j].trim());
              }
              desc = parts.filter(Boolean).join(' ').trim();
            } else if (rest.startsWith("'") && !rest.endsWith("'")) {
              const parts = [rest.slice(1).trim()];
              for (let j = i + 1; j < lines.length; j++) {
                const ln = lines[j].trim();
                if (ln.endsWith("'")) { parts.push(ln.slice(0, -1).trim()); break; }
                parts.push(ln);
              }
              desc = parts.filter(Boolean).join(' ').trim();
            } else {
              desc = rest.replace(/^['"]|['"]$/g, '').trim();
            }
          }
        }
        return { name, description: desc.replace(/\\s+/g, ' ').trim() };
      };

      const scanSkillsCatalog = () => {
        const roots = [
          { dir: pathSk.join(geminiRoot, 'config', 'plugins'), source: 'config-plugin' },
          { dir: pathSk.join(geminiRoot, 'config', 'skills'), source: 'custom' },
          { dir: pathSk.join(geminiRoot, 'antigravity', 'builtin', 'skills'), source: 'builtin' },
          { dir: pathSk.join(geminiRoot, 'skills'), source: 'custom' },
          { dir: pathSk.join(geminiRoot, 'antigravity', 'cache', 'marketplaces'), source: 'marketplace' }
        ];
        const byKey = new Map();
        const walk = (d, rootSrc) => {
          let ents;
          try { ents = fsSk.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
          for (const ent of ents) {
            if (ent.name === 'node_modules' || ent.name === '.git') continue;
            const full = pathSk.join(d, ent.name);
            if (ent.isDirectory()) {
              walk(full, rootSrc);
            } else if (ent.name === 'SKILL.md') {
              try {
                const st = fsSk.statSync(full);
                if (st.size > 524288) continue;
                const raw = fsSk.readFileSync(full, 'utf8');
                const meta = parseSkillMeta(raw);
                const folderName = pathSk.basename(pathSk.dirname(full));
                const name = meta.name || folderName;
                const rel = pathSk.relative(geminiRoot, full).replace(/\\\\/g, '/');
                const pm = rel.match(/plugins\\/([^/]+)\\//);
                const plugin = rootSrc === 'builtin' ? 'builtin' : (pm ? pm[1] : rootSrc);
                const key = plugin + '::' + name;
                if (!byKey.has(key)) {
                  byKey.set(key, {
                    name,
                    plugin,
                    description: meta.description || '',
                    descriptionAr: (meta.description && MENU_DICT[meta.description]) ? MENU_DICT[meta.description] : '',
                    path: full
                  });
                }
              } catch (e) {}
            }
          }
        };
        roots.forEach(r => walk(r.dir, r.source));
        return Array.from(byKey.values()).sort((a, b) => a.name.localeCompare(b.name));
      };

      electron_1.ipcMain.handle('adam:list-skills', (ev) => {
        if (!isTrustedIpcSender(ev)) return [];
        return scanSkillsCatalog();
      });
      electron_1.ipcMain.handle('adam:read-skill', (ev, reqPath) => {
        if (!isTrustedIpcSender(ev)) return null;
        try {
          if (typeof reqPath !== 'string' || !reqPath) return null;
          const baseReal = fsSk.realpathSync(geminiRoot);
          const targetReal = fsSk.realpathSync(pathSk.resolve(reqPath));
          const rel = pathSk.relative(baseReal, targetReal);
          if (!rel || rel.startsWith('..') || pathSk.isAbsolute(rel)) return null;
          const low = targetReal.toLowerCase();
          if (!low.endsWith('.md') && !low.endsWith('.mdc')) return null;
          const st = fsSk.statSync(targetReal);
          if (!st.isFile() || st.size > 524288) return null;
          return fsSk.readFileSync(targetReal, 'utf8');
        } catch (e) {
          return null;
        }
      });

      const parseFrontmatter = (raw) => {
        const meta = parseSkillMeta(raw);
        const fm = String(raw || '').match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---/);
        if (fm) {
          const trig = fm[1].match(/^trigger:\\s*(.+)$/m);
          const glb = fm[1].match(/^globs:\\s*(.+)$/m);
          if (trig) meta.trigger = trig[1].replace(/^['"]|['"]$/g, '').trim();
          if (glb) meta.globs = glb[1].replace(/^['"]|['"]$/g, '').trim();
        }
        return meta;
      };

      const scanMcpServers = () => {
        const servers = new Map();
        const mcpSchemaDir = pathSk.join(geminiRoot, 'antigravity', 'mcp');

        const addCfgFile = (cfgPath, pluginLabel) => {
          try {
            if (!fsSk.existsSync(cfgPath)) return;
            const j = JSON.parse(fsSk.readFileSync(cfgPath, 'utf8'));
            const map = j && j.mcpServers && typeof j.mcpServers === 'object' ? j.mcpServers : {};
            for (const sName of Object.keys(map)) {
              const spec = map[sName] || {};
              const key = (pluginLabel && pluginLabel !== 'global') ? (pluginLabel + '_' + sName) : sName;
              const transport = spec.url
                ? ('URL: ' + spec.url)
                : ('CMD: ' + [spec.command || '', ...(Array.isArray(spec.args) ? spec.args : [])].filter(Boolean).join(' '));
              servers.set(key, {
                kind: 'mcp',
                name: sName,
                serverKey: key,
                plugin: pluginLabel || 'global',
                transport,
                envKeys: spec.env && typeof spec.env === 'object' ? Object.keys(spec.env) : [],
                configPath: cfgPath
              });
            }
          } catch (e) {}
        };

        addCfgFile(pathSk.join(geminiRoot, 'config', 'mcp_config.json'), 'global');
        const plugDir = pathSk.join(geminiRoot, 'config', 'plugins');
        try {
          if (fsSk.existsSync(plugDir)) {
            for (const pEnt of fsSk.readdirSync(plugDir, { withFileTypes: true })) {
              if (!pEnt.isDirectory()) continue;
              addCfgFile(pathSk.join(plugDir, pEnt.name, 'mcp_config.json'), pEnt.name);
            }
          }
        } catch (e) {}

        try {
          if (fsSk.existsSync(mcpSchemaDir)) {
            for (const mEnt of fsSk.readdirSync(mcpSchemaDir, { withFileTypes: true })) {
              if (!mEnt.isDirectory()) continue;
              const mDir = pathSk.join(mcpSchemaDir, mEnt.name);
              const files = fsSk.readdirSync(mDir).filter(f => f.endsWith('.json') || f === 'instructions.md');
              const toolCount = files.filter(f => f.endsWith('.json')).length;
              const prev = servers.get(mEnt.name) || {
                kind: 'mcp',
                name: mEnt.name,
                serverKey: mEnt.name,
                plugin: mEnt.name.includes('_') ? mEnt.name.split('_')[0] : 'mcp',
                transport: '',
                envKeys: []
              };
              prev.toolCount = toolCount;
              prev.schemaDir = mDir;
              const instPath = pathSk.join(mDir, 'instructions.md');
              if (fsSk.existsSync(instPath)) prev.path = instPath;
              prev.description = (prev.transport ? prev.transport + ' • ' : '') + toolCount + ' أدوات متاحة';
              servers.set(mEnt.name, prev);
            }
          }
        } catch (e) {}

        for (const v of servers.values()) {
          if (!v.description) v.description = v.transport || 'خادم MCP';
        }
        return Array.from(servers.values());
      };

      const scanCustomizationsCatalog = () => {
        const out = scanSkillsCatalog().map(s => Object.assign({ kind: 'skill' }, s));
        const seenPaths = new Set(out.map(x => x.path));

        const addDocItem = (filePath, kind, pluginLabel) => {
          try {
            if (seenPaths.has(filePath) || !fsSk.existsSync(filePath)) return;
            const st = fsSk.statSync(filePath);
            if (!st.isFile() || st.size > 524288) return;
            seenPaths.add(filePath);
            const raw = fsSk.readFileSync(filePath, 'utf8');
            const meta = parseFrontmatter(raw);
            const baseName = pathSk.basename(filePath).replace(/\\.(?:md|mdc)$/i, '');
            const name = meta.name || baseName;
            out.push({
              kind,
              name,
              plugin: pluginLabel || 'global',
              description: meta.description || '',
              descriptionAr: (meta.description && MENU_DICT[meta.description]) ? MENU_DICT[meta.description] : '',
              trigger: meta.trigger || '',
              globs: meta.globs || '',
              path: filePath
            });
          } catch (e) {}
        };

        const walkTypedDir = (dir, kind, pluginLabel) => {
          if (!fsSk.existsSync(dir)) return;
          try {
            for (const ent of fsSk.readdirSync(dir, { withFileTypes: true })) {
              if (ent.name === 'node_modules' || ent.name === '.git') continue;
              const p = pathSk.join(dir, ent.name);
              if (ent.isDirectory()) walkTypedDir(p, kind, pluginLabel);
              else if (/\\.(?:md|mdc)$/i.test(ent.name)) addDocItem(p, kind, pluginLabel);
            }
          } catch (e) {}
        };

        ['GEMINI.md', 'AGENTS.md'].forEach(f => {
          addDocItem(pathSk.join(geminiRoot, f), 'rule', 'global');
          addDocItem(pathSk.join(geminiRoot, 'config', f), 'rule', 'global');
        });
        walkTypedDir(pathSk.join(geminiRoot, 'config', 'rules'), 'rule', 'global');
        walkTypedDir(pathSk.join(geminiRoot, 'config', 'agents'), 'agent', 'global');
        walkTypedDir(pathSk.join(geminiRoot, 'config', 'workflows'), 'workflow', 'global');
        walkTypedDir(pathSk.join(geminiRoot, 'antigravity', 'builtin', 'workflows'), 'workflow', 'builtin');

        const scanPluginSubfolders = (baseDir, isBuiltin) => {
          if (!fsSk.existsSync(baseDir)) return;
          try {
            for (const pEnt of fsSk.readdirSync(baseDir, { withFileTypes: true })) {
              if (!pEnt.isDirectory()) continue;
              const plugName = isBuiltin ? ('builtin/' + pEnt.name) : pEnt.name;
              const pPath = pathSk.join(baseDir, pEnt.name);
              walkTypedDir(pathSk.join(pPath, 'rules'), 'rule', plugName);
              walkTypedDir(pathSk.join(pPath, 'agents'), 'agent', plugName);
              walkTypedDir(pathSk.join(pPath, 'workflows'), 'workflow', plugName);
            }
          } catch (e) {}
        };
        scanPluginSubfolders(pathSk.join(geminiRoot, 'config', 'plugins'), false);
        scanPluginSubfolders(pathSk.join(geminiRoot, 'antigravity', 'builtin', 'plugins'), true);

        const mcpList = scanMcpServers();
        const all = out.concat(mcpList);
        return all.sort((a, b) => a.name.localeCompare(b.name));
      };

      electron_1.ipcMain.handle('adam:list-customizations', (ev) => {
        if (!isTrustedIpcSender(ev)) return [];
        return scanCustomizationsCatalog();
      });
      electron_1.ipcMain.handle('adam:read-mcp-server', (ev, serverKey) => {
        if (!isTrustedIpcSender(ev)) return null;
        try {
          const allMcp = scanMcpServers();
          const item = allMcp.find(m => m.serverKey === serverKey || m.name === serverKey);
          if (!item) return null;
          const tools = [];
          if (item.schemaDir && fsSk.existsSync(item.schemaDir)) {
            const baseReal = fsSk.realpathSync(geminiRoot);
            const dirReal = fsSk.realpathSync(item.schemaDir);
            const relDir = pathSk.relative(baseReal, dirReal);
            if (!relDir.startsWith('..') && !pathSk.isAbsolute(relDir)) {
              for (const f of fsSk.readdirSync(dirReal)) {
                if (!f.endsWith('.json')) continue;
                try {
                  const j = JSON.parse(fsSk.readFileSync(pathSk.join(dirReal, f), 'utf8'));
                  tools.push({
                    name: j.name || f.replace(/\\.json$/i, ''),
                    description: j.description || ''
                  });
                } catch (e) {}
              }
            }
          }
          let instructionsMd = '';
          if (item.path && fsSk.existsSync(item.path)) {
            instructionsMd = fsSk.readFileSync(item.path, 'utf8').slice(0, 65536);
          }
          return {
            name: item.name,
            plugin: item.plugin,
            transport: item.transport,
            envKeys: item.envKeys,
            tools,
            instructionsMd
          };
        } catch (e) {
          return null;
        }
      });

      // Encrypted Secrets & Optional Translation Providers (Ollama / Gemini / OpenAI-compatible)
      const secretsFile = pathSk.join(geminiRoot, '.antigravity_arabic_secrets.json');
      const sessionSecrets = new Map();

      const loadEncryptedSecrets = () => {
        try {
          if (!fsSk.existsSync(secretsFile)) return {};
          return JSON.parse(fsSk.readFileSync(secretsFile, 'utf8')) || {};
        } catch (e) { return {}; }
      };

      const readProviderKey = (provider) => {
        if (sessionSecrets.has(provider)) return sessionSecrets.get(provider);
        const store = loadEncryptedSecrets();
        const rec = store[provider];
        if (!rec || !rec.data) return '';
        try {
          if (rec.encrypted && electron_1.safeStorage && electron_1.safeStorage.isEncryptionAvailable()) {
            return electron_1.safeStorage.decryptString(Buffer.from(rec.data, 'base64'));
          }
        } catch (e) {}
        return '';
      };

      const keyHint = (k) => k ? (k.slice(0, 4) + '...' + k.slice(-4)) : '';

      electron_1.ipcMain.handle('adam:get-provider-status', (ev) => {
        if (!isTrustedIpcSender(ev)) return { encryptionAvailable: false, hasGeminiKey: false, geminiHint: '', hasOpenaiKey: false, openaiHint: '' };
        const gk = readProviderKey('gemini');
        const ok = readProviderKey('openai');
        const enc = !!(electron_1.safeStorage && electron_1.safeStorage.isEncryptionAvailable());
        return {
          encryptionAvailable: enc,
          hasGeminiKey: !!gk,
          geminiHint: keyHint(gk),
          hasOpenaiKey: !!ok,
          openaiHint: keyHint(ok)
        };
      });

      electron_1.ipcMain.handle('adam:set-provider-key', (ev, payload) => {
        if (!isTrustedIpcSender(ev)) return { ok: false };
        try {
          const provider = payload && payload.provider;
          if (provider !== 'gemini' && provider !== 'openai') return { ok: false };
          const apiKey = typeof payload.apiKey === 'string' ? payload.apiKey.trim() : '';
          const store = loadEncryptedSecrets();
          if (!apiKey) {
            sessionSecrets.delete(provider);
            delete store[provider];
            fsSk.writeFileSync(secretsFile, JSON.stringify(store, null, 2), { mode: 0o600 });
            return { ok: true, encrypted: true };
          }
          const canEncrypt = !!(electron_1.safeStorage && electron_1.safeStorage.isEncryptionAvailable());
          if (canEncrypt) {
            const encBuf = electron_1.safeStorage.encryptString(apiKey);
            store[provider] = { encrypted: true, data: encBuf.toString('base64') };
            fsSk.writeFileSync(secretsFile, JSON.stringify(store, null, 2), { mode: 0o600 });
            sessionSecrets.set(provider, apiKey);
            return { ok: true, encrypted: true };
          }
          // OS encryption unavailable: keep ephemeral in RAM for this session ONLY (never plaintext on disk)
          sessionSecrets.set(provider, apiKey);
          return { ok: true, encrypted: false };
        } catch (e) {
          return { ok: false };
        }
      });

      const doMainFetch = async (url, init, timeoutMs) => {
        const fetchFn = typeof fetch === 'function'
          ? fetch
          : (electron_1.net && electron_1.net.fetch ? electron_1.net.fetch.bind(electron_1.net) : null);
        if (!fetchFn) throw new Error('fetch unavailable');
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 18000) : null;
        try {
          return await fetchFn(url, Object.assign({}, init, ctrl ? { signal: ctrl.signal } : {}));
        } finally {
          if (timer) clearTimeout(timer);
        }
      };

      const parseTranslatedJsonArray = (rawText, expectedLen) => {
        let s = String(rawText || '').trim();
        s = s.replace(/^\\x60\\x60\\x60(?:json)?\\s*/i, '').replace(/\\s*\\x60\\x60\\x60$/, '').trim();
        try {
          const parsed = JSON.parse(s);
          if (Array.isArray(parsed) && parsed.length === expectedLen) return parsed.map(x => String(x || ''));
        } catch (e) {}
        const arrM = s.match(/\\[[\\s\\S]*\\]/);
        if (arrM) {
          try {
            const parsed2 = JSON.parse(arrM[0]);
            if (Array.isArray(parsed2) && parsed2.length === expectedLen) return parsed2.map(x => String(x || ''));
          } catch (e) {}
        }
        return null;
      };

      const assertSafeEndpointUrl = (rawUrl, allowPrivateHttp) => {
        const u = new URL(String(rawUrl || '').trim());
        if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('Disallowed URL scheme');
        if (u.username || u.password) throw new Error('Credentials in URL are not allowed');
        const host = u.hostname.replace(/^\\[|\\]$/g, '').toLowerCase();
        if (!host || host === '0.0.0.0' || host === 'metadata' || host === 'metadata.google.internal' || /^169\\.254\\./.test(host) || /^fe80:/i.test(host)) {
          throw new Error('Blocked metadata/unspecified host');
        }
        const isLoopback = host === 'localhost' || host === '127.0.0.1' || host === '::1';
        if (u.protocol === 'http:' && !allowPrivateHttp && !isLoopback) {
          throw new Error('HTTPS is required for remote endpoints');
        }
        return u;
      };

      const runExternalTranslate = async (payload) => {
        const provider = payload && payload.provider;
        const items = Array.isArray(payload && payload.items) ? payload.items : [];
        if (items.length === 0) return { ok: true, translations: [] };
        const srcLang = payload.sl === 'ar' ? 'Arabic' : (payload.sl === 'en' ? 'English' : 'source language');
        const dstLang = payload.tl === 'en' ? 'English' : 'Arabic';
        const sysPrompt = 'You are a precise software-engineering translator. Translate each string in the provided JSON array from ' + srcLang + ' to ' + dstLang + '. CRITICAL RULES: keep every placeholder token matching QX<number>XQ (for example QX0XQ), code syntax, commands, paths, URLs, and proper technical names completely unchanged. Output ONLY a valid JSON array of translated strings with the exact same item count (' + items.length + ').';
        const userPayload = JSON.stringify(items);

        if (provider === 'ollama') {
          const rawUrl = (payload.endpointUrl || 'http://127.0.0.1:11434').trim().replace(/\\/+$/, '');
          const u = assertSafeEndpointUrl(rawUrl, true);
          const model = payload.model || 'qwen2.5:7b';
          const isOpenAiCompat = /\\/v1$/i.test(u.pathname);
          const targetUrl = isOpenAiCompat ? (rawUrl + '/chat/completions') : (rawUrl + '/api/chat');
          const bodyObj = isOpenAiCompat
            ? { model, messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPayload }], temperature: 0.1 }
            : { model, stream: false, messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPayload }], options: { temperature: 0.1 } };
          const r = await doMainFetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyObj)
          }, 22000);
          if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
          const data = await r.json();
          const content = isOpenAiCompat
            ? (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content)
            : (data.message && data.message.content);
          const arr = parseTranslatedJsonArray(content, items.length);
          if (!arr) throw new Error('Unexpected response format');
          return { ok: true, translations: arr };
        }

        if (provider === 'gemini') {
          const apiKey = readProviderKey('gemini');
          if (!apiKey) throw new Error('Gemini API key not configured');
          const model = String(payload.model || 'gemini-2.5-flash').replace(/[^A-Za-z0-9._-]/g, '');
          const targetUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
          const r = await doMainFetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sysPrompt }] },
              contents: [{ role: 'user', parts: [{ text: userPayload }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
            })
          }, 20000);
          if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
          const data = await r.json();
          const content = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
            && data.candidates[0].content.parts.map(pt => pt.text || '').join('');
          const arr = parseTranslatedJsonArray(content, items.length);
          if (!arr) throw new Error('Unexpected Gemini response');
          return { ok: true, translations: arr };
        }

        if (provider === 'openai') {
          const rawUrl = (payload.endpointUrl || 'https://api.openai.com/v1').trim().replace(/\\/+$/, '');
          assertSafeEndpointUrl(rawUrl, false);
          const apiKey = readProviderKey('openai');
          const model = payload.model || 'gpt-4o-mini';
          const targetUrl = /\\/chat\\/completions$/i.test(rawUrl) ? rawUrl : (rawUrl + '/chat/completions');
          const headers = { 'Content-Type': 'application/json' };
          if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;
          const r = await doMainFetch(targetUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              model,
              messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPayload }],
              temperature: 0.1
            })
          }, 20000);
          if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
          const data = await r.json();
          const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          const arr = parseTranslatedJsonArray(content, items.length);
          if (!arr) throw new Error('Unexpected response');
          return { ok: true, translations: arr };
        }

        throw new Error('Unknown provider');
      };

      electron_1.ipcMain.handle('adam:translate-external', async (ev, payload) => {
        if (!isTrustedIpcSender(ev)) return { ok: false, error: 'Unauthorized origin' };
        try {
          return await runExternalTranslate(payload);
        } catch (e) {
          return { ok: false, error: String((e && e.message) || e) };
        }
      });

      electron_1.ipcMain.handle('adam:test-provider', async (ev, payload) => {
        if (!isTrustedIpcSender(ev)) return { ok: false, error: 'Unauthorized origin' };
        try {
          const res = await runExternalTranslate(Object.assign({}, payload, { sl: 'en', tl: 'ar', items: ['Hello world'] }));
          if (res && res.ok && res.translations && res.translations[0]) {
            return { ok: true, detail: res.translations[0].slice(0, 40) };
          }
          return { ok: false, error: (res && res.error) || 'Empty reply' };
        } catch (e) {
          return { ok: false, error: String((e && e.message) || e) };
        }
      });
    }
    if (typeof electron_1 !== 'undefined' && electron_1.app && !electron_1.app.__agySubframeHooked) {
      electron_1.app.__agySubframeHooked = true;
      const fsMod = require('fs');
      const pathMod = require('path');
      const MAIN_WORLD_URI_FIX = ${JSON.stringify(MAIN_WORLD_URI_FIX_CODE)};
      let cachedRuntime = null;
      const getRuntime = () => {
        if (cachedRuntime) return cachedRuntime;
        try {
          const p = pathMod.join(__dirname, 'preload.js');
          const txt = fsMod.readFileSync(p, 'utf8');
          let idx = txt.indexOf('// === antigravity arabic');
          if (idx < 0) idx = txt.indexOf('// === Antigravity Arabic');
          if (idx >= 0) cachedRuntime = txt.slice(idx);
        } catch (e) {}
        return cachedRuntime;
      };
      electron_1.app.on('web-contents-created', (_ev, wc) => {
        wc.on('dom-ready', () => {
          try {
            const url = typeof wc.getURL === 'function' ? wc.getURL() : '';
            if (/^(?:app:|file:)/i.test(url) || (/^https?:\\/\\/(?:127\\.0\\.0\\.1|localhost)(?::\\d+)?\\//i.test(url) && !/(?:\\/ui\\.html|sidecar|mcp-app|browser)/i.test(url) && /(?:jetski|swarm)/i.test(url))) {
              wc.executeJavaScript(MAIN_WORLD_URI_FIX).catch(() => {});
            }
          } catch (e) {}
        });
        wc.on('did-frame-finish-load', (_fe, isMainFrame, frameProcessId, frameRoutingId) => {
          try {
            if (isMainFrame) return;
            const frame = electron_1.webFrameMain && electron_1.webFrameMain.fromId(frameProcessId, frameRoutingId);
            if (!frame || !frame.url) return;
            if (/^https?:\\/\\/(?:127\\.0\\.0\\.1|localhost)(?::\\d+)?\\//i.test(frame.url) && !/(?:\\/ui\\.html|sidecar|mcp-app|browser)/i.test(frame.url) && /(?:swarm|jetski)/i.test(frame.url)) {
              frame.executeJavaScript(MAIN_WORLD_URI_FIX).catch(() => {});
              const script = getRuntime();
              if (script) frame.executeJavaScript(script).catch(() => {});
            }
          } catch (e) {}
        });
      });
    }
  } catch (e) {}
})();
// === End Antigravity Menu Arabizer ===`;
}

function isAsarPatched(asarPath) {
  try {
    if (!fs.existsSync(asarPath)) return false;
    const buf = fs.readFileSync(asarPath);
    return buf.includes('adam_ext_v2') || buf.includes('antigravity_arabic_v1');
  } catch (e) {
    return false;
  }
}

function isIdePatched(mainJs) {
  try {
    if (!fs.existsSync(mainJs)) return false;
    const txt = fs.readFileSync(mainJs, 'utf-8');
    return txt.includes('antigravity arabic') || txt.includes('antigravity_arabic');
  } catch (e) {
    return false;
  }
}

function findCachedAsarModule() {
  try {
    return require('@electron/asar');
  } catch (e) {}
  try {
    const cacheRoot = os.platform() === 'win32'
      ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'npm-cache', '_npx')
      : path.join(os.homedir(), '.npm', '_npx');
    if (fs.existsSync(cacheRoot)) {
      for (const ent of fs.readdirSync(cacheRoot, { withFileTypes: true })) {
        if (!ent.isDirectory()) continue;
        const modEntry = path.join(cacheRoot, ent.name, 'node_modules', '@electron', 'asar', 'lib', 'asar.js');
        if (fs.existsSync(modEntry)) return require(modEntry);
      }
    }
  } catch (e) {}
  return null;
}

function runSafeAsarCli(args) {
  for (const a of args) {
    if (typeof a !== 'string' || /[\r\n&|<>^%"]/.test(a)) {
      throw new Error('Unsafe path character rejected before invoking @electron/asar');
    }
  }
  if (os.platform() === 'win32') {
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npx', '--yes', '@electron/asar', ...args], {
      stdio: 'ignore',
      windowsHide: true
    });
  } else {
    execFileSync('npx', ['--yes', '@electron/asar', ...args], { stdio: 'ignore' });
  }
}

function getUnpackPattern(target) {
  try {
    const unpackedNm = path.join(target.resDir, 'app.asar.unpacked', 'node_modules');
    if (fs.existsSync(unpackedNm)) {
      const dirs = fs.readdirSync(unpackedNm, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => '**/node_modules/' + d.name);
      if (dirs.length === 1) return dirs[0];
      if (dirs.length > 1) return '{' + dirs.join(',') + '}';
    }
  } catch (e) {}
  return '**/node_modules/chrome-devtools-mcp';
}

async function installAsar(target) {
  console.log(`📦 Patching ${target.name} at: ${target.dir}`);
  const tempExtract = path.join(os.tmpdir(), 'antigravity_app_' + Date.now());
  const alreadyPatched = isAsarPatched(target.asarPath);

  if (!alreadyPatched) {
    const hadStale = fs.existsSync(target.origAsarPath);
    console.log(hadStale
      ? '   🔄 Refreshing backup after Antigravity update (app.asar → app.asar.orig)'
      : '   📋 Backing up app.asar → app.asar.orig');
    fs.copyFileSync(target.asarPath, target.origAsarPath);
  }

  const extractSrc = target.asarPath;
  const tempPacked = path.join(os.tmpdir(), 'antigravity_packed_' + Date.now() + '.asar');
  const asarApi = findCachedAsarModule();

  try {
    console.log('   📂 Extracting app.asar...');
    if (asarApi && typeof asarApi.extractAll === 'function') {
      asarApi.extractAll(extractSrc, tempExtract);
    } else {
      runSafeAsarCli(['extract', extractSrc, tempExtract]);
    }

  const preloadPath = path.join(tempExtract, 'dist', 'preload.js');
  if (fs.existsSync(preloadPath)) {
    let content = fs.readFileSync(preloadPath, 'utf-8');
    const markers = ['// === antigravity arabic', '// === Antigravity'];
    let cutIdx = -1;
    for (const mk of markers) {
      const idx = content.indexOf(mk);
      if (idx >= 0 && (cutIdx < 0 || idx < cutIdx)) cutIdx = idx;
    }
    if (cutIdx >= 0) {
      content = content.substring(0, cutIdx);
    }
    content += '\n' + RUNTIME_INJECTION_CODE;
    fs.writeFileSync(preloadPath, content, 'utf-8');
    console.log('   📝 Injected antigravity arabic (إضافة آدم) handler into dist/preload.js');
  }

  const mainPath = path.join(tempExtract, 'dist', 'main.js');
  if (fs.existsSync(mainPath)) {
    let mContent = fs.readFileSync(mainPath, 'utf-8');
    const mStart = '// === Antigravity Menu Arabizer ===';
    const mEnd = '// === End Antigravity Menu Arabizer ===';
    if (mContent.includes(mStart) && mContent.includes(mEnd)) {
      mContent = mContent.substring(0, mContent.indexOf(mStart)) + mContent.substring(mContent.indexOf(mEnd) + mEnd.length);
    }
    const anchor = 'const electron_1 = require("electron");';
    if (mContent.includes(anchor)) {
      mContent = mContent.replace(anchor, () => anchor + '\n' + buildMenuArabizerBlock());
      fs.writeFileSync(mainPath, mContent, 'utf-8');
      console.log('   📝 Injected native Menu & Context Menu localizer into dist/main.js');
    }
  }

    console.log('   📦 Repacking app.asar...');
    const unpackArg = getUnpackPattern(target);
    if (asarApi && typeof asarApi.createPackageWithOptions === 'function') {
      await asarApi.createPackageWithOptions(tempExtract, tempPacked, { unpackDir: unpackArg });
    } else {
      runSafeAsarCli(['pack', tempExtract, tempPacked, '--unpack-dir', unpackArg]);
    }

    fs.copyFileSync(tempPacked, target.asarPath);
    console.log('   ✅ Successfully patched app.asar!');

    if (os.platform() === 'darwin') {
      const appBundle = target.dir.replace(/\/Contents\/?$/, '');
      console.log(`   🍎 macOS note: If Gatekeeper warns on launch, run: codesign --force --deep --sign - "${appBundle}"`);
    }
  } finally {
    try {
      fs.rmSync(tempExtract, { recursive: true, force: true });
      fs.unlinkSync(tempPacked);
    } catch (e) {}
  }
}

function installIde(target) {
  console.log(`📝 Patching ${target.name} at: ${target.dir}`);
  if (!fs.existsSync(target.origJs)) {
    console.log('   📋 Backing up original main.js → main.orig.js');
    fs.copyFileSync(target.mainJs, target.origJs);
  }
  console.log('   📝 Writing antigravity arabic (إضافة آدم) bootstrap...');
  fs.writeFileSync(target.mainJs, buildBootstrapCode(), 'utf-8');
  console.log('   ✅ Successfully patched Antigravity IDE!');
}

function uninstallAsar(target) {
  if (fs.existsSync(target.origAsarPath)) {
    console.log(`🔄 Restoring ${target.name} app.asar from backup...`);
    fs.copyFileSync(target.origAsarPath, target.asarPath);
    fs.unlinkSync(target.origAsarPath);
    console.log('   ✅ Restored successfully!');
  } else {
    console.log(`⚠️  No backup found for ${target.name}`);
  }
}

function uninstallIde(target) {
  if (fs.existsSync(target.origJs)) {
    console.log(`🔄 Restoring ${target.name} main.js from backup...`);
    fs.copyFileSync(target.origJs, target.mainJs);
    fs.unlinkSync(target.origJs);
    console.log('   ✅ Restored successfully!');
  } else {
    console.log(`⚠️  No backup found for ${target.name}`);
  }
}

// ─── Cross-Platform Live Session Apply ───────────────────────────────

function getDevToolsPortPaths() {
  const platform = os.platform();
  const home = os.homedir();
  if (platform === 'win32') {
    return [
      path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Antigravity', 'DevToolsActivePort'),
      path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Antigravity IDE', 'DevToolsActivePort')
    ];
  }
  if (platform === 'darwin') {
    return [
      path.join(home, 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort'),
      path.join(home, 'Library', 'Application Support', 'Antigravity IDE', 'DevToolsActivePort')
    ];
  }
  const xdg = process.env.XDG_CONFIG_HOME || path.join(home, '.config');
  return [
    path.join(xdg, 'Antigravity', 'DevToolsActivePort'),
    path.join(xdg, 'Antigravity IDE', 'DevToolsActivePort')
  ];
}

async function applyLive() {
  let appliedAny = false;
  for (const devtoolsPortPath of getDevToolsPortPaths()) {
    try {
      if (!fs.existsSync(devtoolsPortPath)) continue;
      const lines = fs.readFileSync(devtoolsPortPath, 'utf-8').trim().split('\n');
      const port = lines[0].trim();
      if (!port) continue;

      const listRes = await fetch(`http://127.0.0.1:${port}/json`);
      const targets = await listRes.json();
      const pageTargets = targets.filter(t => t.type === 'page' && t.webSocketDebuggerUrl);

      for (const page of pageTargets) {
        await new Promise(resolve => {
          const ws = new WebSocket(page.webSocketDebuggerUrl);
          ws.onopen = () => {
            ws.send(JSON.stringify({
              id: 1,
              method: 'Runtime.evaluate',
              params: { expression: MAIN_WORLD_URI_FIX_CODE + '\n' + RUNTIME_INJECTION_CODE, returnByValue: true }
            }));
          };
          ws.onmessage = (msg) => {
            try {
              const data = JSON.parse(msg.data);
              if (data.result && data.result.exceptionDetails) {
                console.error('Live eval exception:', data.result.exceptionDetails.text);
              } else {
                appliedAny = true;
              }
            } catch (e) {
              appliedAny = true;
            }
            ws.close();
            resolve();
          };
          ws.onerror = () => resolve();
          setTimeout(resolve, 1200);
        });
      }
    } catch (e) {}
  }
  return appliedAny;
}

function findTargetExecutable(target) {
  const platform = os.platform();
  if (platform === 'win32') {
    const candidates = [
      path.join(target.dir, 'Antigravity.exe'),
      path.join(target.dir, 'Antigravity IDE.exe')
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  } else if (platform === 'darwin') {
    const bundle = target.dir.replace(/\/Contents\/?$/, '');
    if (fs.existsSync(bundle)) return bundle;
  } else {
    const candidates = [
      path.join(target.dir, 'antigravity'),
      path.join(target.dir, 'antigravity-ide')
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  }
  return null;
}

async function ensureTargetsSynced(targets) {
  let repaired = 0;
  for (const t of targets) {
    if (t.type === 'asar') {
      if (!isAsarPatched(t.asarPath)) {
        await installAsar(t);
        repaired++;
      }
    } else if (!isIdePatched(t.mainJs)) {
      installIde(t);
      repaired++;
    }
  }
  return repaired;
}

async function launchAntigravity(targets, extraArgs) {
  await ensureTargetsSynced(targets);
  const desktopTarget = targets.find(t => t.type === 'asar') || targets[0];
  const exePath = desktopTarget ? findTargetExecutable(desktopTarget) : null;
  if (!exePath) {
    console.error('❌ Could not locate Antigravity executable.');
    process.exit(1);
  }
  if (os.platform() === 'darwin') {
    spawn('open', ['-a', exePath, ...(extraArgs || [])], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn(exePath, extraArgs || [], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
  }
  console.log(`🚀 Launched ${desktopTarget.name} with antigravity arabic (إضافة آدم) active.`);
}

function writeVbsLauncher(vbsPath, cliFlag) {
  const nodeExe = process.execPath.replace(/"/g, '""');
  const scriptFile = path.resolve(__filename).replace(/"/g, '""');
  const content = 'CreateObject("WScript.Shell").Run Chr(34) & "' + nodeExe + '" & Chr(34) & " " & Chr(34) & "' + scriptFile + '" & Chr(34) & " ' + cliFlag + '", 0, False\r\n';
  fs.mkdirSync(path.dirname(vbsPath), { recursive: true });
  fs.writeFileSync(vbsPath, content, 'utf-8');
}

function createDesktopShortcut(targets) {
  if (os.platform() !== 'win32') {
    console.log(`ℹ️  Run this command to launch Antigravity with automatic post-update repair:\n   node "${path.resolve(__filename)}" --launch`);
    return;
  }
  const geminiDir = path.join(os.homedir(), '.gemini');
  const vbsPath = path.join(geminiDir, '.adam-launch.vbs');
  writeVbsLauncher(vbsPath, '--launch');

  const desktopTarget = targets.find(t => t.type === 'asar') || targets[0];
  const exePath = desktopTarget ? findTargetExecutable(desktopTarget) : '';
  const desktopLnk = path.join(os.homedir(), 'Desktop', 'Antigravity (العربية).lnk');
  const startMenuLnk = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Antigravity (العربية).lnk');

  const psScript = [
    '$ws = New-Object -ComObject WScript.Shell;',
    '$targets = @($env:ADAM_DESKTOP_LNK, $env:ADAM_START_LNK);',
    'foreach ($p in $targets) {',
    '  if (-not $p) { continue };',
    '  $dir = Split-Path -Parent $p;',
    '  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null };',
    '  $sc = $ws.CreateShortcut($p);',
    '  $sc.TargetPath = $env:ADAM_WSCRIPT;',
    '  $sc.Arguments = "//B //Nologo `"$env:ADAM_VBS`"";',
    '  $sc.WorkingDirectory = $env:ADAM_WORKDIR;',
    '  if ($env:ADAM_ICON) { $sc.IconLocation = "$env:ADAM_ICON,0" };',
    '  $sc.Description = "antigravity arabic — إضافة آدم (Auto-Repair Launcher)";',
    '  $sc.Save();',
    '}'
  ].join(' ');

  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    env: Object.assign({}, process.env, {
      ADAM_DESKTOP_LNK: desktopLnk,
      ADAM_START_LNK: startMenuLnk,
      ADAM_WSCRIPT: path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'wscript.exe'),
      ADAM_VBS: vbsPath,
      ADAM_WORKDIR: __dirname,
      ADAM_ICON: exePath || ''
    }),
    stdio: 'ignore',
    windowsHide: true
  });
  console.log(`✅ Created silent auto-repair shortcut on Desktop: ${desktopLnk}`);
  console.log(`✅ Created Start Menu shortcut: ${startMenuLnk}`);
}

function configureAutoSync(enable) {
  if (os.platform() !== 'win32') {
    console.log('ℹ️  On macOS/Linux, launch via `node install.js --launch` in your desktop entry or shell alias.');
    return;
  }
  const taskName = 'AntigravityArabicSync';
  const vbsPath = path.join(os.homedir(), '.gemini', '.adam-sync.vbs');
  if (!enable) {
    try {
      execFileSync('schtasks.exe', ['/Delete', '/TN', taskName, '/F'], { stdio: 'ignore', windowsHide: true });
      console.log(`✅ Removed Windows logon auto-sync task: ${taskName}`);
    } catch (e) {
      console.log(`ℹ️  No auto-sync task found (${taskName}).`);
    }
    try { if (fs.existsSync(vbsPath)) fs.unlinkSync(vbsPath); } catch (e) {}
    return;
  }
  writeVbsLauncher(vbsPath, '--sync');
  const wscriptExe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'wscript.exe');
  execFileSync('schtasks.exe', [
    '/Create', '/TN', taskName, '/SC', 'ONLOGON', '/RL', 'LIMITED', '/F',
    '/TR', `"${wscriptExe}" //B //Nologo "${vbsPath}"`
  ], { stdio: 'ignore', windowsHide: true });
  console.log(`✅ Registered silent Windows logon auto-sync task (${taskName}).`);
  console.log('   Whenever Antigravity auto-updates, logging in or using the desktop shortcut re-applies Arabic automatically.');
}

// ─── Status ──────────────────────────────────────────────────────────

function checkStatus(targets) {
  console.log('\n📊 antigravity arabic Status (إضافة آدم):');
  console.log('═════════════════════════════════════════════════════════════');
  for (const t of targets) {
    if (t.type === 'asar') {
      const hasBackup = fs.existsSync(t.origAsarPath);
      const patched = isAsarPatched(t.asarPath);
      console.log(`• ${t.name}:`);
      console.log(`   Path:          ${t.dir}`);
      console.log(`   Backup exists: ${hasBackup ? '✅ Yes' : '❌ No'}`);
      if (patched) {
        console.log('   Status:        ✅ Patched (app.asar)');
      } else if (hasBackup) {
        console.log('   Status:        ⚠️  Overwritten by Antigravity update (run `node install.js` or `--sync` to re-apply)');
      } else {
        console.log('   Status:        ❌ Not patched');
      }
    } else {
      const hasBackup = fs.existsSync(t.origJs);
      const patched = isIdePatched(t.mainJs);
      console.log(`• ${t.name}:`);
      console.log(`   Path:          ${t.dir}`);
      console.log(`   Backup exists: ${hasBackup ? '✅ Yes' : '❌ No'}`);
      console.log(`   Status:        ${patched ? '✅ Patched (main.js)' : '❌ Not patched'}`);
    }
    console.log('');
  }
}

// ─── Main ────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || '--install';

  console.log('\n🌟 antigravity arabic — إضافة آدم (Adam Extension)');
  console.log('   مؤسسة آدم التقنية (Adam Technology Organization)');
  console.log('══════════════════════════════════════════════════════════════════════════════\n');

  if (command === '--help' || command === '-h') {
    console.log(`Usage:
  node install.js                  Install/update antigravity arabic (إضافة آدم) & apply live
  node install.js --live           Apply live to open Antigravity window only
  node install.js --sync           Re-apply only if an Antigravity update overwrote the patch
  node install.js --launch         Ensure patch is active after updates & launch Antigravity
  node install.js --shortcut       Create Desktop & Start Menu launcher shortcut ("Antigravity (العربية)")
  node install.js --auto-sync      Enable silent Windows logon auto-repair after Antigravity updates
  node install.js --remove-auto-sync  Remove Windows logon auto-repair task
  node install.js --undo           Uninstall antigravity arabic and restore originals
  node install.js --status         Check patch and backup status
  node install.js --help           Show this help message
`);
    return;
  }

  if (command === '--live') {
    console.log('⚡ Applying live antigravity arabic update to running Antigravity window...');
    const ok = await applyLive();
    if (ok) console.log('✅ Live update applied directly to running Antigravity window!');
    else console.log('❌ Could not connect to running window (ensure Antigravity is running).');
    return;
  }

  const targets = findInstallations();
  if (targets.length === 0) {
    console.error('❌ Could not find any Antigravity installation.');
    console.error('   Please set ANTIGRAVITY_PATH=/path/to/installation and re-run.');
    process.exit(1);
  }

  console.log(`🔍 Detected ${targets.length} unique Antigravity installation(s):\n`);

  if (command === '--status' || command === '--check') {
    checkStatus(targets);
    return;
  }

  if (command === '--shortcut') {
    createDesktopShortcut(targets);
    return;
  }

  if (command === '--auto-sync') {
    configureAutoSync(true);
    return;
  }

  if (command === '--remove-auto-sync') {
    configureAutoSync(false);
    return;
  }

  if (command === '--launch') {
    await launchAntigravity(targets, args.slice(1));
    return;
  }

  if (command === '--sync') {
    const repaired = await ensureTargetsSynced(targets);
    if (repaired > 0) {
      await applyLive();
      console.log(`✅ Re-applied antigravity arabic (إضافة آدم) to ${repaired} updated target(s).`);
    } else {
      console.log('✅ All Antigravity targets are already up to date.');
    }
    return;
  }

  if (command === '--undo' || command === '--uninstall' || command === '--remove') {
    for (const t of targets) {
      if (t.type === 'asar') uninstallAsar(t);
      else uninstallIde(t);
    }
    console.log('\n✅ Uninstalled successfully.');
    return;
  }

  for (const t of targets) {
    if (t.type === 'asar') await installAsar(t);
    else installIde(t);
  }

  console.log('\n⚡ Attempting live update on running Antigravity instance...');
  const liveApplied = await applyLive();
  if (liveApplied) {
    console.log('✅ Live update applied directly to running Antigravity window!');
  } else {
    console.log('ℹ️  Could not connect to live window (restart Antigravity to apply).');
  }

  console.log('\n╔══════════════════════════════════════════════════════════════════╗');
  console.log('║  🎉 Setup completed! — مؤسسة آدم التقنية                         ║');
  console.log('╚══════════════════════════════════════════════════════════════════╝\n');
}

main().catch(err => {
  console.error('Error during execution:', err);
  process.exit(1);
});
