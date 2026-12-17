(function (root) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function createMeetingsUI({ container, store, getLang, onToast, onNavigate }) {
    const D = root.NovaData;
    const M = root.NovaAIManager;
    const { L, pick } = D;

    let activeMeetingId = null;
    let showCreator = false;
    let paused = false;
    let autoTimer = null;

    const isEn = () => getLang() === 'en';
    const tr = (fa, en) => (isEn() ? en : fa);

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    function advanceMeetingTurn(mtgId, options) {
      const ws = store.getActiveWorkspace();
      const mtg = ws?.meetings.find((m) => m.id === mtgId);
      if (!mtg || mtg.status === 'completed') return;
      const res = M.generateMeetingTurn(mtg, ws, getLang(), options);
      if (!res) return;
      store.updateMeeting(mtg.id, (m) => {
        m.transcript.push(res.entry);
        m.currentRound = res.nextRound;
        if (options?.conclude || (m.currentRound >= m.maxRounds && m.transcript.length >= m.participantIds.length * m.maxRounds)) {
          m.status = 'completed';
          m.summary = M.generateMeetingSummary(m, ws);
          stopAuto();
        }
      });
      render();
    }

    function render() {
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const lang = getLang();
      if (!activeMeetingId && ws.meetings.length) activeMeetingId = ws.meetings[0].id;
      const mtg = ws.meetings.find((m) => m.id === activeMeetingId) || ws.meetings[0] || null;
      const lastSpeakerId = mtg?.transcript?.[mtg.transcript.length - 1]?.speakerId || null;

      container.innerHTML = `
        <div class="page-wrap">
          <div class="page-header-row">
            <div>
              <h1 class="page-h1">${tr('اتاق جلسات هوش مصنوعی', 'AI Meeting Room')}</h1>
              <p class="page-sub">${tr('شبیه‌سازی جلسات چندایجنتی با میز گرد بصری، صورت‌جلسه زنده و تبدیل مصوبات به تسک کانبان', 'Simulate multi-agent team meetings with visual table presence, live transcript, decisions and 1-click Kanban actions')}</p>
            </div>
            <button type="button" class="btn-primary btn-sm" data-mtg-act="toggle-create">+ ${tr('تشکیل جلسه جدید', 'New AI Meeting')}</button>
          </div>

          ${showCreator ? `
            <form class="surface-card create-inline-card" data-mtg-create-form>
              <div class="card-title-row"><strong>${tr('تنظیم جلسه جدید هوش مصنوعی', 'Schedule Simulated AI Meeting')}</strong><button type="button" class="icon-btn" data-mtg-act="toggle-create">×</button></div>
              <div class="form-grid-3">
                <div class="field"><label>${tr('عنوان جلسه', 'Meeting Title')}</label><input class="input" name="title" placeholder="${tr('مثلاً: مرور کمپین هفته اول', 'e.g., Week-1 Launch Campaign Review')}" required /></div>
                <div class="field"><label>${tr('دستور جلسه (Agenda)', 'Agenda')}</label><input class="input" name="agenda" placeholder="${tr('تصمیم‌گیری درباره پیام، بودجه و تقویم', 'Lock hook, budget cap and rollout calendar')}" required /></div>
                <div class="field"><label>${tr('تعداد راند گفتگو', 'Max Rounds')}</label><input class="input tabular" type="number" name="maxRounds" min="2" max="8" value="4" /></div>
              </div>
              <div class="field" style="margin-top:8px;">
                <label>${tr('دعوت کارمندان هوش مصنوعی (حداقل ۲ نفر)', 'Invite AI Employees')}</label>
                <div class="chip-select-wrap">
                  ${ws.agents.filter((a) => a.enabled && !a.archived).map((a, i) => `
                    <label class="chip-check"><input type="checkbox" name="participants" value="${esc(a.id)}" ${i < 4 ? 'checked' : ''} /><span>${esc(pick(a.name, lang))}</span></label>
                  `).join('')}
                </div>
              </div>
              <div style="display:flex;justify-content:flex-end;margin-top:10px;">
                <button type="submit" class="btn-primary btn-sm">${tr('شروع جلسه در اتاق جلسات', 'Start Live Meeting')}</button>
              </div>
            </form>
          ` : ''}

          <div class="mtg-layout">
            <aside class="surface-card mtg-sidebar">
              <div class="meta-k" style="margin-bottom:8px;">${tr('تاریخچه جلسات', 'Meetings')} (${ws.meetings.length})</div>
              ${ws.meetings.map((m) => `
                <button type="button" class="mtg-list-item ${mtg?.id === m.id ? 'is-active' : ''}" data-mtg-select="${esc(m.id)}">
                  <strong>${esc(pick(m.title, lang))}</strong>
                  <small>${m.status === 'active' ? tr('در حال برگزاری', 'Live') : tr('تکمیل شده', 'Completed')} · ${m.participantIds.length} ${tr('عضو', 'agents')}</small>
                </button>
              `).join('')}
            </aside>

            <div class="mtg-main">
              ${mtg ? `
                <!-- Visual Meeting Table Environment -->
                <div class="surface-card mtg-stage-card">
                  <div class="mtg-stage-head">
                    <div>
                      <h2 style="margin:0;font-size:16px;">${esc(pick(mtg.title, lang))}</h2>
                      <div class="meta-k">${esc(pick(mtg.agenda, lang))}</div>
                    </div>
                    <div class="mtg-round-badge tabular">${tr('راند', 'Round')} ${mtg.currentRound}/${mtg.maxRounds} · ${mtg.status === 'active' ? tr('زنده', 'LIVE') : tr('پایان‌یافته', 'ENDED')}</div>
                  </div>

                  <div class="mtg-table-visual">
                    <div class="mtg-table-oval">
                      <span>${tr('میز تصمیم‌گیری نوا', 'Nova Strategy Table')}</span>
                    </div>
                    <div class="mtg-seats">
                      ${mtg.participantIds.map((pid) => {
                        const ag = ws.agents.find((a) => a.id === pid);
                        if (!ag) return '';
                        const speaking = lastSpeakerId === ag.id;
                        const isMod = mtg.moderatorId === ag.id;
                        return `
                          <button type="button" class="mtg-seat ${speaking ? 'is-speaking' : ''}" data-mtg-ask="${esc(ag.id)}" title="${tr('پرسش مستقیم از این کارمند', 'Ask this agent directly')}">
                            <span class="mtg-seat-dot" style="background:${ag.appearance?.accentColor || '#2dd4bf'}"></span>
                            <strong>${esc(pick(ag.name, lang))}</strong>
                            <small>${isMod ? tr('مدیر جلسه', 'Moderator') : esc(pick(ag.jobTitle, lang))}</small>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>

                  ${mtg.status === 'active' ? `
                    <div class="mtg-controls">
                      <button type="button" class="btn-primary btn-sm" data-mtg-act="next-turn">${tr('نوبت سخنرانی بعدی', 'Next Speaker')}</button>
                      <button type="button" class="btn-secondary btn-sm" data-mtg-act="toggle-auto">${autoTimer && !paused ? tr('توقف خودکار', 'Pause Auto') : tr('پخش خودکار جلسه', 'Auto Play')}</button>
                      <button type="button" class="btn-secondary btn-sm" data-mtg-act="add-round">+ ${tr('یک راند بیشتر', 'Extra Round')}</button>
                      <button type="button" class="btn-secondary btn-sm" data-mtg-act="conclude">${tr('جمع‌بندی و پایان جلسه', 'Conclude & Summarize')}</button>
                    </div>
                  ` : ''}
                </div>

                <!-- Live Transcript -->
                <div class="surface-card mtg-transcript-card">
                  <div class="card-title-row"><strong>${tr('مشروح گفت‌وگوی جلسه', 'Synchronized Transcript')}</strong></div>
                  <div class="mtg-transcript-list">
                    ${mtg.transcript.length ? mtg.transcript.map((entry) => {
                      const ag = entry.speakerId === 'user' ? null : ws.agents.find((a) => a.id === entry.speakerId);
                      return `
                        <div class="mtg-msg ${entry.speakerId === 'user' ? 'is-user' : ''}">
                          <div class="mtg-msg-head">
                            <strong>${entry.speakerId === 'user' ? tr('شما (مشارکت مدیر)', 'You (Moderator Input)') : esc(ag ? pick(ag.name, lang) : entry.speakerId)}</strong>
                            <span class="meta-k">${tr('راند', 'R')}${entry.round} · ${esc(entry.phase)}</span>
                          </div>
                          <p>${esc(pick(entry.text, lang))}</p>
                        </div>
                      `;
                    }).join('') : `<div class="muted-text">${tr('روی «نوبت سخنرانی بعدی» کلیک کنید تا جلسه آغاز شود.', 'Click Next Speaker to begin the live discussion.')}</div>`}
                  </div>
                  ${mtg.status === 'active' ? `
                    <form class="inline-add-row" data-mtg-user-input style="margin-top:10px;">
                      <input class="input input-sm" name="userText" placeholder="${tr('نظر یا سؤال خود را وسط جلسه مطرح کنید...', 'Join the discussion or steer the agents...')}" required />
                      <button type="submit" class="btn-primary btn-sm">${tr('ارسال به جلسه', 'Interject')}</button>
                    </form>
                  ` : ''}
                </div>

                <!-- Summary & Action Items -->
                ${mtg.summary ? `
                  <div class="surface-card mtg-summary-card">
                    <div class="card-title-row">
                      <strong>${tr('خلاصه ساختاریافته و مصوبات جلسه', 'Structured Meeting Summary & Decisions')}</strong>
                      <button type="button" class="btn-secondary btn-sm" data-mtg-act="save-kb">${mtg.summary.savedDocId ? tr('ذخیره‌شده در پایگاه دانش', 'Saved in KB') : tr('ذخیره در پایگاه دانش', 'Save to Knowledge Base')}</button>
                    </div>
                    <div class="mtg-summary-cols">
                      <div>
                        <div class="meta-k">${tr('تصمیمات کلیدی', 'Decisions')}</div>
                        <ul class="clean-list">${(mtg.summary.decisions || []).map((d) => `<li>${esc(pick(d, lang))}</li>`).join('')}</ul>
                      </div>
                      <div>
                        <div class="meta-k">${tr('ریسک‌های مطرح‌شده', 'Risks')}</div>
                        <ul class="clean-list">${(mtg.summary.risks || []).map((r) => `<li>${esc(pick(r, lang))}</li>`).join('')}</ul>
                      </div>
                    </div>
                    <div style="margin-top:12px;">
                      <div class="meta-k" style="margin-bottom:6px;">${tr('اقدامات اجرایی (تبدیل به تسک کانبان)', 'Action Items')}</div>
                      ${(mtg.summary.actionItems || []).map((ai) => {
                        const ag = ws.agents.find((a) => a.id === ai.agentId);
                        return `
                          <div class="ag-log-row">
                            <div><strong>${esc(pick(ai.title, lang))}</strong> <span class="meta-k">· ${esc(ag ? pick(ag.name, lang) : '')}</span></div>
                            ${ai.convertedTaskId
                              ? `<button type="button" class="btn-ghost btn-xs" data-mtg-goto="tasks">${tr('مشاهده در کانبان', 'View in Kanban')}</button>`
                              : `<button type="button" class="btn-primary btn-xs" data-mtg-convert-ai="${esc(ai.id)}">${tr('تبدیل به تسک', 'Convert to Task')}</button>`}
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                ` : ''}
              ` : `<div class="empty-box">${tr('جلسه‌ای وجود ندارد.', 'No meetings yet.')}</div>`}
            </div>
          </div>
        </div>
      `;
    }

    container.addEventListener('click', (e) => {
      const ws = store.getActiveWorkspace();
      const sel = e.target.closest('[data-mtg-select]')?.dataset.mtgSelect;
      if (sel) { stopAuto(); activeMeetingId = sel; render(); return; }
      const goto = e.target.closest('[data-mtg-goto]')?.dataset.mtgGoto;
      if (goto) { onNavigate?.(goto); return; }
      const ask = e.target.closest('[data-mtg-ask]')?.dataset.mtgAsk;
      if (ask && activeMeetingId) { advanceMeetingTurn(activeMeetingId, { speakerId: ask }); return; }

      const convertId = e.target.closest('[data-mtg-convert-ai]')?.dataset.mtgConvertAi;
      if (convertId && activeMeetingId) {
        const mtg = ws.meetings.find((m) => m.id === activeMeetingId);
        const ai = mtg?.summary?.actionItems?.find((x) => x.id === convertId);
        if (ai && !ai.convertedTaskId) {
          const t = store.createTask({ title: ai.title, assignedAgentId: ai.agentId, roomId: ai.roomId, status: 'ready', priority: 'high' });
          ai.convertedTaskId = t.id;
          store.commit('meeting:convert_action', { meetingId: mtg.id, taskId: t.id });
          render();
          onToast?.(tr('مصوبه به تسک کانبان تبدیل شد', 'Action item converted to Kanban task'));
        }
        return;
      }

      const act = e.target.closest('[data-mtg-act]')?.dataset.mtgAct;
      if (act === 'toggle-create') { showCreator = !showCreator; render(); }
      else if (act === 'next-turn' && activeMeetingId) advanceMeetingTurn(activeMeetingId);
      else if (act === 'toggle-auto' && activeMeetingId) {
        if (autoTimer) { stopAuto(); paused = true; render(); }
        else {
          paused = false;
          advanceMeetingTurn(activeMeetingId);
          autoTimer = setInterval(() => advanceMeetingTurn(activeMeetingId), 1500);
          render();
        }
      } else if (act === 'add-round' && activeMeetingId) {
        store.updateMeeting(activeMeetingId, (m) => { m.maxRounds = Math.min(10, m.maxRounds + 1); });
        render();
      } else if (act === 'conclude' && activeMeetingId) {
        stopAuto();
        advanceMeetingTurn(activeMeetingId, { conclude: true });
        onToast?.(tr('خلاصه و مصوبات جلسه تولید شد', 'Meeting summary & action items generated'));
      } else if (act === 'save-kb' && activeMeetingId) {
        const mtg = ws.meetings.find((m) => m.id === activeMeetingId);
        if (mtg?.summary) {
          const doc = store.createKnowledgeDoc({
            title: L(`صورت‌جلسه: ${pick(mtg.title, 'fa')}`, `Minutes: ${pick(mtg.title, 'en')}`),
            folder: 'Meetings',
            tags: ['meeting', 'decisions'],
            content: L(
              (mtg.summary.decisions || []).map((d) => `- ${pick(d, 'fa')}`).join('\n'),
              (mtg.summary.decisions || []).map((d) => `- ${pick(d, 'en')}`).join('\n')
            ),
          });
          mtg.summary.savedDocId = doc.id;
          store.commit('meeting:save_kb', { meetingId: mtg.id, docId: doc.id });
          render();
          onToast?.(tr('صورت‌جلسه در پایگاه دانش ذخیره شد', 'Meeting summary saved to Knowledge Base'));
        }
      }
    });

    container.addEventListener('submit', (e) => {
      e.preventDefault();
      if (e.target.matches('[data-mtg-create-form]')) {
        const fd = new FormData(e.target);
        const participants = fd.getAll('participants');
        const mtg = store.createMeeting({
          title: fd.get('title'),
          agenda: fd.get('agenda'),
          maxRounds: Number(fd.get('maxRounds')) || 4,
          participantIds: participants.length >= 2 ? participants : undefined,
        });
        activeMeetingId = mtg.id;
        showCreator = false;
        advanceMeetingTurn(mtg.id);
        onToast?.(tr('جلسه هوش مصنوعی آغاز شد', 'AI meeting started'));
      } else if (e.target.matches('[data-mtg-user-input]') && activeMeetingId) {
        const txt = String(new FormData(e.target).get('userText') || '').trim();
        if (!txt) return;
        store.updateMeeting(activeMeetingId, (m) => {
          m.transcript.push({ id: D.uid('mt'), round: Math.max(1, m.currentRound), speakerId: 'user', speakerRole: 'user', phase: 'input', text: L(txt, txt), at: new Date().toISOString() });
        });
        advanceMeetingTurn(activeMeetingId, { userPrompt: txt });
      }
    });

    return { render, destroy: stopAuto };
  }

  function createConversationsUI({ container, store, getLang, onToast, onNavigate }) {
    const D = root.NovaData;
    const M = root.NovaAIManager;
    const { L, pick } = D;

    let activeConvId = null;
    let search = '';
    let attachedDocId = '';
    let typingLabel = '';
    let showNewConv = false;

    const isEn = () => getLang() === 'en';
    const tr = (fa, en) => (isEn() ? en : fa);

    function render() {
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const lang = getLang();
      let list = [...(ws.conversations || [])].sort((a, b) => Number(b.pinned) - Number(a.pinned));
      if (search.trim()) {
        const q = search.toLowerCase();
        list = list.filter((c) => pick(c.title, lang).toLowerCase().includes(q));
      }
      if (!activeConvId && list.length) activeConvId = list[0].id;
      const conv = ws.conversations.find((c) => c.id === activeConvId) || list[0] || null;

      container.innerHTML = `
        <div class="page-wrap chat-page-wrap">
          <div class="page-header-row">
            <div>
              <h1 class="page-h1">${tr('گفت‌وگوها و همکاری چندایجنتی', 'Conversations')}</h1>
              <p class="page-sub">${tr('چت مستقیم با کارمندان، اتاق‌ها، تیم چندایجنتی و مدیر هوشمند با کارت فراخوانی ابزار', 'Direct agent, room, multi-agent and AI Manager threads with @mentions, tool cards and task conversion')}</p>
            </div>
            <button type="button" class="btn-primary btn-sm" data-cv-act="toggle-new">+ ${tr('گفت‌وگوی جدید', 'New Thread')}</button>
          </div>

          ${showNewConv ? `
            <form class="surface-card create-inline-card" data-cv-new-form>
              <div class="form-grid-3">
                <div class="field"><label>${tr('عنوان گفت‌وگو', 'Thread Title')}</label><input class="input" name="title" placeholder="${tr('مثلاً: همفکری بنرهای جدید', 'e.g., New Banner Brainstorm')}" required /></div>
                <div class="field"><label>${tr('نوع گفت‌وگو', 'Type')}</label>
                  <select class="select" name="type">
                    <option value="direct">${tr('مستقیم با کارمند', 'Direct Agent')}</option>
                    <option value="room">${tr('اتاق تیمی', 'Room Chat')}</option>
                    <option value="multi_agent">${tr('چندایجنتی', 'Multi-Agent')}</option>
                    <option value="ai_manager">${tr('مدیر هوشمند', 'AI Manager')}</option>
                  </select>
                </div>
                <div class="field"><label>${tr('کارمند اصلی', 'Primary Agent')}</label>
                  <select class="select" name="agentId">
                    ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="${esc(a.id)}">${esc(pick(a.name, lang))}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
                <button type="button" class="btn-ghost btn-sm" data-cv-act="toggle-new">${tr('لغو', 'Cancel')}</button>
                <button type="submit" class="btn-primary btn-sm">${tr('ایجاد', 'Create')}</button>
              </div>
            </form>
          ` : ''}

          <div class="conv-layout">
            <aside class="surface-card conv-list-col">
              <input class="input input-sm" type="search" data-cv-search value="${esc(search)}" placeholder="${tr('جست‌وجوی گفت‌وگو...', 'Search threads...')}" style="margin-bottom:10px;" />
              <div class="conv-items">
                ${list.map((c) => `
                  <button type="button" class="mtg-list-item ${conv?.id === c.id ? 'is-active' : ''}" data-cv-select="${esc(c.id)}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <strong>${c.pinned ? '★ ' : ''}${esc(pick(c.title, lang))}</strong>
                      <span class="meta-k">${esc(c.type.replace('_', ' '))}</span>
                    </div>
                    <small>${c.messages.length} ${tr('پیام', 'messages')}</small>
                  </button>
                `).join('')}
              </div>
            </aside>

            <section class="surface-card conv-thread-col">
              ${conv ? `
                <div class="conv-thread-head">
                  <div>
                    <h2 style="margin:0;font-size:15px;">${esc(pick(conv.title, lang))}</h2>
                    <div class="meta-k">${conv.participantAgentIds.map((id) => {
                      const a = ws.agents.find((x) => x.id === id);
                      return a ? pick(a.name, lang) : '';
                    }).filter(Boolean).join(' · ') || tr('مدیر مرکزی نوا', 'Central AI Manager')}</div>
                  </div>
                  <div class="header-btn-group">
                    <button type="button" class="btn-ghost btn-xs" data-cv-act="pin">${conv.pinned ? tr('برداشتن پین', 'Unpin') : tr('پین کردن', 'Pin')}</button>
                    ${conv.relatedWorkflowId ? `<button type="button" class="btn-secondary btn-xs" data-cv-goto="canvas">${tr('ورک‌فلو مرتبط', 'Open Workflow')}</button>` : ''}
                  </div>
                </div>

                <div class="conv-messages">
                  ${conv.messages.map((m) => `
                    <article class="conv-msg ${m.senderType === 'user' ? 'is-user' : ''}">
                      <div class="conv-msg-meta">
                        <strong>${esc(pick(m.senderName, lang))}</strong>
                        <small class="meta-k tabular">${new Date(m.at).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</small>
                      </div>
                      <div class="conv-msg-body">${esc(pick(m.text, lang))}</div>
                      ${m.toolCalls?.length ? m.toolCalls.map((tc) => `
                        <div class="tool-call-card">
                          <div><strong>${esc(pick(tc.toolName, lang))}</strong> · <span class="tabular">${tc.durationMs}ms</span> · <span style="color:var(--ok)">${tr('انجام شد', 'OK')}</span></div>
                          <code class="mono">${esc(JSON.stringify(tc.output))}</code>
                        </div>
                      `).join('') : ''}
                      ${m.referencedDocIds?.length ? `
                        <div class="conv-sources">
                          <span class="meta-k">${tr('منابع:', 'Sources:')}</span>
                          ${m.referencedDocIds.map((did) => {
                            const doc = ws.knowledgeDocs.find((d) => d.id === did);
                            return doc ? `<button type="button" class="meta-tag" data-cv-goto="knowledge">${esc(pick(doc.title, lang))}</button>` : '';
                          }).join('')}
                        </div>
                      ` : ''}
                      <div class="conv-msg-actions">
                        <button type="button" class="btn-ghost btn-xs" data-cv-react="${esc(m.id)}">👍 ${(m.reactions || []).length}</button>
                        <button type="button" class="btn-ghost btn-xs" data-cv-copy="${esc(m.id)}">${tr('کپی', 'Copy')}</button>
                        <button type="button" class="btn-ghost btn-xs" data-cv-to-task="${esc(m.id)}">${tr('تبدیل به تسک', 'To Task')}</button>
                        <button type="button" class="btn-ghost btn-xs" data-cv-to-kb="${esc(m.id)}">${tr('ذخیره در دانش', 'Save to KB')}</button>
                      </div>
                    </article>
                  `).join('')}
                  ${typingLabel ? `<div class="conv-typing">${esc(typingLabel)}</div>` : ''}
                </div>

                <form class="conv-composer" data-cv-send-form>
                  <div class="conv-composer-tools">
                    <select class="select select-xs" data-cv-mention>
                      <option value="">@ ${tr('منشن کارمند...', 'Mention agent...')}</option>
                      ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="@${esc(pick(a.name, lang))} ">@${esc(pick(a.name, lang))}</option>`).join('')}
                    </select>
                    <select class="select select-xs" data-cv-attach>
                      <option value="">${tr('پیوست سند دانش...', 'Attach KB doc...')}</option>
                      ${ws.knowledgeDocs.map((d) => `<option value="${esc(d.id)}" ${attachedDocId === d.id ? 'selected' : ''}>${esc(pick(d.title, lang))}</option>`).join('')}
                    </select>
                  </div>
                  <div class="inline-add-row">
                    <input class="input input-sm" name="msg" data-cv-input placeholder="${tr('پیام خود را بنویسید یا با @ کارمند را صدا بزنید...', 'Write a message or use @mention...')}" required />
                    <button type="submit" class="btn-primary btn-sm">${tr('ارسال', 'Send')}</button>
                  </div>
                </form>
              ` : `<div class="empty-box">${tr('گفت‌وگویی انتخاب نشده است.', 'Select a conversation.')}</div>`}
            </section>
          </div>
        </div>
      `;
    }

    container.addEventListener('click', (e) => {
      const ws = store.getActiveWorkspace();
      const conv = ws?.conversations.find((c) => c.id === activeConvId);
      const sel = e.target.closest('[data-cv-select]')?.dataset.cvSelect;
      if (sel) { activeConvId = sel; render(); return; }
      const goto = e.target.closest('[data-cv-goto]')?.dataset.cvGoto;
      if (goto) { onNavigate?.(goto); return; }
      const act = e.target.closest('[data-cv-act]')?.dataset.cvAct;
      if (act === 'toggle-new') { showNewConv = !showNewConv; render(); return; }
      if (act === 'pin' && conv) { conv.pinned = !conv.pinned; store.commit('conv:pin'); render(); return; }

      const reactId = e.target.closest('[data-cv-react]')?.dataset.cvReact;
      if (reactId && conv) {
        const m = conv.messages.find((x) => x.id === reactId);
        if (m) { m.reactions = [...(m.reactions || []), '👍']; store.commit('conv:react'); render(); }
        return;
      }
      const copyId = e.target.closest('[data-cv-copy]')?.dataset.cvCopy;
      if (copyId && conv) {
        const m = conv.messages.find((x) => x.id === copyId);
        if (m && navigator.clipboard) navigator.clipboard.writeText(pick(m.text, getLang())).catch(() => {});
        onToast?.(tr('پیام کپی شد', 'Message copied'));
        return;
      }
      const toTaskId = e.target.closest('[data-cv-to-task]')?.dataset.cvToTask;
      if (toTaskId && conv) {
        const m = conv.messages.find((x) => x.id === toTaskId);
        if (m) {
          const txt = pick(m.text, getLang()).slice(0, 64);
          store.createTask({ title: L(txt, txt), description: m.text, assignedAgentId: m.agentId || conv.participantAgentIds[0] || ws.agents[0]?.id, status: 'ready', priority: 'medium' });
          onToast?.(tr('به تسک کانبان تبدیل شد', 'Converted message to Kanban task'));
        }
        return;
      }
      const toKbId = e.target.closest('[data-cv-to-kb]')?.dataset.cvToKb;
      if (toKbId && conv) {
        const m = conv.messages.find((x) => x.id === toKbId);
        if (m) {
          store.createKnowledgeDoc({ title: L(`یادداشت از ${pick(conv.title, 'fa')}`, `Note from ${pick(conv.title, 'en')}`), folder: 'Conversations', tags: ['chat'], content: m.text });
          onToast?.(tr('در پایگاه دانش ذخیره شد', 'Saved to Knowledge Base'));
        }
      }
    });

    container.addEventListener('change', (e) => {
      if (e.target.matches('[data-cv-mention]') && e.target.value) {
        const inp = container.querySelector('[data-cv-input]');
        if (inp) { inp.value = `${inp.value}${e.target.value}`; inp.focus(); }
        e.target.value = '';
      } else if (e.target.matches('[data-cv-attach]')) {
        attachedDocId = e.target.value;
      }
    });

    container.addEventListener('input', (e) => {
      if (e.target.matches('[data-cv-search]')) {
        search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = container.querySelector('[data-cv-search]');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    container.addEventListener('submit', (e) => {
      e.preventDefault();
      const ws = store.getActiveWorkspace();
      if (e.target.matches('[data-cv-new-form]')) {
        const fd = new FormData(e.target);
        const conv = store.createConversation({
          title: fd.get('title'),
          type: fd.get('type'),
          participantAgentIds: fd.get('type') === 'ai_manager' ? [] : [fd.get('agentId')],
        });
        activeConvId = conv.id;
        showNewConv = false;
        render();
        return;
      }
      if (e.target.matches('[data-cv-send-form]') && activeConvId) {
        const conv = ws.conversations.find((c) => c.id === activeConvId);
        const text = String(new FormData(e.target).get('msg') || '').trim();
        if (!conv || !text) return;
        store.appendMessage(conv.id, {
          senderType: 'user',
          senderName: L('شما', 'You'),
          text: L(text, text),
          attachments: attachedDocId ? [attachedDocId] : [],
        });
        attachedDocId = '';
        // Resolve mentioned agent or primary participant
        const mentioned = ws.agents.find((a) => text.includes(pick(a.name, 'fa')) || text.toLowerCase().includes(pick(a.name, 'en').toLowerCase()));
        const responder = mentioned || ws.agents.find((a) => a.id === conv.participantAgentIds[0]) || ws.agents[0];
        typingLabel = responder
          ? tr(`${pick(responder.name, 'fa')} در حال تحلیل و فراخوانی ابزارها...`, `${pick(responder.name, 'en')} is analyzing & calling tools...`)
          : tr('در حال پاسخ‌گویی...', 'Thinking...');
        render();
        setTimeout(() => {
          typingLabel = '';
          const reply = M.generateAgentReply(responder, text, getLang(), ws);
          store.appendMessage(conv.id, {
            senderType: conv.type === 'ai_manager' ? 'manager' : 'agent',
            agentId: responder?.id || null,
            senderName: responder ? responder.name : L('مدیر هوشمند نوا', 'Nova AI Manager'),
            text: reply.text,
            toolCalls: reply.toolCalls,
            referencedDocIds: reply.referencedDocIds,
          });
          render();
        }, 420);
      }
    });

    return { render };
  }

  root.NovaCollabUI = { createMeetingsUI, createConversationsUI };
})(typeof globalThis !== 'undefined' ? globalThis : this);
