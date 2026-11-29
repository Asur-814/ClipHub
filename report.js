// "Report a problem" dialog for ClipHub. User-triggered only; sensitive paths/URLs are redacted server-side.
(() => {
  const css = `
  #rp-btn{position:fixed;right:14px;bottom:14px;z-index:60;background:var(--panel,#111821);color:var(--white,#f1f5f9);border:1px solid var(--line-strong,#2f4156);border-radius:10px;padding:9px 14px;font:600 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45)}
  #rp-btn:hover{border-color:var(--accent,#f59e0b);color:var(--accent-hi,#fbbf24)}
  @media (min-width:981px){#rp-btn{display:none}}
  #rp-dlg{width:min(720px,94vw);max-height:90vh;overflow:auto;background:var(--panel,#111821);color:var(--white,#f1f5f9);border:1px solid var(--line-strong,#2f4156);border-radius:16px;padding:20px 22px;font:14px/1.5 'Plus Jakarta Sans',system-ui,sans-serif}
  #rp-dlg::backdrop{background:rgba(4,7,10,.8)}
  #rp-dlg h2{margin:0 0 6px;font-size:20px}
  #rp-dlg .rp-card{border:1px solid var(--line,#1f2b38);border-radius:12px;padding:12px 14px;margin:10px 0;background:var(--input,#0a0f15)}
  #rp-dlg .rp-card b{display:block;margin-bottom:4px;color:var(--white,#f1f5f9)}
  #rp-dlg .rp-safe{border-color:rgba(52,211,153,.45)}
  #rp-dlg p{margin:4px 0;color:var(--muted,#94a3b8)}
  #rp-dlg textarea{width:100%;box-sizing:border-box;background:var(--bg,#080c10);color:var(--white,#f1f5f9);border:1px solid var(--line-strong,#2f4156);border-radius:8px;padding:8px;font:12px/1.4 'JetBrains Mono',ui-monospace,Consolas,monospace}
  #rp-dlg button,#rp-dlg a.rp-a{background:var(--accent,#f59e0b);color:#080c10;border:0;border-radius:8px;padding:8px 14px;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-block;margin-top:6px}
  #rp-dlg button[disabled]{opacity:.4;cursor:not-allowed}
  #rp-dlg .rp-x{background:transparent;color:var(--muted,#94a3b8);border:1px solid var(--line-strong,#2f4156)}
  #rp-dlg label.rp-c{display:flex;flex-direction:row;gap:8px;align-items:flex-start;margin-top:8px;color:var(--white,#f1f5f9)}
  #rp-msg{margin-top:6px;color:var(--emerald,#34d399)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.forEach(k => n.append(k)); return n;
  };
  const en = t => el('p', { textContent: t });

  const btn = el('button', { id: 'rp-btn', type: 'button', textContent: '⚑ Report a problem' });
  const dlg = el('dialog', { id: 'rp-dlg' });
  const note = el('textarea', { rows: 2, placeholder: 'What went wrong? (optional)' });
  const diag = el('textarea', { rows: 9, readOnly: true });
  const consent = el('input', { type: 'checkbox', id: 'rp-consent' });
  const sendBtn = el('button', { type: 'button', textContent: 'Send report', disabled: true });
  const issueA = el('a', { className: 'rp-a', target: '_blank', rel: 'noopener', textContent: 'Open GitHub issue' });
  const dlA = el('a', { className: 'rp-a', textContent: 'Download diagnostics' });
  const msg = el('div', { id: 'rp-msg' });
  let canSend = false, timer = 0;

  const card = (cls, title, ...body) => el('div', { className: 'rp-card ' + cls }, el('b', { textContent: title }), ...body);

  dlg.append(
    el('h2', { textContent: 'Report a problem' }),
    en('Something broke in ClipHub? Choose how much technical detail to share. Nothing is sent unless you click a button below.'),
    note,
    card('rp-safe', '1 · GitHub issue (recommended)',
      en('Opens a pre-filled issue on github.com/asur-814/cliphub. You can review and edit it before submitting. Links, usernames, emails, and IP addresses are redacted automatically.'),
      issueA),
    card('', '2 · Download the diagnostics file',
      en('Saves the sanitized diagnostics log locally on your computer so you can attach it to a bug report.'),
      dlA),
    card('', '3 · Direct submission (optional)',
      en('Preview of the technical diagnostics text (versions and recent error lines only — no videos or personal links):'),
      diag,
      el('label', { className: 'rp-c' }, consent, el('span', { textContent: 'I have reviewed this text and allow sending it.' })),
      sendBtn, msg),
    el('button', { className: 'rp-x', type: 'button', textContent: 'Close', onclick: () => dlg.close() }));
  document.body.append(btn, dlg);

  const refresh = async () => {
    try {
      const r = await fetch('/report/info?note=' + encodeURIComponent(note.value));
      const j = await r.json();
      diag.value = j.diagnostics; issueA.href = j.issue_url;
      dlA.href = '/report/download?note=' + encodeURIComponent(note.value); dlA.download = 'cliphub-diagnostics.txt';
      canSend = !!j.can_send;
      if (!canSend) msg.textContent = 'Direct sending is disabled in this build. Use option 1 (GitHub issue) or option 2 (Download diagnostics).';
      sendBtn.disabled = !(consent.checked && canSend);
    } catch (e) { diag.value = 'Could not read diagnostics: ' + e.message; }
  };
  btn.onclick = () => { msg.textContent = ''; dlg.showModal(); refresh(); };
  note.oninput = () => { clearTimeout(timer); timer = setTimeout(refresh, 400); };
  consent.onchange = () => { sendBtn.disabled = !(consent.checked && canSend); };
  sendBtn.onclick = async () => {
    sendBtn.disabled = true; msg.textContent = '…';
    try {
      const r = await fetch('/report/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ consent: consent.checked, note: note.value }) });
      const j = await r.json();
      msg.textContent = j.message || j.detail || 'Done';
    } catch (e) { msg.textContent = 'Could not send: ' + e.message; }
    sendBtn.disabled = !(consent.checked && canSend);
  };

  let logging = false;
  const logErr = (stage, error) => {
    if (logging) return; logging = true;
    fetch('/report/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage, error: String(error).slice(0, 600) }) })
      .catch(() => {}).finally(() => { logging = false; });
  };
  addEventListener('unhandledrejection', e => logErr('page', (e.reason && e.reason.message) || e.reason));
  addEventListener('error', e => logErr('page', e.message));
})();
