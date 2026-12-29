// B4 CHAT AI Feature
(function () {
  const puterScript = document.createElement('script');
  puterScript.src = 'https://js.puter.com/v2/';
  document.head.appendChild(puterScript);

  const style = document.createElement('style');
  style.textContent = `
    #b4-ai-fab{position:fixed;bottom:90px;left:16px;width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(135deg,#00a884,#7b5cff);color:#fff;font-size:27px;box-shadow:0 4px 16px rgba(0,0,0,.4);z-index:99999;cursor:pointer}
    #b4-ai-window{position:fixed;inset:auto 10px 10px 10px;height:74dvh;background:#0b141a;color:#fff;border-radius:20px;z-index:100000;display:none;flex-direction:column;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.5);font-family:system-ui;direction:rtl}
    #b4-ai-window.b4-open{display:flex}
    #b4-ai-header{background:#1f2c34;padding:14px;font-weight:bold;font-size:18px;display:flex;justify-content:space-between;align-items:center}
    #b4-ai-header small{display:block;font-size:11px;color:#00a884;font-weight:normal}
    #b4-ai-close{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}
    #b4-ai-messages{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:9px}
    .b4-msg{max-width:84%;padding:10px 13px;border-radius:14px;line-height:1.7;white-space:pre-wrap;word-break:break-word;font-size:15px}
    .b4-msg-user{align-self:flex-start;background:#005c4b}
    .b4-msg-bot{align-self:flex-end;background:#1f2c34}
    #b4-ai-footer{display:flex;gap:8px;padding:10px;background:#1f2c34}
    #b4-ai-input{flex:1;border:0;border-radius:24px;padding:12px 15px;font-size:16px;outline:none}
    #b4-ai-send{border:0;border-radius:50%;width:46px;height:46px;background:#00a884;color:#fff;font-size:19px;cursor:pointer}
    #b4-ai-send:disabled{opacity:.5}
  `;
  document.head.appendChild(style);

  const widget = document.createElement('div');
  widget.innerHTML = `
    <button id="b4-ai-fab">🤖</button>
    <div id="b4-ai-window">
      <div id="b4-ai-header">
        <span>🤖 B4 AI<small>اسأل أي سؤال</small></span>
        <button id="b4-ai-close">✕</button>
      </div>
      <div id="b4-ai-messages">
        <div class="b4-msg b4-msg-bot">أهلًا بيك 👋 اسألني أي سؤال وهجاوبك.</div>
      </div>
      <div id="b4-ai-footer">
        <input id="b4-ai-input" placeholder="اكتب سؤالك..." autocomplete="off">
        <button id="b4-ai-send">➤</button>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  const fab = document.getElementById('b4-ai-fab');
  const win = document.getElementById('b4-ai-window');
  const input = document.getElementById('b4-ai-input');
  const sendBtn = document.getElementById('b4-ai-send');
  const messages = document.getElementById('b4-ai-messages');
  const history = [
    { role: 'system', content: 'أنت B4 AI، مساعد ذكي داخل تطبيق B4 CHAT. جاوب على أي سؤال بالعربية بأسلوب بسيط وواضح، واشرح خطوة بخطوة لو السؤال محتاج شرح.' }
  ];

  fab.onclick = () => {
    win.classList.toggle('b4-open');
    if (win.classList.contains('b4-open')) input.focus();
  };
  document.getElementById('b4-ai-close').onclick = () => win.classList.remove('b4-open');

  function addMessage(text, cls) {
    const div = document.createElement('div');
    div.className = 'b4-msg ' + cls;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  const timeout = (p, ms) => Promise.race([
    p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))
  ]);

  async function askAI() {
    try {
      const res = await timeout(
        puter.ai.chat(history, { model: 'google/gemini-3.5-flash-lite' }), 20000
      );
      let text = res?.message?.content ?? res?.text ?? String(res);
      if (Array.isArray(text)) text = text.map(p => p.text || '').join('');
      if (text && text.trim()) return text.trim();
      throw new Error('empty');
    } catch (err) {}

    const apis = [
      ['https://flm.stonech.at/v1/chat/completions', 'auto', 'flm_anonymous'],
      ['https://api.llm7.io/v1/chat/completions', 'gpt-oss:20b', 'unused'],
      ['https://api.llm7.io/v1/chat/completions', 'gemma4:31b', 'unused']
    ];
    for (const [url, model, key] of apis) {
      try {
        const res = await timeout(fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({ model, messages: history })
        }), 30000);
        if (!res.ok) continue;
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      } catch (err) {}
    }
    throw new Error('failed');
  }

  async function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendBtn.disabled = true;
    addMessage(text, 'b4-msg-user');
    history.push({ role: 'user', content: text });
    const wait = addMessage('بيفكر... 🤔', 'b4-msg-bot');
    try {
      const reply = await askAI();
      wait.textContent = reply;
      history.push({ role: 'assistant', content: reply });
    } catch (err) {
      wait.textContent = 'النت ضعيف أو الخدمة مشغولة، ابعت السؤال تاني 🙏';
      history.pop();
    }
    sendBtn.disabled = false;
    messages.scrollTop = messages.scrollHeight;
  }

  sendBtn.onclick = handleSend;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') handleSend(); });
})();
