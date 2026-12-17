(function (root) {
  'use strict';

  const D = root.NovaData;
  const E = root.NovaExecutionEngine;
  const { L, pick } = D;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function formatTime(iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (_e) { return '—'; }
  }

  // =========================================================================
  // 1. APPROVAL INBOX & REVISION DIFF UI
  // =========================================================================
  function createApprovalsUI({ container, store, exec, getLang, onToast, onNavigate }) {
    let filter = 'all';
    let selectedId = null;
    let editDraft = false;
    let showRevForm = false;

    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function statusLabel(st) {
      const map = {
        pending: tr('در انتظار تأیید', 'Pending'),
        revision_requested: tr('در حال اصلاح', 'Revision Requested'),
        approved: tr('تأیید شده', 'Approved'),
        rejected: tr('رد شده', 'Rejected'),
      };
      return map[st] || st;
    }

    function selectApproval(id) {
      selectedId = id;
      editDraft = false;
      showRevForm = false;
      render();
    }

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const all = ws.approvals || [];
      const filtered = filter === 'all' ? all : all.filter((a) => a.status === filter);
      if (!selectedId || !all.some((a) => a.id === selectedId)) {
        selectedId = filtered[0]?.id || all[0]?.id || null;
      }
      const apr = all.find((a) => a.id === selectedId) || null;
      const pendingCount = all.filter((a) => a.status === 'pending' || a.status === 'revision_requested').length;

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('کارتابل تأیید انسانی', 'Approval Inbox')}</h2>
              <p class="nv-sub">${tr('بازبینی خروجی‌های ایجنت‌ها، مقایسه نسخه اصلاح‌شده و ادامه اجرای ورک‌فلو', 'Review agent deliverables, request revisions with diffs, and resume paused workflows')}</p>
            </div>
            <div class="nv-head-actions">
              <span class="nv-kpi-inline">${tr('موارد باز:', 'Open:')} <strong class="nv-num">${pendingCount}</strong></span>
            </div>
          </div>

          <div class="nv-tabs-bar">
            ${[
              ['all', tr('همه', 'All'), all.length],
              ['pending', tr('در انتظار تأیید', 'Pending'), all.filter((a) => a.status === 'pending').length],
              ['revision_requested', tr('در حال اصلاح', 'Revision Requested'), all.filter((a) => a.status === 'revision_requested').length],
              ['approved', tr('تأیید شده', 'Approved'), all.filter((a) => a.status === 'approved').length],
              ['rejected', tr('رد شده', 'Rejected'), all.filter((a) => a.status === 'rejected').length],
            ].map(([k, lbl, cnt]) => `
              <button type="button" class="nv-tab-btn ${filter === k ? 'is-active' : ''}" data-apr-filter="${k}">${lbl} <span class="nv-num">${cnt}</span></button>
            `).join('')}
          </div>

          <div class="nv-split-2">
            <section class="nv-card nv-list-pane">
              ${filtered.length === 0 ? `<div class="nv-empty-sm">${tr('موردی در این دسته وجود ندارد.', 'No approvals in this filter.')}</div>` : filtered.map((item) => {
                const ag = (ws.agents || []).find((a) => a.id === item.agentId);
                return `
                  <button type="button" class="nv-doc-row ${item.id === selectedId ? 'is-active' : ''}" data-apr-select="${esc(item.id)}">
                    <div class="nv-doc-row-top">
                      <strong>${esc(pick(item.title, lang))}</strong>
                      <span class="nv-status-txt is-${esc(item.status)}">${statusLabel(item.status)}</span>
                    </div>
                    <div class="nv-meta-line">
                      <span>${ag ? esc(pick(ag.name, lang)) : tr('تیم نوا', 'Nova Team')}</span>
                      <span>${tr('اولویت:', 'Priority:')} ${esc(item.priority || 'high')}</span>
                      ${item.revisionCount ? `<span>v${item.revisionCount + 1}</span>` : ''}
                    </div>
                  </button>
                `;
              }).join('')}
            </section>

            <section class="nv-card nv-detail-pane">
              ${!apr ? `<div class="nv-empty-sm">${tr('یک درخواست تأیید را انتخاب کنید.', 'Select an approval request to inspect.')}</div>` : (() => {
                const ag = (ws.agents || []).find((a) => a.id === apr.agentId);
                const wf = (ws.workflows || []).find((w) => w.id === apr.workflowId);
                const canAct = apr.status === 'pending';
                const hasDiff = Boolean(apr.previousOutput);
                return `
                  <div class="nv-doc-detail-head">
                    <div>
                      <h3>${esc(pick(apr.title, lang))}</h3>
                      <div class="nv-meta-line">
                        <span>${tr('وضعیت:', 'Status:')} <strong class="nv-status-txt is-${esc(apr.status)}">${statusLabel(apr.status)}</strong></span>
                        <span>${tr('بازبین:', 'Reviewer:')} ${esc(pick(apr.reviewer, lang))}</span>
                        <span>${tr('ایجنت:', 'Agent:')} ${ag ? esc(pick(ag.name, lang)) : '—'}</span>
                        ${wf ? `<span>${tr('ورک‌فلو:', 'Workflow:')} ${esc(pick(wf.name, lang))}</span>` : ''}
                      </div>
                    </div>
                    ${canAct ? `<button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-apr-act="toggle-edit">${editDraft ? tr('لغو ویرایش', 'Cancel Edit') : tr('ویرایش خروجی', 'Edit Output')}</button>` : ''}
                  </div>

                  ${apr.status === 'revision_requested' ? `
                    <div class="nv-notice-bar">${tr('ایجنت در حال اعمال اصلاحیه در دفتر سه‌بعدی است... تا چند لحظه دیگر نسخه جدید با مقایسه تغییرات آماده می‌شود.', 'Agent is actively revising this deliverable... v2 diff will arrive shortly.')}</div>
                  ` : ''}

                  ${hasDiff ? `
                    <div class="nv-diff-box">
                      <div class="nv-diff-head">${tr('مقایسه تغییرات نسخه قبلی و اصلاحیه جدید', 'Revision Diff — Previous vs Updated Draft')} (v${(apr.revisionCount || 1) + 1})</div>
                      <div class="nv-diff-grid">
                        <div class="nv-diff-col is-old">
                          <div class="nv-diff-label">${tr('نسخه قبلی', 'Previous Draft')}</div>
                          <pre>${esc(pick(apr.previousOutput, lang))}</pre>
                        </div>
                        <div class="nv-diff-col is-new">
                          <div class="nv-diff-label">${tr('نسخه اصلاح‌شده', 'Revised Draft')}</div>
                          <pre>${esc(pick(apr.output, lang))}</pre>
                        </div>
                      </div>
                    </div>
                  ` : ''}

                  ${editDraft ? `
                    <label class="nv-block-label">${tr('ویرایش خروجی پیش از تأیید', 'Edit Output Before Approval')}
                      <textarea id="apr-edited-output" rows="8">${esc(pick(apr.output, lang))}</textarea>
                    </label>
                  ` : `
                    <div class="nv-section-label">${tr('خروجی پیشنهادی', 'Proposed Deliverable')}</div>
                    <pre class="nv-doc-content">${esc(pick(apr.output, lang))}</pre>
                  `}

                  ${(apr.referencedDocIds || []).length ? `
                    <div class="nv-meta-line" style="margin-top:8px">
                      <span>${tr('اسناد مرجع:', 'Referenced docs:')}</span>
                      ${apr.referencedDocIds.map((did) => {
                        const d = (ws.knowledgeDocs || []).find((x) => x.id === did);
                        return d ? `<span class="nv-chip">${esc(pick(d.title, lang))}</span>` : '';
                      }).join('')}
                    </div>
                  ` : ''}

                  ${canAct ? `
                    <div class="nv-action-bar">
                      <button type="button" class="nv-btn nv-btn-primary" data-apr-act="approve">${tr('تأیید و ادامه ورک‌فلو', 'Approve & Resume')}</button>
                      <button type="button" class="nv-btn nv-btn-warn" data-apr-act="toggle-rev">${tr('درخواست اصلاح', 'Request Revision')}</button>
                      <button type="button" class="nv-btn nv-btn-danger-ghost" data-apr-act="reject">${tr('رد خروجی', 'Reject')}</button>
                    </div>
                  ` : ''}

                  ${showRevForm && canAct ? `
                    <form id="apr-rev-form" class="nv-inline-form nv-subcard">
                      <label class="nv-block-label">${tr('بازخورد و دستور اصلاح برای ایجنت', 'Revision Feedback for Agent')}
                        <textarea name="feedback" rows="3" required placeholder="${tr('مثلاً: شفافیت قیمت و نبود هزینه پنهان بار را در تیتر اول برجسته کن و CTA را کوتاه‌تر کن.', 'e.g. Highlight transparent pricing & zero hidden fees upfront and tighten the CTA.')}">${tr('لطفاً تضمین قیمت شفاف را در تیتر اول اضافه کنید و دکمه اقدام را کوتاه‌تر بنویسید.', 'Please highlight transparent pricing upfront and tighten the launch-week CTA.')}</textarea>
                      </label>
                      <label class="nv-block-label">${tr('ارجاع به کارمند هوش مصنوعی', 'Assign Revision to Agent')}
                        <select name="agentId">
                          ${(ws.agents || []).filter((a) => !a.archived && a.enabled).map((a) => `
                            <option value="${esc(a.id)}" ${a.id === apr.agentId ? 'selected' : ''}>${esc(pick(a.name, lang))} — ${esc(pick(a.jobTitle, lang))}</option>
                          `).join('')}
                        </select>
                      </label>
                      <div class="nv-form-actions">
                        <button type="submit" class="nv-btn nv-btn-warn">${tr('ارسال برای اصلاح توسط ایجنت', 'Send Revision to Agent')}</button>
                        <button type="button" class="nv-btn nv-btn-ghost" data-apr-act="toggle-rev">${tr('انصراف', 'Cancel')}</button>
                      </div>
                    </form>
                  ` : ''}

                  <div class="nv-divider"></div>
                  <h4>${tr('یادداشت‌ها و تاریخچه بررسی', 'Review Thread')}</h4>
                  <div class="nv-thread-list">
                    ${(apr.comments || []).length === 0 ? `<div class="nv-muted">${tr('هنوز یادداشتی ثبت نشده است.', 'No comments yet.')}</div>` : apr.comments.map((c) => `
                      <div class="nv-comment-item">
                        <div class="nv-meta-line"><strong>${esc(pick(c.author, lang))}</strong><span>${formatTime(c.at)}</span></div>
                        <div>${esc(pick(c.text, lang))}</div>
                      </div>
                    `).join('')}
                  </div>
                `;
              })()}
            </section>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-apr-filter]').forEach((b) => {
        b.addEventListener('click', () => { filter = b.dataset.aprFilter; render(); });
      });
      container.querySelectorAll('[data-apr-select]').forEach((b) => {
        b.addEventListener('click', () => { selectApproval(b.dataset.aprSelect); });
      });

      if (apr) {
        const te = container.querySelector('[data-apr-act="toggle-edit"]');
        if (te) te.addEventListener('click', () => { editDraft = !editDraft; render(); });
        container.querySelectorAll('[data-apr-act="toggle-rev"]').forEach((b) => {
          b.addEventListener('click', () => { showRevForm = !showRevForm; render(); });
        });
        const approveBtn = container.querySelector('[data-apr-act="approve"]');
        if (approveBtn) {
          approveBtn.addEventListener('click', () => {
            const editedEl = container.querySelector('#apr-edited-output');
            const editedText = editedEl ? editedEl.value.trim() : null;
            exec.approveApproval(apr.id, tr('تأیید نهایی ثبت شد.', 'Approved for delivery.'), editedText || undefined);
            editDraft = false;
            showRevForm = false;
            onToast(tr('خروجی تأیید شد و اجرای ورک‌فلو ادامه یافت', 'Approved — workflow execution resumed'));
            render();
          });
        }
        const rejectBtn = container.querySelector('[data-apr-act="reject"]');
        if (rejectBtn) {
          rejectBtn.addEventListener('click', () => {
            exec.rejectApproval(apr.id, tr('خروجی توسط بازبین رد شد.', 'Rejected by reviewer.'));
            onToast(tr('خروجی رد شد', 'Output rejected'));
            render();
          });
        }
        const revForm = container.querySelector('#apr-rev-form');
        if (revForm) {
          revForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(revForm);
            const fb = String(fd.get('feedback') || '').trim();
            const agentId = String(fd.get('agentId') || apr.agentId || '');
            showRevForm = false;
            exec.requestRevision(apr.id, fb, agentId);
            onToast(tr('درخواست اصلاح ارسال شد — ایجنت در حال بازنویسی است', 'Revision dispatched — agent is updating the draft'));
            render();
          });
        }
      }
    }

    return { render, selectApproval };
  }

  // =========================================================================
  // 2. EXECUTION HISTORY, TRACING & REPLAY UI
  // =========================================================================
  function createExecutionsUI({ container, store, exec, getLang, onToast, onNavigate, onReplayFrame }) {
    let statusFilter = 'all';
    let search = '';
    let selectedExecId = null;
    let selectedStepIdx = 0;
    let detailTab = 'trace'; // trace | report | compare
    let compareExecId = null;
    let replayCtrl = null;
    let replayExecId = null;

    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function ensureReplay(ex) {
      if (!ex) {
        if (replayCtrl) { replayCtrl.destroy(); replayCtrl = null; replayExecId = null; }
        return null;
      }
      if (replayExecId !== ex.id) {
        if (replayCtrl) replayCtrl.destroy();
        replayCtrl = E.createReplayController(ex);
        replayExecId = ex.id;
        replayCtrl.subscribe((frame) => {
          if (frame.index >= 0) selectedStepIdx = frame.index;
          if (onReplayFrame) onReplayFrame(frame, ex);
          render();
        });
      }
      return replayCtrl;
    }

    function downloadText(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
    }

    function selectExecution(id) {
      selectedExecId = id;
      selectedStepIdx = 0;
      render();
    }

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const all = ws.executions || [];
      const q = search.trim().toLowerCase();
      const filtered = all.filter((e) => {
        if (statusFilter !== 'all' && e.status !== statusFilter) return false;
        if (!q) return true;
        return pick(e.workflowName, lang).toLowerCase().includes(q)
          || String(e.id).toLowerCase().includes(q)
          || pick(e.summary, lang).toLowerCase().includes(q);
      });

      if (!selectedExecId || !all.some((e) => e.id === selectedExecId)) {
        selectedExecId = filtered[0]?.id || all[0]?.id || null;
      }
      const activeExec = all.find((e) => e.id === selectedExecId) || null;
      if (!compareExecId || compareExecId === selectedExecId || !all.some((e) => e.id === compareExecId)) {
        compareExecId = all.find((e) => e.id !== selectedExecId)?.id || null;
      }
      const compExec = all.find((e) => e.id === compareExecId) || null;
      const rc = ensureReplay(activeExec);
      const frame = rc ? rc.getFrame() : null;
      const steps = activeExec?.steps || [];
      const activeStep = steps[selectedStepIdx] || steps[0] || null;
      const live = exec.getLiveState();

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('تاریخچه اجرا، ردیابی و بازپخش', 'Execution History, Tracing & Replay')}</h2>
              <p class="nv-sub">${tr('بازپخش گام‌به‌گام بدون تغییر داده، بررسی ورودی/خروجی هر مرحله و مقایسه دو اجرا', 'Non-destructive step replay, tool call trace inspection, reports & side-by-side comparison')}</p>
            </div>
            <div class="nv-head-actions">
              ${live.status === 'failed' ? `<button type="button" class="nv-btn nv-btn-warn" data-ex-act="retry">${tr('تلاش مجدد گره ناموفق', 'Retry Failed Node')}</button>` : ''}
              <button type="button" class="nv-btn nv-btn-primary" data-ex-act="run-now">${tr('اجرای ورک‌فلو فعال', 'Run Active Workflow')}</button>
            </div>
          </div>

          <div class="nv-split-2">
            <section class="nv-card nv-list-pane">
              <div class="nv-search-row">
                <input type="search" id="ex-search" value="${esc(search)}" placeholder="${tr('جست‌وجوی اجرا...', 'Search executions...')}" />
                <select id="ex-status-filter">
                  <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>${tr('همه وضعیت‌ها', 'All Statuses')}</option>
                  <option value="running" ${statusFilter === 'running' ? 'selected' : ''}>${tr('در حال اجرا', 'Running')}</option>
                  <option value="waiting_approval" ${statusFilter === 'waiting_approval' ? 'selected' : ''}>${tr('منتظر تأیید', 'Waiting Approval')}</option>
                  <option value="completed" ${statusFilter === 'completed' ? 'selected' : ''}>${tr('تکمیل‌شده', 'Completed')}</option>
                  <option value="failed" ${statusFilter === 'failed' ? 'selected' : ''}>${tr('ناموفق', 'Failed')}</option>
                </select>
              </div>
              <div class="nv-doc-list">
                ${filtered.length === 0 ? `<div class="nv-empty-sm">${tr('اجرایی ثبت نشده است.', 'No executions found.')}</div>` : filtered.map((ex) => `
                  <button type="button" class="nv-doc-row ${ex.id === selectedExecId ? 'is-active' : ''}" data-ex-select="${esc(ex.id)}">
                    <div class="nv-doc-row-top">
                      <strong>${esc(pick(ex.workflowName, lang))}</strong>
                      <span class="nv-status-txt is-${esc(ex.status)}">${esc(ex.status)}</span>
                    </div>
                    <div class="nv-meta-line">
                      <span class="nv-num">${((ex.durationMs || 0) / 1000).toFixed(1)}s</span>
                      <span class="nv-num">${(ex.totalTokens || 0).toLocaleString()} tok</span>
                      <span class="nv-num">$${(ex.estimatedCostUsd || 0).toFixed(3)}</span>
                      <span>${(ex.steps || []).length} ${tr('گام', 'steps')}</span>
                    </div>
                  </button>
                `).join('')}
              </div>
            </section>

            <section class="nv-card nv-detail-pane">
              ${!activeExec ? `<div class="nv-empty-sm">${tr('یک اجرا را برای بررسی انتخاب کنید.', 'Select an execution to inspect.')}</div>` : `
                <div class="nv-doc-detail-head">
                  <div>
                    <h3>${esc(pick(activeExec.workflowName, lang))}</h3>
                    <div class="nv-meta-line">
                      <code>${esc(activeExec.id)}</code>
                      <span class="nv-status-txt is-${esc(activeExec.status)}">${esc(activeExec.status)}</span>
                      <span class="nv-num">${((activeExec.durationMs || 0) / 1000).toFixed(1)}s</span>
                      <span class="nv-num">${(activeExec.totalTokens || 0).toLocaleString()} ${tr('توکن', 'tokens')}</span>
                      <span class="nv-num">$${(activeExec.estimatedCostUsd || 0).toFixed(3)}</span>
                    </div>
                  </div>
                  <div class="nv-head-actions">
                    <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-ex-act="export-json">${tr('خروجی JSON', 'Export JSON')}</button>
                    <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-ex-act="export-md">${tr('خروجی MD', 'Export MD')}</button>
                  </div>
                </div>

                ${frame && steps.length > 0 ? `
                  <div class="nv-replay-bar">
                    <div class="nv-replay-controls">
                      <button type="button" class="nv-btn nv-btn-sm nv-btn-primary" data-rp-act="${frame.playing ? 'pause' : 'play'}">${frame.playing ? tr('توقف', 'Pause') : tr('بازپخش', 'Replay')}</button>
                      <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost" data-rp-act="prev">‹ ${tr('قبلی', 'Prev')}</button>
                      <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost" data-rp-act="next">${tr('بعدی', 'Next')} ›</button>
                      <select id="rp-speed" class="nv-select-sm">
                        ${['0.5x', '1x', '2x', '5x'].map((s) => `<option value="${s}" ${frame.speed === s ? 'selected' : ''}>${s}</option>`).join('')}
                      </select>
                      ${steps.some((s) => s.status === 'failed') ? `<button type="button" class="nv-btn nv-btn-sm nv-btn-danger-ghost" data-rp-act="err">${tr('پرش به خطا', 'Jump to Error')}</button>` : ''}
                      <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost" data-rp-act="open-3d">${tr('نمایش در دفتر سه‌بعدی', 'Replay in 3D Office')}</button>
                      <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost" data-rp-act="open-canvas">${tr('نمایش در ورک‌فلو', 'Open Designer')}</button>
                    </div>
                    <div class="nv-replay-scrub">
                      <input type="range" id="rp-range" min="0" max="${Math.max(0, steps.length - 1)}" value="${Math.max(0, frame.index)}" />
                      <span class="nv-num">${frame.index + 1} / ${steps.length}</span>
                    </div>
                  </div>
                ` : ''}

                <div class="nv-tabs-bar">
                  <button type="button" class="nv-tab-btn ${detailTab === 'trace' ? 'is-active' : ''}" data-ex-tab="trace">${tr('تایم‌لاین و گام‌ها', 'Timeline & Trace')}</button>
                  <button type="button" class="nv-tab-btn ${detailTab === 'report' ? 'is-active' : ''}" data-ex-tab="report">${tr('گزارش تولیدشده', 'Generated Report')}</button>
                  <button type="button" class="nv-tab-btn ${detailTab === 'compare' ? 'is-active' : ''}" data-ex-tab="compare">${tr('مقایسه دو اجرا', 'Compare Executions')}</button>
                </div>

                ${detailTab === 'trace' ? `
                  <div class="nv-trace-grid">
                    <div class="nv-step-list">
                      ${steps.map((st, idx) => {
                        const ag = (ws.agents || []).find((a) => a.id === st.agentId);
                        return `
                          <button type="button" class="nv-step-row ${idx === selectedStepIdx ? 'is-active' : ''}" data-ex-step="${idx}">
                            <div class="nv-doc-row-top">
                              <span><strong class="nv-num">#${idx + 1}</strong> ${esc(pick(st.label, lang))}</span>
                              <span class="nv-status-txt is-${esc(st.status)}">${esc(st.status)}</span>
                            </div>
                            <div class="nv-meta-line">
                              <span>${esc(st.nodeType)}</span>
                              ${st.branch && st.branch !== 'main' ? `<span>${esc(st.branch)}</span>` : ''}
                              ${ag ? `<span>${esc(pick(ag.name, lang))}</span>` : ''}
                              <span class="nv-num">${st.durationMs || 0}ms</span>
                              <span class="nv-num">${st.tokens || 0} tok</span>
                            </div>
                          </button>
                        `;
                      }).join('')}
                    </div>

                    <div class="nv-step-inspector">
                      ${!activeStep ? `<div class="nv-muted">${tr('گامی انتخاب نشده است.', 'No step selected.')}</div>` : `
                        <h4>${esc(pick(activeStep.label, lang))}</h4>
                        <div class="nv-meta-line">
                          <span>${tr('نوع گره:', 'Type:')} <code>${esc(activeStep.nodeType)}</code></span>
                          <span>${tr('شاخه:', 'Branch:')} <code>${esc(activeStep.branch || 'main')}</code></span>
                          <span class="nv-num">${activeStep.durationMs || 0}ms</span>
                          <span class="nv-num">$${(activeStep.costUsd || 0).toFixed(3)}</span>
                        </div>
                        ${activeStep.error ? `<div class="nv-err-box">${esc(pick(activeStep.error, lang))}</div>` : ''}
                        <div class="nv-section-label">${tr('ورودی مرحله (Input JSON)', 'Step Input JSON')}</div>
                        <pre class="nv-code-box">${esc(JSON.stringify(activeStep.input || {}, null, 2))}</pre>
                        <div class="nv-section-label">${tr('خروجی مرحله (Output JSON)', 'Step Output JSON')}</div>
                        <pre class="nv-code-box">${esc(JSON.stringify(activeStep.output || {}, null, 2))}</pre>
                      `}
                    </div>
                  </div>
                ` : ''}

                ${detailTab === 'report' ? `
                  <pre class="nv-doc-content">${esc(pick(activeExec.reportMarkdown, lang) || pick(activeExec.summary, lang))}</pre>
                ` : ''}

                ${detailTab === 'compare' ? `
                  <div class="nv-compare-head">
                    <label>${tr('مقایسه با اجرای:', 'Compare against:')}
                      <select id="ex-compare-sel">
                        ${all.filter((e) => e.id !== activeExec.id).map((e) => `
                          <option value="${esc(e.id)}" ${e.id === compareExecId ? 'selected' : ''}>${esc(pick(e.workflowName, lang))} (${esc(e.id)}) — ${esc(e.status)}</option>
                        `).join('')}
                      </select>
                    </label>
                  </div>
                  ${!compExec ? `<div class="nv-empty-sm">${tr('برای مقایسه حداقل دو اجرا لازم است.', 'At least two executions are required to compare.')}</div>` : `
                    <table class="nv-table">
                      <thead>
                        <tr><th>${tr('شاخص', 'Metric')}</th><th>${esc(activeExec.id)}</th><th>${esc(compExec.id)}</th></tr>
                      </thead>
                      <tbody>
                        <tr><td>${tr('وضعیت', 'Status')}</td><td>${esc(activeExec.status)}</td><td>${esc(compExec.status)}</td></tr>
                        <tr><td>${tr('زمان اجرا', 'Duration')}</td><td class="nv-num">${((activeExec.durationMs || 0) / 1000).toFixed(1)}s</td><td class="nv-num">${((compExec.durationMs || 0) / 1000).toFixed(1)}s</td></tr>
                        <tr><td>${tr('تعداد گام‌ها', 'Steps')}</td><td class="nv-num">${(activeExec.steps || []).length}</td><td class="nv-num">${(compExec.steps || []).length}</td></tr>
                        <tr><td>${tr('توکن‌ها', 'Tokens')}</td><td class="nv-num">${(activeExec.totalTokens || 0).toLocaleString()}</td><td class="nv-num">${(compExec.totalTokens || 0).toLocaleString()}</td></tr>
                        <tr><td>${tr('هزینه تخمینی', 'Est. Cost')}</td><td class="nv-num">$${(activeExec.estimatedCostUsd || 0).toFixed(3)}</td><td class="nv-num">$${(compExec.estimatedCostUsd || 0).toFixed(3)}</td></tr>
                      </tbody>
                    </table>
                  `}
                ` : ''}
              `}
            </section>
          </div>
        </div>
      `;

      const sEl = container.querySelector('#ex-search');
      if (sEl) sEl.addEventListener('input', () => { search = sEl.value; render(); });
      const sfEl = container.querySelector('#ex-status-filter');
      if (sfEl) sfEl.addEventListener('change', () => { statusFilter = sfEl.value; render(); });
      container.querySelectorAll('[data-ex-select]').forEach((b) => {
        b.addEventListener('click', () => selectExecution(b.dataset.exSelect));
      });
      container.querySelectorAll('[data-ex-tab]').forEach((b) => {
        b.addEventListener('click', () => { detailTab = b.dataset.exTab; render(); });
      });
      container.querySelectorAll('[data-ex-step]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedStepIdx = Number(b.dataset.exStep) || 0;
          if (rc) rc.seek(selectedStepIdx);
          else render();
        });
      });

      const compSel = container.querySelector('#ex-compare-sel');
      if (compSel) compSel.addEventListener('change', () => { compareExecId = compSel.value; render(); });

      const runNow = container.querySelector('[data-ex-act="run-now"]');
      if (runNow) runNow.addEventListener('click', () => {
        const started = exec.start();
        if (started) { selectedExecId = started.id; onToast(tr('اجرای ورک‌فلو آغاز شد', 'Workflow execution started')); render(); }
      });
      const retryBtn = container.querySelector('[data-ex-act="retry"]');
      if (retryBtn) retryBtn.addEventListener('click', () => {
        exec.retryFailedNode();
        onToast(tr('تلاش مجدد گره ناموفق آغاز شد', 'Retrying failed node'));
        render();
      });

      if (activeExec) {
        const expJson = container.querySelector('[data-ex-act="export-json"]');
        if (expJson) expJson.addEventListener('click', () => {
          downloadText(`${activeExec.id}.json`, JSON.stringify(activeExec, null, 2), 'application/json');
          onToast(tr('فایل JSON ذخیره شد', 'Exported execution JSON'));
        });
        const expMd = container.querySelector('[data-ex-act="export-md"]');
        if (expMd) expMd.addEventListener('click', () => {
          downloadText(`${activeExec.id}.md`, pick(activeExec.reportMarkdown, lang) || pick(activeExec.summary, lang), 'text/markdown');
          onToast(tr('گزارش Markdown ذخیره شد', 'Exported Markdown report'));
        });
      }

      if (rc) {
        const rangeEl = container.querySelector('#rp-range');
        if (rangeEl) rangeEl.addEventListener('input', () => rc.seek(Number(rangeEl.value)));
        const spEl = container.querySelector('#rp-speed');
        if (spEl) spEl.addEventListener('change', () => rc.setSpeed(spEl.value));
        container.querySelectorAll('[data-rp-act]').forEach((b) => {
          b.addEventListener('click', () => {
            const act = b.dataset.rpAct;
            if (act === 'play') rc.play();
            else if (act === 'pause') rc.pause();
            else if (act === 'prev') rc.prev();
            else if (act === 'next') rc.next();
            else if (act === 'err') rc.jumpToError();
            else if (act === 'open-3d') {
              if (onReplayFrame) onReplayFrame(rc.getFrame(), activeExec);
              rc.play();
              if (onNavigate) onNavigate('studio3d');
            } else if (act === 'open-canvas') {
              if (activeExec?.workflowId) store.setActiveWorkflow(activeExec.workflowId);
              if (onNavigate) onNavigate('canvas');
            }
          });
        });
      }
    }

    return { render, selectExecution };
  }

  // =========================================================================
  // 3. ANALYTICS & OBSERVABILITY DASHBOARD (7 SVG CHARTS + 15 KPIS)
  // =========================================================================
  function createAnalyticsUI({ container, store, getLang, onNavigate }) {
    let range = '30d';
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function renderLineChart(series, key, color, height) {
      const w = 360;
      const h = height || 140;
      const pad = 22;
      const maxVal = Math.max(1, ...series.map((s) => Number(s[key]) || 0));
      const stepX = series.length > 1 ? (w - pad * 2) / (series.length - 1) : 0;
      const pts = series.map((s, i) => {
        const x = pad + i * stepX;
        const y = h - pad - ((Number(s[key]) || 0) / maxVal) * (h - pad * 2);
        return { x: Math.round(x), y: Math.round(y), label: s.label, val: s[key] };
      });
      const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
      const area = `${pad},${h - pad} ${poly} ${pts[pts.length - 1]?.x || pad},${h - pad}`;
      return `
        <svg viewBox="0 0 ${w} ${h}" class="nv-svg-chart" role="img">
          <polygon points="${area}" fill="${color}" fill-opacity="0.14" />
          <polyline points="${poly}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
          ${pts.map((p) => `
            <circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${color}" />
            <text x="${p.x}" y="${h - 5}" text-anchor="middle" class="nv-svg-lbl">${esc(p.label)}</text>
          `).join('')}
        </svg>
      `;
    }

    function renderBarRows(rows, maxVal, fmt, clickAttr) {
      const top = Math.max(1, maxVal);
      return `
        <div class="nv-bar-list">
          ${rows.map((r) => {
            const pct = Math.max(4, Math.min(100, Math.round((r.value / top) * 100)));
            return `
              <button type="button" class="nv-bar-row" ${clickAttr ? `${clickAttr}="${esc(r.id)}"` : ''}>
                <div class="nv-bar-head"><span>${esc(r.label)}</span><strong class="nv-num">${esc(fmt(r.value))}</strong></div>
                <div class="nv-bar-track"><div class="nv-bar-fill" style="width:${pct}%;background:${esc(r.color || '#0d9488')}"></div></div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    function render() {
      const lang = getLang();
      const a = store.computeAnalytics();
      const rangeMult = range === '7d' ? 0.35 : range === '30d' ? 1 : 1.45;
      const trendSeries = a.executionTrend.map((d) => ({ label: d.label, total: Math.max(1, Math.round(d.total * rangeMult)) }));
      const tokenSeries = a.tokenSeries.map((d) => ({ label: d.label, tokens: Math.round(d.tokens * rangeMult) }));

      const kpis = [
        [tr('کل اجراها', 'Total Executions'), a.totalExecutions, 'executions'],
        [tr('اجراهای فعال', 'Active Executions'), a.activeExecutions, 'executions'],
        [tr('نرخ موفقیت', 'Success Rate'), `${a.successRate}%`, 'executions'],
        [tr('نرخ خطا', 'Failure Rate'), `${a.failedRate}%`, 'executions'],
        [tr('میانگین زمان', 'Avg Duration'), `${a.avgDurationSec}s`, 'executions'],
        [tr('کل توکن‌ها', 'Total Tokens'), a.totalTokens.toLocaleString(), 'analytics'],
        [tr('هزینه تخمینی', 'Estimated Cost'), `$${a.estimatedCostUsd.toFixed(2)}`, 'analytics'],
        [tr('کارمندان فعال', 'Active Agents'), a.activeAgents, 'employees'],
        [tr('کارمندان مشغول', 'Busy Agents'), a.busyAgents, 'employees'],
        [tr('تأییدهای باز', 'Pending Approvals'), a.pendingApprovals, 'approvals'],
        [tr('تسک‌های تکمیل‌شده', 'Tasks Completed'), a.tasksCompleted, 'tasks'],
        [tr('تسک‌های معوق', 'Overdue Tasks'), a.tasksOverdue, 'tasks'],
        [tr('فراخوانی ابزارها', 'Tool Calls'), a.toolCallsTotal.toLocaleString(), 'tools'],
        [tr('بهره‌وری اتاق‌ها', 'Room Utilization'), `${a.roomUtilizationPct}%`, 'studio3d'],
        [tr('ورک‌فلوهای فعال', 'Active Workflows'), a.activeWorkflows, 'canvas'],
      ];

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('تحلیل و رصد عملکرد', 'Analytics & Observability')}</h2>
              <p class="nv-sub">${tr('تمامی هزینه‌ها و مصرف توکن بر اساس مدل‌های شبیه‌سازی‌شده محاسبه می‌شوند (تخمین نمایشی)', 'All token counts and USD costs are deterministic local Demo Estimates synced live with workspace state')}</p>
            </div>
            <div class="nv-head-actions">
              <span class="nv-demo-tag">${tr('تخمین نمایشی', 'Demo Estimates')}</span>
              <div class="nv-seg">
                ${['7d', '30d', 'all'].map((r) => `
                  <button type="button" class="${range === r ? 'is-active' : ''}" data-an-range="${r}">${r === 'all' ? tr('همه', 'All') : r}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="nv-kpi-grid-5">
            ${kpis.map(([lbl, val, nav]) => `
              <button type="button" class="nv-kpi-card" data-an-nav="${nav}">
                <span class="nv-kpi-lbl">${lbl}</span>
                <strong class="nv-kpi-val nv-num">${esc(val)}</strong>
              </button>
            `).join('')}
          </div>

          <div class="nv-grid-2">
            <article class="nv-card">
              <h4>${tr('۱. روند اجرای ورک‌فلوها', '1. Execution Trend')}</h4>
              ${renderLineChart(trendSeries, 'total', '#2dd4bf', 150)}
            </article>
            <article class="nv-card">
              <h4>${tr('۲. مصرف توکن در طول زمان', '2. Token Usage Over Time')}</h4>
              ${renderLineChart(tokenSeries, 'tokens', '#6366f1', 150)}
            </article>
            <article class="nv-card">
              <h4>${tr('۳. تفکیک هزینه تخمینی بر اساس اتاق', '3. Cost Breakdown by Room')}</h4>
              ${renderBarRows(
                a.costByRoom.map((r) => ({ id: r.roomId, label: pick(r.title, lang), value: r.cost, color: r.color })),
                Math.max(1, ...a.costByRoom.map((r) => r.cost)),
                (v) => `$${Number(v).toFixed(2)}`,
                'data-an-room'
              )}
            </article>
            <article class="nv-card">
              <h4>${tr('۴. جدول برترین کارمندان هوش مصنوعی', '4. Agent Performance Leaderboard')}</h4>
              ${renderBarRows(
                a.agentLeaderboard.slice(0, 6).map((ag) => ({ id: ag.agentId, label: `${pick(ag.name, lang)} (${ag.successRate}%)`, value: ag.tasksCompleted, color: '#0ea5e9' })),
                Math.max(1, ...a.agentLeaderboard.map((ag) => ag.tasksCompleted)),
                (v) => `${v} ${tr('تسک', 'tasks')}`,
                'data-an-agent'
              )}
            </article>
            <article class="nv-card">
              <h4>${tr('۵. نرخ موفقیت ورک‌فلوها', '5. Workflow Success Rate')}</h4>
              ${renderBarRows(
                a.workflowRates.map((w) => ({ id: w.workflowId, label: `${pick(w.name, lang)} (${w.total})`, value: w.successRate, color: '#10b981' })),
                100,
                (v) => `${v}%`,
                'data-an-wf'
              )}
            </article>
            <article class="nv-card">
              <h4>${tr('۶. توزیع وضعیت تسک‌ها', '6. Task Distribution')}</h4>
              ${renderBarRows(
                a.taskDistribution.map((t) => ({ id: t.id, label: lang === 'en' ? t.en : t.fa, value: t.count, color: t.color })),
                Math.max(1, ...a.taskDistribution.map((t) => t.count)),
                (v) => `${v}`,
                'data-an-task'
              )}
            </article>
          </div>

          <article class="nv-card">
            <h4>${tr('۷. بهره‌وری و اشغال ظرفیت اتاق‌ها', '7. Room Utilization')}</h4>
            ${renderBarRows(
              a.roomUtilization.map((r) => ({ id: r.roomId, label: `${pick(r.title, lang)} — ${r.tokens.toLocaleString()} tok`, value: r.utilization, color: r.color })),
              100,
              (v) => `${v}%`,
              'data-an-room'
            )}
          </article>
        </div>
      `;

      container.querySelectorAll('[data-an-range]').forEach((b) => {
        b.addEventListener('click', () => { range = b.dataset.anRange; render(); });
      });
      container.querySelectorAll('[data-an-nav]').forEach((b) => {
        b.addEventListener('click', () => { if (onNavigate && b.dataset.anNav !== 'analytics') onNavigate(b.dataset.anNav); });
      });
      container.querySelectorAll('[data-an-room]').forEach((b) => {
        b.addEventListener('click', () => { if (onNavigate) onNavigate('studio3d'); });
      });
      container.querySelectorAll('[data-an-agent]').forEach((b) => {
        b.addEventListener('click', () => { if (onNavigate) onNavigate('employees'); });
      });
      container.querySelectorAll('[data-an-wf]').forEach((b) => {
        b.addEventListener('click', () => {
          store.setActiveWorkflow(b.dataset.anWf);
          if (onNavigate) onNavigate('canvas');
        });
      });
      container.querySelectorAll('[data-an-task]').forEach((b) => {
        b.addEventListener('click', () => { if (onNavigate) onNavigate('tasks'); });
      });
    }

    return { render };
  }

  root.NovaMonitoringUI = {
    createApprovalsUI,
    createExecutionsUI,
    createAnalyticsUI,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
