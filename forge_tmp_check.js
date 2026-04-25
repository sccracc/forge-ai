\n${js}\n<\/script>\n</body>`);
  return html;
}

async function downloadSingleHtml() {
  if (!state.currentOutput.html) {
    showToast('Generate a site first');
    return;
  }
  const html = buildSingleHtmlDocument(state.currentOutput);
  const blob = new Blob([html], { type: 'text/html' });
  saveAs(blob, (state.siteName || 'forge-site') + '.html');
  showToast('HTML downloaded', 2500, 'success');
}

async function copySingleHtmlToClipboard() {
  if (!state.currentOutput.html) {
    showToast('Generate a site first');
    return;
  }
  await navigator.clipboard.writeText(buildSingleHtmlDocument(state.currentOutput));
  showToast('Export copied', 2500, 'success');
}

async function enhancePrompt() {
  const input = els.promptInput.value.trim();
  if (!input) {
    showToast('Write a prompt first');
    return;
  }
  const apiKey = getApiKey();
  if (!apiKey) {
    showToast('Missing API key', 3000, 'error');
    openModal('settings-modal');
    return;
  }
  const originalText = els.enhanceBtn.textContent;
  els.enhanceBtn.disabled = true;
  els.enhanceBtn.textContent = 'Enhancing...';
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        stream: false,
        messages: [
          { role: 'system', content: 'You are a prompt engineer for an AI website builder. The user has written a brief website description. Expand it into a detailed, specific prompt that will produce a beautiful website. Add specifics about: color scheme, typography style, key sections, interactions, content tone, and target audience. Keep it under 200 words. Return ONLY the enhanced prompt text — no explanation, no quotes, no preamble.' },
          { role: 'user', content: input }
        ]
      })
    });
    if (!response.ok) throw new Error('Enhancement failed');
    const payload = await response.json();
    const enhanced = payload && payload.choices && payload.choices[0] && payload.choices[0].message && payload.choices[0].message.content;
    if (!enhanced) throw new Error('Enhancement failed');
    els.promptInput.value = String(enhanced).trim();
    autoResizePrompt();
    updatePromptMeta();
    showToast('Prompt enhanced ✨', 2500, 'success');
  } catch (error) {
    showToast('Enhancement failed', 3000, 'error');
  } finally {
    els.enhanceBtn.disabled = false;
    els.enhanceBtn.textContent = originalText;
  }
}

function setCodeTab(tab) {
  state.activeCodeTab = tab;
  document.querySelectorAll('#code-tabs .mode-tab').forEach((button) => {
    button.classList.toggle('active', button.dataset.codeTab === tab);
  });
  document.querySelectorAll('.code-block').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.codePanel === tab);
  });
}

function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('closing');
  modal.classList.add('open');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.classList.add('closing');
  setTimeout(() => modal.classList.remove('closing'), 240);
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach((overlay) => closeModal(overlay.id));
}

function showToast(message, duration = 2500, type) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  if (type === 'success') toast.style.borderLeft = '3px solid #10b981';
  if (type === 'error') toast.style.borderLeft = '3px solid #ef4444';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 200);
  }, duration);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getWelcomePreviewHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FORGE Preview</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;overflow:hidden;background:#08090f;color:#fff;font-family:'Inter',system-ui,sans-serif}
    .stage{position:relative;min-height:100vh;display:grid;place-items:center;padding:32px;isolation:isolate}
    .orb{position:absolute;border-radius:999px;filter:blur(18px);opacity:.8;animation:drift 18s ease-in-out infinite alternate}
    .orb.indigo{width:420px;height:420px;background:radial-gradient(circle,#6366f1 0%,rgba(99,102,241,.22) 42%,transparent 72%);top:-120px;left:-90px}
    .orb.violet{width:480px;height:480px;background:radial-gradient(circle,#8b5cf6 0%,rgba(139,92,246,.24) 45%,transparent 74%);right:-120px;bottom:-150px;animation-duration:22s}
    .card{position:relative;z-index:2;width:min(100%,760px);padding:42px 38px;border-radius:28px;background:rgba(255,255,255,.04);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.45);text-align:center}
    .wordmark{margin:0;font-size:clamp(40px,8vw,72px);font-weight:900;letter-spacing:-2px;color:#fff}
    .tagline{margin:14px 0 18px;color:rgba(255,255,255,.6);font-size:18px}
    .cursor{width:2px;height:28px;margin:0 auto 22px;background:#6366f1;border-radius:999px;animation:blink 1s infinite}
    .pills{display:flex;justify-content:center;flex-wrap:wrap;gap:10px}
    .pill{padding:8px 18px;border:1px solid rgba(99,102,241,.35);background:rgba(99,102,241,.1);border-radius:999px;color:#a5b4fc;font-size:13px}
    .particle{position:absolute;border-radius:999px;background:rgba(255,255,255,.7);animation:float 11s ease-in-out infinite}
    .p1{top:12%;left:16%;width:4px;height:4px;animation-duration:10s}.p2{top:18%;left:72%;width:5px;height:5px;animation-duration:13s}.p3{top:24%;left:84%;width:3px;height:3px;animation-duration:9s}
    .p4{top:34%;left:10%;width:4px;height:4px;animation-duration:12s}.p5{top:42%;left:78%;width:5px;height:5px;animation-duration:14s}.p6{top:52%;left:18%;width:3px;height:3px;animation-duration:11s}
    .p7{top:58%;left:88%;width:4px;height:4px;animation-duration:15s}.p8{top:68%;left:12%;width:5px;height:5px;animation-duration:10s}.p9{top:74%;left:66%;width:3px;height:3px;animation-duration:12s}
    .p10{top:80%;left:28%;width:4px;height:4px;animation-duration:13s}.p11{top:86%;left:82%;width:5px;height:5px;animation-duration:16s}.p12{top:30%;left:48%;width:3px;height:3px;animation-duration:9.5s}
    @keyframes drift{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(40px,50px,0) scale(1.08)}}
    @keyframes blink{0%,49%,100%{opacity:1}50%,99%{opacity:0}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
  </style>
</head>
<body>
  <div class="stage">
    <div class="orb indigo"></div>
    <div class="orb violet"></div>
    <div class="particle p1"></div><div class="particle p2"></div><div class="particle p3"></div><div class="particle p4"></div>
    <div class="particle p5"></div><div class="particle p6"></div><div class="particle p7"></div><div class="particle p8"></div>
    <div class="particle p9"></div><div class="particle p10"></div><div class="particle p11"></div><div class="particle p12"></div>
    <div class="card">
      <h1 class="wordmark">&#9889; FORGE</h1>
      <p class="tagline">Describe any website. Watch it appear.</p>
      <div class="cursor" aria-hidden="true"></div>
      <div class="pills">
        <div class="pill">&#9889; Streams live</div>
        <div class="pill"> 5 themes</div>
        <div class="pill"> ZIP export</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function getErrorPreviewHtml(message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FORGE Error</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:32px;background:#08090f;color:#f0f2ff;font-family:Inter,system-ui,sans-serif}
    .card{max-width:560px;padding:28px 26px;border-radius:24px;background:rgba(15,18,28,.92);border:1px solid rgba(239,68,68,.3);box-shadow:0 24px 80px rgba(0,0,0,.45);text-align:center}
    .icon{font-size:28px;line-height:1;margin-bottom:14px}
    h1{margin:0 0 12px;color:#f87171;font-size:28px}
    p{margin:0;color:rgba(255,255,255,.7);font-size:15px;line-height:1.7}
    .tip{margin-top:14px;color:rgba(255,255,255,.4);font-size:12px}
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">&#9888;&#65039;</div>
    <h1>Generation Failed</h1>
    <p>${escapeHtml(message || 'DeepSeek did not return valid website JSON.')}</p>
    <div class="tip">Tip: Try simplifying your prompt or being more specific about the layout.</div>
  </div>
</body>
</html>`;
}

function buildPreviewDocument(output) {
  const html = String(output && output.html || '');
  const css = String(output && output.css || '');
  const js = String(output && output.js || '');
  if (!html.trim()) return getWelcomePreviewHtml();

  let composed = html;
  const styleTag = css ? `<style data-forge-preview="css">\n${css}\n</style>` : '';
  const scriptTag = js ? `<script data-forge-preview="js">\n${js}\n<\/script>` : '';

  if (styleTag) {
    if (/<link\b[^>]*href=["']style\.css["'][^>]*>/i.test(composed)) {
      composed = composed.replace(/<link\b[^>]*href=["']style\.css["'][^>]*>\s*/i, styleTag + '\n');
    } else if (/<\/head>/i.test(composed) && !/<style\b/i.test(composed)) {
      composed = composed.replace(/<\/head>/i, styleTag + '\n</head>');
    }
  }

  if (scriptTag) {
    if (/<script\b[^>]*src=["']script\.js["'][^>]*>\s*<\/script>/i.test(composed)) {
      composed = composed.replace(/<script\b[^>]*src=["']script\.js["'][^>]*>\s*<\/script>\s*/i, scriptTag + '\n');
    } else if (/<\/body>/i.test(composed) && !/<script\b(?![^>]*src=)/i.test(composed)) {
      composed = composed.replace(/<\/body>/i, scriptTag + '\n</body>');
    }
  }

  if (styleTag && !/<style\b/i.test(composed) && /<\/head>/i.test(composed)) {
    composed = composed.replace(/<\/head>/i, styleTag + '\n</head>');
  }
  if (scriptTag && !/<script\b(?![^>]*src=)/i.test(composed) && /<\/body>/i.test(composed)) {
    composed = composed.replace(/<\/body>/i, scriptTag + '\n</body>');
  }

  return composed;
}

function renderPreview(htmlOrOutput) {
  if (htmlOrOutput && typeof htmlOrOutput === 'object') {
    els.previewFrame.srcdoc = buildPreviewDocument(htmlOrOutput);
    return;
  }
  els.previewFrame.srcdoc = htmlOrOutput || getWelcomePreviewHtml();
}

function renderCode() {
  const html = state.currentOutput.html || '';
  const css = state.currentOutput.css || '';
  const js = state.currentOutput.js || '';
  els.codeHtml.textContent = html;
  els.codeCss.textContent = css;
  els.codeJs.textContent = js;
  renderLineNumbers(els.lineNumbersHtml, html);
  renderLineNumbers(els.lineNumbersCss, css);
  renderLineNumbers(els.lineNumbersJs, js);
  els.tabCountHtml.textContent = formatCount(html);
  els.tabCountCss.textContent = formatCount(css);
  els.tabCountJs.textContent = formatCount(js);
  ['html','css','js'].forEach(tab => {
    const badge = document.getElementById('tab-count-' + tab);
    badge.classList.remove('updated');
    void badge.offsetWidth;
    badge.classList.add('updated');
    setTimeout(() => badge.classList.remove('updated'), 400);
  });
  document.querySelectorAll('pre code').forEach((block) => {
    if (window.hljs) window.hljs.highlightElement(block);
  });
}

function renderHistory() {
  const chipSuggestions = document.getElementById('chip-suggestions');
  if (!state.history.length) {
    if (chipSuggestions) chipSuggestions.classList.remove('hidden');
    els.historyLog.innerHTML = '<div class="history-empty">Start a chat to generate a site, then keep asking for changes in the same conversation.</div>';
    updateHistoryNavButtons();
    return;
  }

  if (chipSuggestions) chipSuggestions.classList.add('hidden');

  els.historyLog.innerHTML = state.history.slice().reverse().map((item) => `
    <div class="chat-thread" data-history-thread="${item.id}">
      <div class="chat-row user">
        <div class="chat-bubble-wrap">
          <div class="chat-bubble">${escapeHtml(item.prompt)}</div>
          <div class="bubble-time">${formatRelativeTime(item.timestamp)}</div>
        </div>
      </div>
      <div class="chat-row ai">
        <div class="chat-bubble-wrap">
          <div class="chat-ai-entry">
            <div class="chat-ai-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7Z"></path>
                <path d="M19 15v4"></path>
                <path d="M21 17h-4"></path>
              </svg>
            </div>
            <button class="chat-bubble chat-ai-bubble reloadable ${item.id === state.currentGenerationId ? 'active' : ''}" type="button" data-history-id="${item.id}">${escapeHtml(item.summary || 'Built a website preview')}</button>
          </div>
          <div class="bubble-time">${formatRelativeTime(item.timestamp)}${item.diff === null || typeof item.diff === 'undefined' ? '' : ` <span class="diff-badge" style="color:${item.diff > 0 ? '#10b981' : item.diff < 0 ? '#ef4444' : 'var(--text-muted)'}">${item.diff > 0 ? '+' + item.diff + ' lines' : item.diff < 0 ? item.diff + ' lines' : '~ same'}</span>`}</div>
        </div>
      </div>
    </div>
  `).join('');

  els.historyLog.querySelectorAll('.chat-ai-bubble.reloadable').forEach((button) => {
    button.addEventListener('click', () => {
      const item = state.history.find((entry) => entry.id === button.dataset.historyId);
      if (!item) return;
      const index = state.history.findIndex((entry) => entry.id === button.dataset.historyId);
      loadGenerationAtIndex(index);
      setProjectStatus('Loaded ' + (item.type === 'followup' ? 'update' : 'generation'));
      if (window.innerWidth <= 900) setMobilePanel('preview');
    });
  });

  requestAnimationFrame(() => {
    els.historyLog.scrollTop = els.historyLog.scrollHeight;
  });
}

function updateOutput(output) {
  state.currentOutput = {
    html: output.html || '',
    css: output.css || '',
    js: output.js || '',
    siteName: output.siteName || state.siteName || ''
  };
  renderCode();
  renderPreview(state.currentOutput.html ? state.currentOutput : getWelcomePreviewHtml());
  saveState();
}

function setLoading(open) {
  els.generateBtn.classList.toggle('streaming', open);
  els.generateBtn.disabled = open;
  els.generateBtn.textContent = open ? 'Generating...' : 'Generate';
  els.generateProgress.classList.toggle('visible', open);
  if (!open) {
    clearInterval(loadingInterval);
    loadingInterval = null;
    els.generateStatus.textContent = LOADING_STEPS[0];
    els.generateBtn.textContent = state.conversation.length ? 'Send' : 'Send';
    return;
  }

  let stepIndex = 0;
  const loadingSteps = [LOADING_STEPS[0], state.quality === 'deep' ? 'Reasoning...' : LOADING_STEPS[1], LOADING_STEPS[2], LOADING_STEPS[3]];
  els.generateStatus.textContent = loadingSteps[0];
  clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    stepIndex = Math.min(stepIndex + 1, loadingSteps.length - 2);
    els.generateStatus.textContent = loadingSteps[stepIndex];
  }, 1700);
}

function finishLoading() {
  els.generateStatus.textContent = LOADING_STEPS[LOADING_STEPS.length - 1];
  delete document.body.dataset.streaming;
  setTimeout(() => setLoading(false), 450);
}

function decodeJsonStringContent(content) {
  try {
    return JSON.parse('"' + content + '"');
  } catch {
    return null;
  }
}

function tryExtractHtmlFromPartial(jsonText) {
  const match = jsonText.match(/"html"\s*:\s*"((?:\\.|[^"\\])*)"/s);
  if (!match) return null;
  return decodeJsonStringContent(match[1]);
}

function stripMarkdownFences(text) {
  return String(text || '')
    .trim()
    .replace(/^```[\w\-]*\n?/gm, '')
    .replace(/\n?```$/gm, '')
    .trim();
}

function normalizeForgePayload(text) {
  const direct = stripMarkdownFences(text);
  const match = direct.match(/\{[\s\S]*\}/);
  if (match) return match[0];
  if (direct.startsWith('{') && direct.endsWith('}')) return direct;
  return direct;
}

function tryParseForgeJson(text) {
  const normalized = normalizeForgePayload(text);
  try {
    const parsed = JSON.parse(normalized);
    if (parsed && typeof parsed === 'object' && 'html' in parsed) {
      return {
        html: String(parsed.html || ''),
        css: String(parsed.css || ''),
        js: String(parsed.js || '')
      };
    }
  } catch (error) {
    const htmlMatch = normalized.match(/"html"\s*:\s*"((?:[^"\\]|\\[\s\S])*)"/);
    if (!htmlMatch) return null;
    const cssMatch = normalized.match(/"css"\s*:\s*"((?:[^"\\]|\\[\s\S])*)"/);
    const jsMatch = normalized.match(/"js"\s*:\s*"((?:[^"\\]|\\[\s\S])*)"/);
    const html = decodeJsonStringContent(htmlMatch[1]);
    const css = cssMatch ? decodeJsonStringContent(cssMatch[1]) : '';
    const js = jsMatch ? decodeJsonStringContent(jsMatch[1]) : '';
    if (html === null || css === null || js === null) return null;
    return { html, css, js };
  }
  return null;
}

function buildMessages(userInput, mode) {
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  if (mode === 'followup') {
    messages.push(...state.conversation);
    messages.push({ role: 'user', content: userInput });
  } else {
    messages.push({ role: 'user', content: userInput });
  }
  return messages;
}

async function streamForgeBuild(messages) {
  const apiKey = getApiKey();
  if (!apiKey) {
    showToast('Missing API key', 3000, 'error');
    openModal('settings-modal');
    throw new Error('Missing API key');
  }

  state.streaming = true;
  document.body.dataset.streaming = 'true';
  state.lastError = '';
  setLoading(true);
  let aggregate = '';
  let partialLastTick = '';
  clearInterval(partialPreviewInterval);
  partialPreviewInterval = setInterval(() => {
    if (aggregate === partialLastTick) return;
    partialLastTick = aggregate;
    const partialHtml = tryExtractHtmlFromPartial(aggregate);
    if (partialHtml) renderPreview(partialHtml);
  }, 500);

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: state.quality === 'deep' ? 'deepseek-reasoner' : 'deepseek-chat',
      stream: true,
      messages
    })
  });

  if (!response.ok || !response.body) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || 'DeepSeek request failed with status ' + response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() || '';

    for (const part of parts) {
      const lines = part.split('\n');
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const payload = JSON.parse(data);
          const delta = payload.choices && payload.choices[0] && payload.choices[0].delta && payload.choices[0].delta.content;
          if (delta) {
            aggregate += delta;
            state.usageEstimate += estimateTokens(delta);
            updateUsageCounter();
          }
        } catch (error) {
          console.warn('Skipped non-JSON SSE payload', error);
        }
      }
    }
  }

  clearInterval(partialPreviewInterval);
  partialPreviewInterval = null;
  finishLoading();
  state.streaming = false;
  return aggregate;
}

async function requestForgeOutput(userInput, mode) {
  const baseMessages = buildMessages(userInput, mode);
  const firstRaw = await streamForgeBuild(baseMessages);
  const firstParsed = tryParseForgeJson(firstRaw);
  if (firstParsed) return firstParsed;

  const repairMessages = [...baseMessages, { role: 'user', content: REPAIR_APPEND_MESSAGE }];
  const repairedRaw = await streamForgeBuild(repairMessages);
  return tryParseForgeJson(repairedRaw);
}

function inferBuildSummary(prompt, output) {
  const html = String(output && output.html || '');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const headingMatch = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const label = (titleMatch && titleMatch[1]) || (headingMatch && headingMatch[1]) || prompt;
  const cleaned = String(label || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.?!]+$/, '');
  if (!cleaned) return 'Built a website preview';
  const normalized = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  return 'Built ' + normalized.slice(0, 84);
}

function persistGeneration(prompt, output, mode) {
  const assistantJson = JSON.stringify(output);
  const prevGen = state.history[0];
  const prevLines = (prevGen && prevGen.output && prevGen.output.html || '').split('\n').length;
  const newLines = (output.html || '').split('\n').length;
  const diff = mode === 'followup' ? newLines - prevLines : null;
  const generation = {
    id: 'gen_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    prompt,
    type: mode,
    timestamp: Date.now(),
    output: { ...DEFAULT_OUTPUT, ...output, siteName: state.siteName || getSiteName(prompt) },
    summary: 'Built ' + getSiteName(prompt) + ' — ' + prompt.slice(0, 60),
    diff
  };
  state.history.unshift(generation);
  state.historyIndex = 0;
  state.currentGenerationId = generation.id;
  state.lastPrompt = prompt;
  updatePreviewUrl(prompt);
  if (mode === 'followup') {
    state.conversation.push({ role: 'user', content: prompt });
  } else {
    state.conversation = [{ role: 'user', content: prompt }];
  }
  state.conversation.push({ role: 'assistant', content: assistantJson });
  state.usageEstimate += estimateTokens(prompt) + estimateTokens(assistantJson);
  updateUsageCounter();
  updateOutput(output);
  autoSaveProject();
  renderHistory();
  updateHistoryNavButtons();
  saveState();
}
async function generate(retryDepth = 0) {
  const input = els.promptInput.value.trim();
  const mode = state.conversation.length ? 'followup' : 'generate';
  if (!input) {
    showToast('Send a message to FORGE');
    return;
  }

  if (retryDepth === 0) {
    els.promptInput.value = '';
    autoResizePrompt();
    updatePromptMeta();
  }

  try {
    updatePreviewUrl(input);
    setProjectStatus(mode === 'followup' ? 'Applying your latest request...' : 'Generating website...');
    const parsed = await requestForgeOutput(input, mode);
    if (!parsed) {
      if (retryDepth === 0) {
        showToast('Generation failed — retrying with stricter prompt...', 2800, 'error');
        await generate(1);
        return;
      }
      state.lastError = 'DeepSeek returned invalid JSON.';
      updateOutput({ html: getErrorPreviewHtml(state.lastError), css: '', js: '' });
      renderPreview(getErrorPreviewHtml(state.lastError));
      showToast('DeepSeek returned invalid JSON.', 3000, 'error');
      setProjectStatus('Invalid response');
      return;
    }
    persistGeneration(input, parsed, mode);
    setProjectStatus(mode === 'followup' ? 'Update complete' : 'Generation complete');
    if (window.innerWidth <= 900) setMobilePanel('preview');
  } catch (error) {
    clearInterval(partialPreviewInterval);
    partialPreviewInterval = null;
    state.streaming = false;
    delete document.body.dataset.streaming;
    setLoading(false);
    const message = error && error.message ? error.message : 'Unknown API error';
    state.lastError = message;
    if (!els.promptInput.value) {
      els.promptInput.value = input;
      autoResizePrompt();
      updatePromptMeta();
    }
    renderPreview(getErrorPreviewHtml(message));
    showToast('API error', 3200, 'error');
    setProjectStatus('Generation failed');
  }
}

function reloadPreview() {
  renderPreview(state.currentOutput.html ? state.currentOutput : getWelcomePreviewHtml());
}

async function copyActiveCode() {
  const tab = state.activeCodeTab;
  const text = state.currentOutput[tab] || '';
  if (!text) {
    showToast('Nothing to copy');
    return;
  }
  await navigator.clipboard.writeText(text);
  clearTimeout(copyResetTimeout);
  els.copyCodeBtn.textContent = 'Copied ✓';
  copyResetTimeout = setTimeout(() => {
    els.copyCodeBtn.textContent = 'Copy';
  }, 2000);
}

function setWrapMode(enabled) {
  state.wrapCode = enabled;
  els.codeView.classList.toggle('wrap-lines', enabled);
  els.toggleWrapBtn.textContent = enabled ? 'Wrap' : 'No Wrap';
  saveState();
}

function simpleFormatHtml(html) {
  const tokens = String(html || '')
    .replace(/>\s+</g, '><')
    .replace(/</g, '\n<')
    .trim()
    .split('\n')
    .filter(Boolean);
  let indent = 0;
  return tokens.map((token) => {
    if (/^<\//.test(token)) indent = Math.max(indent - 1, 0);
    const line = '  '.repeat(indent) + token;
    if (/^<(?!\/)(?!.*\/>)(?!.*<\/)(?!<!)(?!input\b|meta\b|link\b|img\b|br\b|hr\b)/i.test(token)) indent += 1;
    return line;
  }).join('\n');
}

function simpleFormatBlock(text) {
  const normalized = String(text || '')
    .replace(/\{/g, ' {\n')
    .replace(/\}/g, '\n}\n')
    .replace(/;/g, ';\n')
    .replace(/\n{2,}/g, '\n');
  let indent = 0;
  return normalized.split('\n').map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (/^\}/.test(trimmed)) indent = Math.max(indent - 1, 0);
    const formatted = '  '.repeat(indent) + trimmed;
    if (/\{$/.test(trimmed)) indent += 1;
    return formatted;
  }).filter((line, index, arr) => line || (index > 0 && arr[index - 1])).join('\n');
}

function formatActiveCode() {
  const tab = state.activeCodeTab;
  const current = state.currentOutput[tab] || '';
  if (!current.trim()) {
    showToast('Nothing to format');
    return;
  }
  state.currentOutput[tab] = tab === 'html' ? simpleFormatHtml(current) : simpleFormatBlock(current);
  renderCode();
  saveState();
}

function openPreviewInNewTab() {
  const html = els.previewFrame.srcdoc || (state.currentOutput.html ? buildPreviewDocument(state.currentOutput) : getWelcomePreviewHtml());
  if (!html) {
    showToast('Nothing to open');
    return;
  }
  if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
  activeBlobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  window.open(activeBlobUrl, '_blank', 'noopener,noreferrer');
}

function setCodePanelCollapsed(collapsed) {
  state.codePanelCollapsed = collapsed;
  els.rightPanel.classList.toggle('collapsed', collapsed);
  els.toggleCodePanelBtn.setAttribute('aria-label', collapsed ? 'Expand code panel' : 'Collapse code panel');
  saveState();
}

function createZipHtml(output) {
  const html = output.html || '';
  const css = output.css || '';
  const js = output.js || '';
  if (!html) return '';

  let externalized = html;
  externalized = externalized.replace(/<style\b[^>]*>[\s\S]*?<\/style>/i, '<link rel="stylesheet" href="style.css">');
  externalized = externalized.replace(/<script\b(?![^>]*src=)[^>]*>[\s\S]*?<\/script>/i, '<script src="script.js"><\/script>');

  if (!/<link rel="stylesheet" href="style\.css">/i.test(externalized)) {
    externalized = externalized.replace(/<\/head>/i, '  <link rel="stylesheet" href="style.css">\n</head>');
  }
  if (!/<script src="script\.js"><\/script>/i.test(externalized)) {
    externalized = externalized.replace(/<\/body>/i, '  <script src="script.js"><\/script>\n</body>');
  }
  return externalized;
}

async function downloadZip() {
  if (!state.currentOutput.html) {
    showToast('Generate a site first');
    return;
  }
  const zip = new JSZip();
  zip.file('index.html', createZipHtml(state.currentOutput));
  zip.file('style.css', state.currentOutput.css || '');
  zip.file('script.js', state.currentOutput.js || '');
  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, (state.siteName || 'forge-site') + '.zip');
  showToast('ZIP downloaded', 2500, 'success');
}

function openConfirm(title, message, onAccept) {
  els.confirmTitle.textContent = title;
  els.confirmMessage.textContent = message;
  confirmAction = onAccept;
  openModal('confirm-modal');
}

function clearProject() {
  state.history = [];
  state.conversation = [];
  state.currentOutput = { ...DEFAULT_OUTPUT };
  state.historyIndex = -1;
  state.currentGenerationId = null;
  state.currentProjectId = null;
  state.lastPrompt = '';
  state.siteName = '';
  state.lastError = '';
  state.previewUrl = 'preview://your-site';
  els.promptInput.value = '';
  renderHistory();
  renderCode();
  renderPreview(getWelcomePreviewHtml());
  els.previewUrl.textContent = state.previewUrl;
  autoResizePrompt();
  updatePromptMeta();
  saveState();
  setProjectStatus('New project started');
  showToast('Project cleared', 2500, 'success');
}

function hydrateUi() {
  applyTheme(state.theme);
  updateApiStatus();
  updateUsageCounter();
  renderProjects();
  renderHistory();
  renderCode();
  renderPreview(state.currentOutput.html ? state.currentOutput : getWelcomePreviewHtml());
  els.previewUrl.textContent = state.previewUrl;
  setPreviewDevice(state.previewDevice);
  setCodeTab(state.activeCodeTab);
  setQuality(state.quality);
  setMobilePanel(state.mobilePanel);
  setWrapMode(state.wrapCode);
  setCodePanelCollapsed(state.codePanelCollapsed);
  updateHistoryNavButtons();
  els.settingsApiKey.value = getApiKey();
  els.welcomeApiKey.value = getApiKey();
  autoResizePrompt();
  updatePromptMeta();
}

function bindEvents() {
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', () => closeModal(overlay.id));
  });

  document.querySelectorAll('#theme-grid .theme-swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      applyTheme(swatch.dataset.theme);
      showToast(swatch.dataset.theme.charAt(0).toUpperCase() + swatch.dataset.theme.slice(1) + ' theme applied');
    });
  });

  document.querySelectorAll('#device-tabs .mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => setPreviewDevice(tab.dataset.device));
  });

  document.querySelectorAll('#quality-tabs .mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => setQuality(tab.dataset.quality));
  });

  document.querySelectorAll('#code-tabs .mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => setCodeTab(tab.dataset.codeTab));
  });
  document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els.promptInput.value = chip.textContent.trim();
      els.promptInput.focus();
      autoResizePrompt();
      updatePromptMeta();
      document.getElementById('chip-suggestions').classList.add('hidden');
    });
  });
  document.querySelectorAll('.mobile-tab').forEach((tab) => {
    tab.addEventListener('click', () => setMobilePanel(tab.dataset.mobileTab));
  });

  els.enhanceBtn.addEventListener('click', enhancePrompt);
  els.generateBtn.addEventListener('click', () => generate());
  els.undoBtn.addEventListener('click', undoGeneration);
  els.redoBtn.addEventListener('click', redoGeneration);
  els.reloadPreviewBtn.addEventListener('click', reloadPreview);
  els.openNewTabBtn.addEventListener('click', openPreviewInNewTab);
  els.copyCodeBtn.addEventListener('click', copyActiveCode);
  document.getElementById('copy-all-btn').addEventListener('click', () => {
    const html = state.currentOutput.html || '';
    const css = state.currentOutput.css || '';
    const js = state.currentOutput.js || '';
    if (!html) { showToast('Generate a site first'); return; }
    const all = '/* index.html */\n' + html +
                '\n\n/* style.css */\n' + css +
                '\n\n/* script.js */\n' + js;
    navigator.clipboard.writeText(all).then(() => showToast('All files copied', 2500, 'success'));
  });
  els.toggleWrapBtn.addEventListener('click', () => setWrapMode(!state.wrapCode));
  els.formatCodeBtn.addEventListener('click', formatActiveCode);
  els.exportBtn.addEventListener('click', () => openModal('export-modal'));
  els.exportClose.addEventListener('click', () => closeModal('export-modal'));
  els.exportZip.addEventListener('click', async () => {
    await downloadZip();
    closeModal('export-modal');
  });
  els.exportSingle.addEventListener('click', async () => {
    await downloadSingleHtml();
    closeModal('export-modal');
  });
  els.exportClipboard.addEventListener('click', async () => {
    await copySingleHtmlToClipboard();
    closeModal('export-modal');
  });
  els.toggleCodePanelBtn.addEventListener('click', () => setCodePanelCollapsed(!state.codePanelCollapsed));
  els.openProjectsBtn.addEventListener('click', () => {
    renderProjects();
    openModal('projects-modal');
  });
  els.projectsClose.addEventListener('click', () => closeModal('projects-modal'));
  els.projectsCloseBtn.addEventListener('click', () => closeModal('projects-modal'));
  els.openSettingsBtn.addEventListener('click', () => {
    els.settingsApiKey.value = getApiKey();
    openModal('settings-modal');
  });
  els.settingsClose.addEventListener('click', () => closeModal('settings-modal'));
  els.settingsCancel.addEventListener('click', () => closeModal('settings-modal'));
  els.settingsSave.addEventListener('click', () => {
    setApiKey(els.settingsApiKey.value);
    closeModal('settings-modal');
    showToast('Settings saved', 2500, 'success');
  });
  els.welcomeSave.addEventListener('click', () => {
    const key = els.welcomeApiKey.value.trim();
    if (!key) {
      showToast('Missing API key', 2500, 'error');
      return;
    }
    setApiKey(key);
    els.settingsApiKey.value = key;
    closeModal('welcome-modal');
    showToast('Settings saved', 2500, 'success');
  });
  els.newProjectBtn.addEventListener('click', () => {
    openConfirm('Start a new chat?', 'This clears the current prompt, chat history, preview, and generated code.', clearProject);
  });
  els.confirmAccept.addEventListener('click', () => {
    closeModal('confirm-modal');
    if (typeof confirmAction === 'function') confirmAction();
    confirmAction = null;
  });
  els.confirmCancel.addEventListener('click', () => closeModal('confirm-modal'));
  els.confirmClose.addEventListener('click', () => closeModal('confirm-modal'));
  els.shortcutsClose.addEventListener('click', () => closeModal('shortcuts-modal'));
  els.promptInput.addEventListener('input', () => {
    autoResizePrompt();
    updatePromptMeta();
  });

  els.promptInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault();
      generate();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllModals();
    if (isEditableTarget(event.target)) return;
    if (event.ctrlKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      undoGeneration();
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      redoGeneration();
    }
    if (event.key === '?') {
      event.preventDefault();
      openModal('shortcuts-modal');
    }
  });
}

loadState();
hydrateUi();
bindEvents();

if (!getApiKey()) {
  openModal('welcome-modal');
}
