(function (root) {
  'use strict';

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function createWorkflowDesignerUI({ container, store, exec, getLang, onToast, onOpenApproval, onOpenExecution }) {
    const D = root.NovaData;
    const E = root.NovaExecutionEngine;
    const { L, pick, uid, clone } = D;

    let selectedIds = new Set();
    let connectFromId = null;
    let clipboard = null;
    let undoStack = [];
    let redoStack = [];
    let zoom = 0.85;
    let panX = 36;
    let panY = 24;
    let snapToGrid = true;
    let libraryQuery = '';
    let collapsedNodes = new Set();
    let showVersions = false;
    let showValidation = false;
    let dragState = null;
    let panState = null;
    let replayOverlay = null; // { activeNodeIds, completedNodeIds, failedNodeIds }

    function isEn() { return getLang() === 'en'; }
    function tr(fa, en) { return isEn() ? en : fa; }

    function pushUndo(wf) {
      undoStack.push(clone({ nodes: wf.nodes, edges: wf.edges, groups: wf.groups || [], comments: wf.comments || [] }));
      if (undoStack.length > 35) undoStack.shift();
      redoStack = [];
    }

    function applyUndo() {
      const wf = store.getActiveWorkflow();
      if (!wf || !undoStack.length) return;
      redoStack.push(clone({ nodes: wf.nodes, edges: wf.edges, groups: wf.groups || [], comments: wf.comments || [] }));
      const prev = undoStack.pop();
      store.updateWorkflow(wf.id, (w) => {
        w.nodes = prev.nodes;
        w.edges = prev.edges;
        w.groups = prev.groups;
        w.comments = prev.comments;
      });
      onToast?.(tr('بازگردانی شد (Undo)', 'Undone'));
    }

    function applyRedo() {
      const wf = store.getActiveWorkflow();
      if (!wf || !redoStack.length) return;
      undoStack.push(clone({ nodes: wf.nodes, edges: wf.edges, groups: wf.groups || [], comments: wf.comments || [] }));
      const next = redoStack.pop();
      store.updateWorkflow(wf.id, (w) => {
        w.nodes = next.nodes;
        w.edges = next.edges;
        w.groups = next.groups;
        w.comments = next.comments;
      });
      onToast?.(tr('تکرار شد (Redo)', 'Redone'));
    }

    function fitToScreen() {
      const wf = store.getActiveWorkflow();
      const stage = container.querySelector('.wfd-stage');
      if (!wf || !wf.nodes.length || !stage) return;
      const xs = wf.nodes.map((n) => n.x);
      const ys = wf.nodes.map((n) => n.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs) + 210;
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys) + 96;
      const sw = Math.max(stage.clientWidth || 780, 320);
      const sh = Math.max(stage.clientHeight || 480, 260);
      const z = Math.max(0.42, Math.min(1.05, Math.min((sw - 64) / Math.max(240, maxX - minX), (sh - 64) / Math.max(200, maxY - minY))));
      zoom = Number(z.toFixed(2));
      panX = Math.round(32 - minX * zoom);
      panY = Math.round((sh - (maxY - minY) * zoom) / 2 - minY * zoom);
      updateTransformOnly();
    }

    function autoLayout() {
      const wf = store.getActiveWorkflow();
      if (!wf || !wf.nodes.length) return;
      pushUndo(wf);
      // Topological level assignment for clean left-to-right flow
      const indeg = new Map(wf.nodes.map((n) => [n.id, 0]));
      const adj = new Map(wf.nodes.map((n) => [n.id, []]));
      (wf.edges || []).forEach((e) => {
        if (adj.has(e.from) && indeg.has(e.to)) {
          adj.get(e.from).push(e.to);
          indeg.set(e.to, indeg.get(e.to) + 1);
        }
      });
      const level = new Map();
      const q = [];
      wf.nodes.forEach((n) => { if (indeg.get(n.id) === 0 || n.type === 'start') { level.set(n.id, 0); q.push(n.id); } });
      while (q.length) {
        const cur = q.shift();
        const lv = level.get(cur) || 0;
        (adj.get(cur) || []).forEach((nxt) => {
          if ((level.get(nxt) ?? -1) < lv + 1) {
            level.set(nxt, Math.min(18, lv + 1));
            q.push(nxt);
          }
        });
      }
      const cols = new Map();
      wf.nodes.forEach((n) => {
        const col = level.get(n.id) ?? 1;
        if (!cols.has(col)) cols.set(col, []);
        cols.get(col).push(n);
      });
      store.updateWorkflow(wf.id, (w) => {
        cols.forEach((list, col) => {
          list.forEach((nd, row) => {
            nd.x = 60 + col * 240;
            nd.y = 70 + row * 140;
          });
        });
      });
      setTimeout(fitToScreen, 20);
      onToast?.(tr('چیدمان خودکار اعمال شد', 'Auto layout applied'));
    }

    function addNodeOfType(type, atX, atY) {
      const wf = store.getActiveWorkflow();
      const ws = store.getActiveWorkspace();
      if (!wf || !ws) return;
      const spec = D.NODE_TYPE_CATALOG.find((n) => n.type === type) || D.NODE_TYPE_CATALOG[0];
      pushUndo(wf);
      const maxX = wf.nodes.length ? Math.max(...wf.nodes.map((n) => n.x)) : 40;
      const x = Number.isFinite(atX) ? atX : Math.round((maxX + 180) / 20) * 20;
      const y = Number.isFinite(atY) ? atY : 160 + ((wf.nodes.length * 40) % 180);
      const defAgent = ws.agents.find((a) => a.enabled && !a.archived);
      const defRoom = ws.rooms[0];
      const defTool = ws.tools.find((t) => t.enabled);
      const node = {
        id: uid('n'),
        type: spec.type,
        x, y,
        label: L(spec.fa, spec.en),
        roomId: ['room', 'agent', 'tool', 'human_approval', 'knowledge_retrieval', 'output'].includes(type) ? (defRoom?.id || null) : null,
        agentId: ['agent', 'human_approval', 'output'].includes(type) ? (defAgent?.id || null) : null,
        toolId: ['tool', 'knowledge_retrieval'].includes(type) ? (defTool?.id || null) : null,
        config: type === 'loop' ? { maxIterations: 3 } : type === 'condition' ? { expression: 'score >= 80' } : { timeoutMs: 25000, retryCount: 2 },
      };
      store.updateWorkflow(wf.id, (w) => {
        w.nodes.push(node);
        // Auto-link from single selected node for effortless flow authoring
        if (selectedIds.size === 1) {
          const fromId = Array.from(selectedIds)[0];
          if (w.nodes.some((n) => n.id === fromId)) {
            w.edges.push({ id: uid('e'), from: fromId, to: node.id, label: L('', '') });
          }
        }
      });
      selectedIds = new Set([node.id]);
      render();
      onToast?.(tr(`گره «${spec.fa}» اضافه شد`, `Added "${spec.en}" node`));
    }

    function deleteSelected() {
      const wf = store.getActiveWorkflow();
      if (!wf || !selectedIds.size) return;
      pushUndo(wf);
      store.updateWorkflow(wf.id, (w) => {
        w.nodes = w.nodes.filter((n) => !selectedIds.has(n.id));
        w.edges = w.edges.filter((e) => !selectedIds.has(e.from) && !selectedIds.has(e.to));
      });
      selectedIds.clear();
      render();
    }

    function duplicateSelected() {
      const wf = store.getActiveWorkflow();
      if (!wf || !selectedIds.size) return;
      pushUndo(wf);
      const newIds = new Set();
      store.updateWorkflow(wf.id, (w) => {
        w.nodes.filter((n) => selectedIds.has(n.id)).forEach((n) => {
          const copy = clone(n);
          copy.id = uid('n');
          copy.x += 40;
          copy.y += 40;
          w.nodes.push(copy);
          newIds.add(copy.id);
        });
      });
      selectedIds = newIds;
      render();
    }

    function copySelected() {
      const wf = store.getActiveWorkflow();
      if (!wf || !selectedIds.size) return;
      clipboard = clone(wf.nodes.filter((n) => selectedIds.has(n.id)));
      onToast?.(tr(`${clipboard.length} گره کپی شد`, `Copied ${clipboard.length} node(s)`));
    }

    function pasteClipboard() {
      const wf = store.getActiveWorkflow();
      if (!wf || !clipboard || !clipboard.length) return;
      pushUndo(wf);
      const newIds = new Set();
      store.updateWorkflow(wf.id, (w) => {
        clipboard.forEach((n) => {
          const c = clone(n);
          c.id = uid('n');
          c.x += 60;
          c.y += 60;
          w.nodes.push(c);
          newIds.add(c.id);
        });
      });
      selectedIds = newIds;
      render();
    }

    function addGroupFromSelection() {
      const wf = store.getActiveWorkflow();
      if (!wf) return;
      const targets = wf.nodes.filter((n) => selectedIds.has(n.id));
      const list = targets.length ? targets : wf.nodes.slice(0, 2);
      if (!list.length) return;
      pushUndo(wf);
      const minX = Math.min(...list.map((n) => n.x)) - 22;
      const minY = Math.min(...list.map((n) => n.y)) - 34;
      const maxX = Math.max(...list.map((n) => n.x)) + 225;
      const maxY = Math.max(...list.map((n) => n.y)) + 115;
      store.updateWorkflow(wf.id, (w) => {
        w.groups = w.groups || [];
        w.groups.push({ id: uid('grp'), label: L('گروه مراحل', 'Stage Group'), x: minX, y: minY, width: maxX - minX, height: maxY - minY, color: 'rgba(13,148,136,0.10)' });
      });
      render();
    }

    function addNote() {
      const wf = store.getActiveWorkflow();
      if (!wf) return;
      pushUndo(wf);
      store.updateWorkflow(wf.id, (w) => {
        w.comments = w.comments || [];
        w.comments.push({ id: uid('cmt'), x: 180 + w.comments.length * 40, y: 40, text: L('یادداشت تیمی: پیش از اجرا ورودی‌ها را بررسی کنید.', 'Team note: verify input mappings before running.') });
      });
      render();
    }

    function updateTransformOnly() {
      const world = container.querySelector('.wfd-world');
      if (world) world.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
      const zLbl = container.querySelector('[data-wfd-zoom-label]');
      if (zLbl) zLbl.textContent = `${Math.round(zoom * 100)}%`;
    }

    function renderEdgesSvg(wf, live) {
      const nodeMap = new Map(wf.nodes.map((n) => [n.id, n]));
      const activeEdges = new Set(live.activeEdgeIds || []);
      const completed = new Set(replayOverlay?.completedNodeIds || live.completedNodeIds || []);
      return (wf.edges || []).map((e) => {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) return '';
        const x1 = a.x + 196;
        const y1 = a.y + 42;
        const x2 = b.x;
        const y2 = b.y + 42;
        const dx = Math.max(48, Math.abs(x2 - x1) * 0.48);
        const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        const isActive = activeEdges.has(e.id) || (completed.has(e.from) && (live.activeNodeIds || []).includes(e.to));
        const isDone = completed.has(e.from) && completed.has(e.to);
        const stroke = e.isErrorEdge ? '#ef4444' : isActive ? '#3b82f6' : isDone ? '#10b981' : 'rgba(148,163,184,0.45)';
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const lbl = pick(e.label, getLang());
        return `
          <g class="wfd-edge ${isActive ? 'is-active' : ''}" data-edge-id="${esc(e.id)}">
            <path d="${path}" fill="none" stroke="${stroke}" stroke-width="${isActive ? 3 : 2}" ${e.isErrorEdge ? 'stroke-dasharray="5 4"' : ''} />
            <circle cx="${x2 - 3}" cy="${y2}" r="3.5" fill="${stroke}" />
            ${lbl ? `<rect x="${mx - 34}" y="${my - 11}" width="68" height="20" rx="4" fill="var(--bg-elevated)" stroke="var(--border)" /><text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10" fill="var(--ink-muted)">${esc(lbl.slice(0, 12))}</text>` : ''}
          </g>
        `;
      }).join('');
    }

    function renderMiniMap(wf, live) {
      if (!wf.nodes.length) return '';
      const minX = Math.min(...wf.nodes.map((n) => n.x)) - 40;
      const maxX = Math.max(...wf.nodes.map((n) => n.x)) + 240;
      const minY = Math.min(...wf.nodes.map((n) => n.y)) - 40;
      const maxY = Math.max(...wf.nodes.map((n) => n.y)) + 140;
      const w = Math.max(300, maxX - minX);
      const h = Math.max(200, maxY - minY);
      const activeSet = new Set(replayOverlay?.activeNodeIds || live.activeNodeIds || []);
      const doneSet = new Set(replayOverlay?.completedNodeIds || live.completedNodeIds || []);
      return `
        <svg class="wfd-minimap-svg" viewBox="${minX} ${minY} ${w} ${h}" preserveAspectRatio="xMidYMid meet">
          ${(wf.edges || []).map((e) => {
            const a = wf.nodes.find((n) => n.id === e.from);
            const b = wf.nodes.find((n) => n.id === e.to);
            if (!a || !b) return '';
            return `<line x1="${a.x + 95}" y1="${a.y + 40}" x2="${b.x + 95}" y2="${b.y + 40}" stroke="rgba(148,163,184,0.45)" stroke-width="10" />`;
          }).join('')}
          ${wf.nodes.map((n) => {
            const fill = activeSet.has(n.id) ? '#3b82f6' : doneSet.has(n.id) ? '#10b981' : selectedIds.has(n.id) ? '#2dd4bf' : '#64748b';
            return `<rect x="${n.x}" y="${n.y}" width="190" height="72" rx="14" fill="${fill}" opacity="0.88" />`;
          }).join('')}
        </svg>
      `;
    }

    function renderInspector(wf, ws) {
      const selList = wf.nodes.filter((n) => selectedIds.has(n.id));
      if (selList.length !== 1) {
        const val = E.validateWorkflow(wf, ws);
        return `
          <div class="wfd-insp-empty">
            <div class="wfd-insp-title">${tr('بازرس گره و ورک‌فلو', 'Node & Workflow Inspector')}</div>
            <p class="muted-text">${tr('یک گره را روی بوم انتخاب کنید تا ورودی‌ها، ایجنت، ابزار، خطایابی و تنظیمات آن را ویرایش کنید.', 'Select any node on the canvas to configure inputs, agent, tools, retries and conditions.')}</p>
            <div class="wfd-summary-grid">
              <div><span class="meta-k">${tr('گره‌ها', 'Nodes')}</span><strong class="tabular">${wf.nodes.length}</strong></div>
              <div><span class="meta-k">${tr('اتصال‌ها', 'Edges')}</span><strong class="tabular">${wf.edges.length}</strong></div>
              <div><span class="meta-k">${tr('نسخه‌ها', 'Versions')}</span><strong class="tabular">${(wf.versions || []).length}</strong></div>
              <div><span class="meta-k">${tr('اعتبارسنجی', 'Health')}</span><strong style="color:${val.valid ? 'var(--ok)' : 'var(--danger)'}">${val.valid ? tr('سالم', 'Valid') : `${val.errors.length} ${tr('خطا', 'err')}`}</strong></div>
            </div>
            <div class="wfd-help-keys">
              <div><code>Del</code> ${tr('حذف انتخاب‌شده', 'Delete selected')}</div>
              <div><code>Ctrl+Z / Y</code> ${tr('بازگردانی / تکرار', 'Undo / Redo')}</div>
              <div><code>Ctrl+C / V</code> ${tr('کپی / چسباندن', 'Copy / Paste')}</div>
            </div>
          </div>
        `;
      }

      const nd = selList[0];
      const spec = D.NODE_TYPE_CATALOG.find((c) => c.type === nd.type) || D.NODE_TYPE_CATALOG[0];
      const outEdges = (wf.edges || []).filter((e) => e.from === nd.id);
      return `
        <div class="wfd-insp-body">
          <div class="wfd-insp-head">
            <span class="wfd-type-dot" style="background:${spec.color}"></span>
            <div>
              <div class="wfd-insp-title">${esc(pick(nd.label, getLang()))}</div>
              <div class="meta-k">${esc(isEn() ? spec.en : spec.fa)} · <code>${esc(nd.id)}</code></div>
            </div>
          </div>

          <div class="field">
            <label>${tr('عنوان گره', 'Node Label')}</label>
            <input class="input" data-wfd-prop="label" value="${esc(pick(nd.label, getLang()))}" />
          </div>

          <div class="field">
            <label>${tr('اتاق مرتبط', 'Assigned Room')}</label>
            <select class="select" data-wfd-prop="roomId">
              <option value="">${tr('— بدون اتاق —', '— None —')}</option>
              ${ws.rooms.map((r) => `<option value="${esc(r.id)}" ${nd.roomId === r.id ? 'selected' : ''}>${esc(pick(r.title, getLang()))}</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label>${tr('کارمند هوش مصنوعی', 'Assigned Agent')}</label>
            <select class="select" data-wfd-prop="agentId">
              <option value="">${tr('— خودکار از اتاق —', '— Auto from room —')}</option>
              ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="${esc(a.id)}" ${nd.agentId === a.id ? 'selected' : ''}>${esc(pick(a.name, getLang()))} (${esc(pick(a.jobTitle, getLang()))})</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label>${tr('ابزار متصل', 'Assigned Tool')}</label>
            <select class="select" data-wfd-prop="toolId">
              <option value="">${tr('— بدون ابزار —', '— None —')}</option>
              ${ws.tools.map((t) => `<option value="${esc(t.id)}" ${nd.toolId === t.id ? 'selected' : ''}>${esc(pick(t.name, getLang()))}</option>`).join('')}
            </select>
          </div>

          ${nd.type === 'condition' || nd.type === 'switch' ? `
            <div class="field">
              <label>${tr('عبارت شرطی', 'Condition Expression')}</label>
              <input class="input mono" data-wfd-cfg="expression" value="${esc(nd.config?.expression || 'impactScore >= 80')}" />
            </div>
          ` : ''}

          ${nd.type === 'loop' ? `
            <div class="field">
              <label>${tr('سقف تکرار حلقه', 'Max Loop Iterations')}</label>
              <input class="input tabular" type="number" min="1" max="20" data-wfd-cfg="maxIterations" value="${esc(nd.config?.maxIterations || 3)}" />
            </div>
          ` : ''}

          ${nd.type === 'human_approval' ? `
            <div class="field">
              <label>${tr('تأییدکننده مسئول', 'Required Reviewer')}</label>
              <input class="input" data-wfd-cfg="reviewer" value="${esc(nd.config?.reviewer || 'Product Lead')}" />
            </div>
          ` : ''}

          <div class="dialog-two-col">
            <div class="field">
              <label>${tr('تایم‌اوت (ms)', 'Timeout (ms)')}</label>
              <input class="input tabular" type="number" step="1000" data-wfd-cfg="timeoutMs" value="${esc(nd.config?.timeoutMs || 25000)}" />
            </div>
            <div class="field">
              <label>${tr('تعداد تلاش مجدد', 'Retry Policy')}</label>
              <input class="input tabular" type="number" min="0" max="5" data-wfd-cfg="retryCount" value="${esc(nd.config?.retryCount ?? 2)}" />
            </div>
          </div>

          <div class="field">
            <label>${tr('نگاشت ورودی / متغیرها (JSON)', 'Input Mapping / Schema (JSON)')}</label>
            <textarea class="textarea mono" rows="3" data-wfd-cfg="inputMappingJson">${esc(JSON.stringify(nd.config?.inputMapping || { source: '{{prev.output}}' }, null, 2))}</textarea>
          </div>

          <div class="wfd-insp-edges">
            <div class="meta-k" style="margin-bottom:6px;">${tr('اتصال‌های خروجی', 'Outgoing Connections')} (${outEdges.length})</div>
            ${outEdges.length ? outEdges.map((e) => {
              const target = wf.nodes.find((n) => n.id === e.to);
              return `
                <div class="wfd-edge-row">
                  <span>→ ${esc(target ? pick(target.label, getLang()) : e.to)}</span>
                  <input class="input input-xs" data-wfd-edge-label="${esc(e.id)}" value="${esc(pick(e.label, getLang()))}" placeholder="${tr('برچسب', 'Label')}" />
                  <button type="button" class="btn-ghost btn-xs" data-wfd-del-edge="${esc(e.id)}">×</button>
                </div>
              `;
            }).join('') : `<div class="muted-text" style="font-size:12px;">${tr('از دکمه «اتصال» روی گره برای وصل به گره بعدی استفاده کنید.', 'Use Connect on a node to wire to the next step.')}</div>`}
          </div>

          <div class="wfd-insp-actions">
            <button type="button" class="btn-secondary btn-sm" data-wfd-act="run-node">${tr('اجرای همین گره', 'Run Node')}</button>
            <button type="button" class="btn-secondary btn-sm" data-wfd-act="continue-from">${tr('ادامه از اینجا', 'Continue Here')}</button>
            <button type="button" class="btn-ghost btn-sm" style="color:var(--danger);" data-wfd-act="delete">${tr('حذف گره', 'Delete')}</button>
          </div>
        </div>
      `;
    }

    function render() {
      const ws = store.getActiveWorkspace();
      const wf = store.getActiveWorkflow(ws);
      if (!ws || !wf) {
        container.innerHTML = `<div class="empty-box">${tr('ورک‌فلویی یافت نشد.', 'No workflow selected.')}</div>`;
        return;
      }
      const live = exec.getLiveState();
      const prefs = store.getState().preferences;
      const val = E.validateWorkflow(wf, ws);
      const activeSet = new Set(replayOverlay?.activeNodeIds || live.activeNodeIds || []);
      const doneSet = new Set(replayOverlay?.completedNodeIds || live.completedNodeIds || []);
      const failSet = new Set(replayOverlay?.failedNodeIds || live.failedNodeIds || []);
      const pausedSet = new Set(live.pausedNodeIds || []);
      const lang = getLang();

      const filteredLib = D.NODE_TYPE_CATALOG.filter((n) => {
        if (!libraryQuery.trim()) return true;
        const q = libraryQuery.toLowerCase();
        return n.fa.toLowerCase().includes(q) || n.en.toLowerCase().includes(q) || n.type.includes(q);
      });

      container.innerHTML = `
        <div class="wfd-shell">
          <!-- Top Execution & Toolbar Ribbon -->
          <div class="wfd-toolbar">
            <div class="wfd-toolbar-group">
              <select class="select select-sm" data-wfd-switch-wf aria-label="${tr('انتخاب ورک‌فلو', 'Select workflow')}">
                ${ws.workflows.map((w) => `<option value="${esc(w.id)}" ${w.id === wf.id ? 'selected' : ''}>${esc(pick(w.name, lang))}</option>`).join('')}
              </select>
              <button type="button" class="btn-secondary btn-sm" data-wfd-act="new-wf">+ ${tr('ورک‌فلو جدید', 'New Workflow')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="undo" ${undoStack.length ? '' : 'disabled'} title="Ctrl+Z">${tr('بازگردانی', 'Undo')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="redo" ${redoStack.length ? '' : 'disabled'} title="Ctrl+Y">${tr('تکرار', 'Redo')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="autolayout">${tr('چیدمان خودکار', 'Auto Layout')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="fit">${tr('جاگذاری کامل', 'Fit')}</button>
              <button type="button" class="btn-ghost btn-sm ${snapToGrid ? 'is-on' : ''}" data-wfd-act="snap">${tr('چسبیدن به شبکه', 'Snap')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="group">${tr('گروه‌بندی', 'Group')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="note">${tr('یادداشت', 'Note')}</button>
              <button type="button" class="btn-ghost btn-sm" data-wfd-act="toggle-versions">${tr('نسخه‌ها', 'Versions')} (${(wf.versions || []).length})</button>
              <button type="button" class="btn-ghost btn-sm ${!val.valid ? 'has-err' : ''}" data-wfd-act="toggle-validation">
                ${val.valid ? tr('اعتبارسنجی: سالم', 'Valid') : `${tr('خطاها', 'Issues')}: ${val.errors.length + val.warnings.length}`}
              </button>
            </div>

            <div class="wfd-toolbar-group wfd-exec-controls">
              <select class="select select-sm" data-wfd-scenario title="${tr('سناریوی شبیه‌سازی', 'Demo Scenario')}">
                ${E.DEMO_SCENARIOS.map((sc) => `<option value="${sc.id}" ${prefs.demoScenario === sc.id ? 'selected' : ''}>${esc(isEn() ? sc.en : sc.fa)}</option>`).join('')}
              </select>
              <select class="select select-sm" data-wfd-speed title="${tr('سرعت اجرا', 'Speed')}">
                ${Object.keys(E.SPEED_MULTIPLIERS).map((sp) => `<option value="${sp}" ${prefs.simSpeed === sp ? 'selected' : ''}>${sp}</option>`).join('')}
              </select>
              ${live.status === 'running'
                ? `<button type="button" class="btn-secondary btn-sm" data-wfd-act="pause">${tr('مکث', 'Pause')}</button>`
                : live.status === 'paused'
                  ? `<button type="button" class="btn-primary btn-sm" data-wfd-act="resume">${tr('ادامه', 'Resume')}</button>`
                  : `<button type="button" class="btn-primary btn-sm" data-wfd-act="run">${tr('اجرا', 'Run')}</button>`
              }
              <button type="button" class="btn-secondary btn-sm" data-wfd-act="step">${tr('گام‌به‌گام', 'Step')}</button>
              ${live.active ? `<button type="button" class="btn-ghost btn-sm" data-wfd-act="stop">${tr('توقف', 'Stop')}</button>` : ''}
              ${live.failedNodeIds?.length ? `<button type="button" class="btn-secondary btn-sm" data-wfd-act="retry">${tr('تلاش مجدد خطا', 'Retry Failed')}</button>` : ''}
              ${live.status === 'waiting_approval' ? `<button type="button" class="btn-primary btn-sm" style="background:#f97316;" data-wfd-act="open-approval">${tr('بررسی تأیید انسانی', 'Review Approval')}</button>` : ''}
              ${live.executionId ? `<button type="button" class="btn-ghost btn-sm" data-wfd-act="open-exec">${tr('لاگ و تریس', 'Trace')}</button>` : ''}
            </div>
          </div>

          ${showValidation ? `
            <div class="wfd-drawer-strip">
              <strong>${tr('گزارش اعتبارسنجی گراف', 'Graph Validation Report')}</strong>
              ${val.errors.length === 0 && val.warnings.length === 0
                ? `<span style="color:var(--ok)">${tr('هیچ خطا یا هشداری یافت نشد.', 'No errors or warnings found.')}</span>`
                : [...val.errors.map((e) => `<button type="button" class="wfd-val-item is-err" data-wfd-focus-node="${esc(e.nodeId || '')}">${esc(pick(e.msg, lang))}</button>`),
                   ...val.warnings.map((w) => `<button type="button" class="wfd-val-item is-warn" data-wfd-focus-node="${esc(w.nodeId || '')}">${esc(pick(w.msg, lang))}</button>`)].join('')}
            </div>
          ` : ''}

          ${showVersions ? `
            <div class="wfd-drawer-strip wfd-versions-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>${tr('تاریخچه نسخه‌های ورک‌فلو', 'Workflow Version History')}</strong>
                <button type="button" class="btn-primary btn-xs" data-wfd-act="save-version">+ ${tr('ذخیره نسخه فعلی', 'Save Current Version')}</button>
              </div>
              <div class="wfd-versions-list">
                ${(wf.versions || []).map((v) => `
                  <div class="wfd-ver-chip">
                    <span><strong>${esc(pick(v.name, lang))}</strong> · ${esc(pick(v.note, lang))}</span>
                    ${v.snapshot ? `<button type="button" class="btn-ghost btn-xs" data-wfd-restore-ver="${esc(v.id)}">${tr('بازیابی', 'Restore')}</button>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="wfd-workspace">
            <!-- Left Searchable Node Library -->
            <aside class="wfd-library">
              <div class="wfd-lib-head">
                <input class="input input-sm" type="search" data-wfd-lib-search value="${esc(libraryQuery)}" placeholder="${tr('جست‌وجوی ۱۷ نوع گره...', 'Search 17 node types...')}" />
              </div>
              <div class="wfd-lib-list">
                ${filteredLib.map((item) => `
                  <button type="button" class="wfd-lib-item" draggable="true" data-wfd-add-type="${item.type}">
                    <span class="wfd-type-dot" style="background:${item.color}"></span>
                    <span class="wfd-lib-text">
                      <strong>${esc(isEn() ? item.en : item.fa)}</strong>
                      <small>${esc(isEn() ? item.descEn : item.descFa)}</small>
                    </span>
                  </button>
                `).join('')}
              </div>
            </aside>

            <!-- Center Interactive Graph Canvas -->
            <div class="wfd-stage" tabindex="0">
              ${connectFromId ? `<div class="wfd-connect-banner">${tr('حالت اتصال فعال است — روی گره مقصد کلیک کنید (یا Esc برای لغو)', 'Connect mode active — click target node (Esc to cancel)')}</div>` : ''}
              ${replayOverlay ? `<div class="wfd-connect-banner" style="border-color:#a855f7;">${tr('حالت بازپخش تاریخی (فقط نمایشی)', 'Historical Replay Overlay (Read-only)')} <button type="button" class="btn-ghost btn-xs" data-wfd-act="clear-replay">×</button></div>` : ''}
              <div class="wfd-world" style="transform:translate(${panX}px, ${panY}px) scale(${zoom});">
                <!-- Groups -->
                ${(wf.groups || []).map((g) => `
                  <div class="wfd-group" style="left:${g.x}px;top:${g.y}px;width:${g.width}px;height:${g.height}px;background:${g.color};">
                    <span>${esc(pick(g.label, lang))}</span>
                  </div>
                `).join('')}

                <!-- Comments / Notes -->
                ${(wf.comments || []).map((c) => `
                  <div class="wfd-note" style="left:${c.x}px;top:${c.y}px;">
                    <span>${esc(pick(c.text, lang))}</span>
                    <button type="button" class="wfd-note-del" data-wfd-del-note="${esc(c.id)}">×</button>
                  </div>
                `).join('')}

                <!-- Edges SVG -->
                <svg class="wfd-edges-svg" width="3200" height="1600">${renderEdgesSvg(wf, live)}</svg>

                <!-- Nodes -->
                ${wf.nodes.map((nd) => {
                  const spec = D.NODE_TYPE_CATALOG.find((c) => c.type === nd.type) || D.NODE_TYPE_CATALOG[0];
                  const isSel = selectedIds.has(nd.id);
                  const isCollapsed = collapsedNodes.has(nd.id);
                  const stateCls = failSet.has(nd.id) ? 'is-failed' : pausedSet.has(nd.id) ? 'is-paused' : activeSet.has(nd.id) ? 'is-running' : doneSet.has(nd.id) ? 'is-done' : '';
                  const ag = nd.agentId ? ws.agents.find((a) => a.id === nd.agentId) : null;
                  const rm = nd.roomId ? ws.rooms.find((r) => r.id === nd.roomId) : null;
                  const tl = nd.toolId ? ws.tools.find((t) => t.id === nd.toolId) : null;
                  return `
                    <div class="wfd-node ${isSel ? 'is-selected' : ''} ${stateCls} ${isCollapsed ? 'is-collapsed' : ''}" data-node-id="${esc(nd.id)}" style="left:${nd.x}px;top:${nd.y}px;--node-accent:${spec.color};">
                      <div class="wfd-node-head">
                        <span class="wfd-type-dot" style="background:${spec.color}"></span>
                        <span class="wfd-node-type">${esc(isEn() ? spec.en : spec.fa)}</span>
                        <div class="wfd-node-btns">
                          <button type="button" class="wfd-mini-btn" data-wfd-collapse="${esc(nd.id)}" title="${tr('جمع/باز کردن', 'Collapse')}">${isCollapsed ? '+' : '−'}</button>
                          <button type="button" class="wfd-mini-btn" data-wfd-connect="${esc(nd.id)}" title="${tr('اتصال به گره بعدی', 'Connect')}">→</button>
                        </div>
                      </div>
                      <div class="wfd-node-title">${esc(pick(nd.label, lang))}</div>
                      ${!isCollapsed ? `
                        <div class="wfd-node-meta">
                          ${ag ? `<span>${esc(pick(ag.name, lang))}</span>` : rm ? `<span>${esc(pick(rm.title, lang))}</span>` : ''}
                          ${tl ? `<span>· ${esc(pick(tl.name, lang))}</span>` : ''}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Zoom & MiniMap HUD -->
              <div class="wfd-zoom-hud">
                <button type="button" class="btn-ghost btn-xs" data-wfd-act="zoom-out">−</button>
                <span class="tabular" data-wfd-zoom-label>${Math.round(zoom * 100)}%</span>
                <button type="button" class="btn-ghost btn-xs" data-wfd-act="zoom-in">+</button>
                <button type="button" class="btn-ghost btn-xs" data-wfd-act="duplicate" title="Ctrl+D">${tr('تکثیر', 'Dup')}</button>
              </div>
              <div class="wfd-minimap" title="${tr('نقشه کوچک ورک‌فلو', 'Workflow Mini-map')}">
                ${renderMiniMap(wf, live)}
              </div>
            </div>

            <!-- Right Inspector Panel -->
            <aside class="wfd-inspector">
              ${renderInspector(wf, ws)}
            </aside>
          </div>
        </div>
      `;
    }

    // Delegated Event Handlers
    container.addEventListener('click', (e) => {
      const ws = store.getActiveWorkspace();
      const wf = store.getActiveWorkflow(ws);
      if (!wf) return;

      const addBtn = e.target.closest('[data-wfd-add-type]');
      if (addBtn) { addNodeOfType(addBtn.dataset.wfdAddType); return; }

      const collapseBtn = e.target.closest('[data-wfd-collapse]');
      if (collapseBtn) {
        const nid = collapseBtn.dataset.wfdCollapse;
        if (collapsedNodes.has(nid)) collapsedNodes.delete(nid); else collapsedNodes.add(nid);
        render();
        return;
      }

      const connBtn = e.target.closest('[data-wfd-connect]');
      if (connBtn) {
        connectFromId = connBtn.dataset.wfdConnect;
        render();
        return;
      }

      const delEdgeBtn = e.target.closest('[data-wfd-del-edge]');
      if (delEdgeBtn) {
        pushUndo(wf);
        store.updateWorkflow(wf.id, (w) => { w.edges = w.edges.filter((ed) => ed.id !== delEdgeBtn.dataset.wfdDelEdge); });
        render();
        return;
      }

      const delNoteBtn = e.target.closest('[data-wfd-del-note]');
      if (delNoteBtn) {
        pushUndo(wf);
        store.updateWorkflow(wf.id, (w) => { w.comments = (w.comments || []).filter((c) => c.id !== delNoteBtn.dataset.wfdDelNote); });
        render();
        return;
      }

      const restoreBtn = e.target.closest('[data-wfd-restore-ver]');
      if (restoreBtn) {
        store.restoreWorkflowVersion(wf.id, restoreBtn.dataset.wfdRestoreVer);
        render();
        onToast?.(tr('نسخه انتخاب‌شده بازیابی شد', 'Workflow version restored'));
        return;
      }

      const focusValBtn = e.target.closest('[data-wfd-focus-node]');
      if (focusValBtn && focusValBtn.dataset.wfdFocusNode) {
        selectedIds = new Set([focusValBtn.dataset.wfdFocusNode]);
        render();
        return;
      }

      const actBtn = e.target.closest('[data-wfd-act]');
      if (actBtn) {
        const act = actBtn.dataset.wfdAct;
        if (act === 'new-wf') {
          store.createWorkflow({ name: L(`ورک‌فلو ${ws.workflows.length + 1}`, `Workflow ${ws.workflows.length + 1}`) });
          selectedIds.clear();
          render();
          setTimeout(fitToScreen, 20);
        } else if (act === 'undo') applyUndo();
        else if (act === 'redo') applyRedo();
        else if (act === 'autolayout') autoLayout();
        else if (act === 'fit') fitToScreen();
        else if (act === 'snap') { snapToGrid = !snapToGrid; render(); }
        else if (act === 'group') addGroupFromSelection();
        else if (act === 'note') addNote();
        else if (act === 'duplicate') duplicateSelected();
        else if (act === 'delete') deleteSelected();
        else if (act === 'zoom-in') { zoom = Math.min(1.5, Number((zoom + 0.1).toFixed(2))); updateTransformOnly(); }
        else if (act === 'zoom-out') { zoom = Math.max(0.35, Number((zoom - 0.1).toFixed(2))); updateTransformOnly(); }
        else if (act === 'toggle-versions') { showVersions = !showVersions; render(); }
        else if (act === 'toggle-validation') { showValidation = !showValidation; render(); }
        else if (act === 'save-version') {
          store.saveWorkflowVersion(wf.id, L(`نسخه ${(wf.versions || []).length + 1}`, `v${(wf.versions || []).length + 1}`), L('ذخیره دستی در طراح', 'Saved from designer'));
          render();
          onToast?.(tr('نسخه جدید ذخیره شد', 'Version snapshot saved'));
        } else if (act === 'run') {
          replayOverlay = null;
          exec.start(wf.id);
        } else if (act === 'pause') exec.pause();
        else if (act === 'resume') exec.resume();
        else if (act === 'step') exec.step();
        else if (act === 'stop') exec.stop();
        else if (act === 'retry') exec.retryFailedNode();
        else if (act === 'run-node' && selectedIds.size === 1) exec.runNode(wf.id, Array.from(selectedIds)[0]);
        else if (act === 'continue-from' && selectedIds.size === 1) exec.continueFromNode(wf.id, Array.from(selectedIds)[0]);
        else if (act === 'open-approval') onOpenApproval?.(exec.getLiveState().pendingApprovalId);
        else if (act === 'open-exec') onOpenExecution?.(exec.getLiveState().executionId);
        else if (act === 'clear-replay') { replayOverlay = null; render(); }
        return;
      }

      const nodeEl = e.target.closest('.wfd-node');
      if (nodeEl) {
        const nid = nodeEl.dataset.nodeId;
        if (connectFromId && connectFromId !== nid) {
          pushUndo(wf);
          store.updateWorkflow(wf.id, (w) => {
            if (!w.edges.some((ed) => ed.from === connectFromId && ed.to === nid)) {
              w.edges.push({ id: uid('e'), from: connectFromId, to: nid, label: L('', '') });
            }
          });
          connectFromId = null;
          render();
          return;
        }
        if (e.shiftKey) {
          if (selectedIds.has(nid)) selectedIds.delete(nid); else selectedIds.add(nid);
        } else {
          selectedIds = new Set([nid]);
        }
        render();
      } else if (e.target.closest('.wfd-stage')) {
        if (connectFromId) connectFromId = null;
        else selectedIds.clear();
        render();
      }
    });

    container.addEventListener('change', (e) => {
      const ws = store.getActiveWorkspace();
      const wf = store.getActiveWorkflow(ws);
      if (!wf) return;
      if (e.target.matches('[data-wfd-switch-wf]')) {
        store.setActiveWorkflow(e.target.value);
        selectedIds.clear();
        render();
        setTimeout(fitToScreen, 25);
        return;
      }
      if (e.target.matches('[data-wfd-speed]')) {
        store.updatePreferences({ simSpeed: e.target.value });
        return;
      }
      if (e.target.matches('[data-wfd-scenario]')) {
        store.updatePreferences({ demoScenario: e.target.value });
        return;
      }
      if (e.target.matches('[data-wfd-edge-label]')) {
        const eid = e.target.dataset.wfdEdgeLabel;
        store.updateWorkflow(wf.id, (w) => {
          const ed = w.edges.find((x) => x.id === eid);
          if (ed) ed.label = L(e.target.value, e.target.value);
        });
        render();
        return;
      }
      if (selectedIds.size !== 1) return;
      const nid = Array.from(selectedIds)[0];
      if (e.target.matches('[data-wfd-prop]')) {
        const prop = e.target.dataset.wfdProp;
        pushUndo(wf);
        store.updateWorkflow(wf.id, (w) => {
          const nd = w.nodes.find((x) => x.id === nid);
          if (!nd) return;
          if (prop === 'label') nd.label = L(e.target.value, e.target.value);
          else nd[prop] = e.target.value || null;
        });
        render();
      } else if (e.target.matches('[data-wfd-cfg]')) {
        const key = e.target.dataset.wfdCfg;
        pushUndo(wf);
        store.updateWorkflow(wf.id, (w) => {
          const nd = w.nodes.find((x) => x.id === nid);
          if (!nd) return;
          nd.config = nd.config || {};
          if (key === 'inputMappingJson') {
            try { nd.config.inputMapping = JSON.parse(e.target.value); } catch (_err) { /* ignore invalid json */ }
          } else if (key === 'timeoutMs' || key === 'retryCount' || key === 'maxIterations') {
            nd.config[key] = Number(e.target.value) || 0;
          } else {
            nd.config[key] = e.target.value;
          }
        });
        render();
      }
    });

    container.addEventListener('input', (e) => {
      if (e.target.matches('[data-wfd-lib-search]')) {
        libraryQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = container.querySelector('[data-wfd-lib-search]');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    // Drag-and-drop node from library onto canvas
    container.addEventListener('dragstart', (e) => {
      const btn = e.target.closest('[data-wfd-add-type]');
      if (btn && e.dataTransfer) e.dataTransfer.setData('text/plain', btn.dataset.wfdAddType);
    });
    container.addEventListener('dragover', (e) => {
      if (e.target.closest('.wfd-stage')) e.preventDefault();
    });
    container.addEventListener('drop', (e) => {
      const stage = e.target.closest('.wfd-stage');
      if (!stage || !e.dataTransfer) return;
      e.preventDefault();
      const type = e.dataTransfer.getData('text/plain');
      if (!type) return;
      const rect = stage.getBoundingClientRect();
      let x = (e.clientX - rect.left - panX) / zoom - 90;
      let y = (e.clientY - rect.top - panY) / zoom - 35;
      if (snapToGrid) { x = Math.round(x / 20) * 20; y = Math.round(y / 20) * 20; }
      addNodeOfType(type, Math.max(20, x), Math.max(20, y));
    });

    // Drag nodes & pan canvas
    container.addEventListener('pointerdown', (e) => {
      const nodeEl = e.target.closest('.wfd-node');
      if (nodeEl && !e.target.closest('button')) {
        const wf = store.getActiveWorkflow();
        const nd = wf?.nodes.find((n) => n.id === nodeEl.dataset.nodeId);
        if (!nd) return;
        dragState = { nodeId: nd.id, startX: e.clientX, startY: e.clientY, origX: nd.x, origY: nd.y, moved: false };
        return;
      }
      if (e.target.closest('.wfd-stage') && !e.target.closest('.wfd-node') && !e.target.closest('button')) {
        panState = { startX: e.clientX, startY: e.clientY, origPanX: panX, origPanY: panY };
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (dragState) {
        const wf = store.getActiveWorkflow();
        const nd = wf?.nodes.find((n) => n.id === dragState.nodeId);
        if (!nd) return;
        const dx = (e.clientX - dragState.startX) / zoom;
        const dy = (e.clientY - dragState.startY) / zoom;
        if (Math.hypot(dx, dy) > 4) dragState.moved = true;
        let nx = dragState.origX + dx;
        let ny = dragState.origY + dy;
        if (snapToGrid) { nx = Math.round(nx / 20) * 20; ny = Math.round(ny / 20) * 20; }
        nd.x = Math.max(10, nx);
        nd.y = Math.max(10, ny);
        const el = container.querySelector(`.wfd-node[data-node-id="${nd.id}"]`);
        if (el) { el.style.left = `${nd.x}px`; el.style.top = `${nd.y}px`; }
        const svg = container.querySelector('.wfd-edges-svg');
        if (svg) svg.innerHTML = renderEdgesSvg(wf, exec.getLiveState());
      } else if (panState) {
        panX = panState.origPanX + (e.clientX - panState.startX);
        panY = panState.origPanY + (e.clientY - panState.startY);
        updateTransformOnly();
      }
    });

    window.addEventListener('pointerup', () => {
      if (dragState) {
        if (dragState.moved) store.commit('workflow:move_node', { nodeId: dragState.nodeId });
        dragState = null;
      }
      panState = null;
    });

    // Keyboard shortcuts when stage is focused
    container.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape' && connectFromId) { connectFromId = null; render(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); applyUndo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); applyRedo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') { e.preventDefault(); copySelected(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteClipboard(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); }
    });

    return {
      render,
      fitToScreen,
      setReplayOverlay(frame) {
        replayOverlay = frame || null;
        render();
      },
    };
  }

  root.NovaWorkflowUI = { createWorkflowDesignerUI };
})(typeof globalThis !== 'undefined' ? globalThis : this);
