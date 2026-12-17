// Interactive controller for the redesigned 3D Multi-Room Agent Workflow Studio.
// Features custom workflow popover, spatial 3D click-to-connect mode, guided room breadcrumb,
// tactile tool-bot toggles & runner, live execution summary panel, and dot-grid 2D blueprint.
(function () {
  const engine = window.NovaWorkflowEngine;
  if (!engine) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ACCESSORY_LABELS = {
    glasses: 'عینک هوشمند',
    hexhud: 'ویزور شش‌ضلعی',
    beret: 'برت هنری',
    headphones: 'هدفون استودیو',
    sprout: 'آنتن جوانه',
    radar: 'رادار رصد',
    stylus: 'قلم نوری',
    star: 'تاج ستاره',
  };

  const ACCESSORY_ICONS = {
    glasses: '<circle cx="8" cy="12" r="3"/><circle cx="16" cy="12" r="3"/><path d="M11 12h2"/>',
    hexhud: '<polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5"/>',
    beret: '<path d="M4 15c1-5 5-8 9-8 4.5 0 7 2.5 7 6 0 2-2 3-5 3H6a2 2 0 0 1-2-1Z"/><path d="M12 7V4"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
    sprout: '<path d="M12 20v-8"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7Z"/><path d="M12 14c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6Z"/>',
    radar: '<circle cx="12" cy="12" r="8"/><path d="M12 12l5-4"/><circle cx="12" cy="12" r="2"/>',
    stylus: '<path d="M17 3l4 4L8 20l-5 1 1-5Z"/>',
    star: '<path d="M12 3l2.6 5.4L20 9.4l-4 3.9.9 5.6L12 16.2l-4.9 2.7.9-5.6-4-3.9 5.4-1Z"/>',
  };

  const STATUS_TEXT = {
    idle: 'آماده',
    running: 'در حال اجرا',
    done: 'تکمیل شد',
    disabled: 'خاموش',
  };

  let appState = engine.loadState();
  let viewMode = '3d'; // '3d' | 'graph'
  let selectedRoomId = null;
  let inspectorTab = 'tools'; // 'tools' | 'connections' | 'outputs'
  let showAddBotForm = false;
  let showRunPanel = false;
  let dockCollapsed = false;
  let connectMode = false;
  let connectSourceId = null;

  let runState = {
    running: false,
    runToken: 0,
    completedWaves: 0,
    totalWaves: 0,
    roomStatus: new Map(),
    botStatus: new Map(),
    outputs: new Map(),
  };

  function getActiveWorkflow() {
    return appState.workflows.find((w) => w.id === appState.activeWorkflowId) || appState.workflows[0];
  }

  function updateActiveWorkflow(nextWorkflow, { keepCamera = true } = {}) {
    appState = {
      ...appState,
      workflows: appState.workflows.map((w) => (w.id === nextWorkflow.id ? nextWorkflow : w)),
    };
    engine.saveState(appState);
    if (selectedRoomId && !nextWorkflow.rooms.some((r) => r.id === selectedRoomId)) {
      selectedRoomId = null;
    }
    campus?.setWorkflow(nextWorkflow, { keepCamera });
    if (selectedRoomId) campus?.setSelectedRoom(selectedRoomId);
    syncAllUI();
  }

  let toastTimer = 0;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.dataset.open = 'true';
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.dataset.open = 'false';
    }, 2600);
  }

  // Projected 3D Labels.
  const labelsLayer = $('labels-layer');
  const roomLabelEls = new Map();
  const botLabelEls = new Map();

  function rebuildLabelElements() {
    labelsLayer.innerHTML = '';
    roomLabelEls.clear();
    botLabelEls.clear();
    const wf = getActiveWorkflow();

    wf.rooms.forEach((room) => {
      const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
      const anchor = document.createElement('div');
      anchor.className = 'room-anchor';
      anchor.dataset.roomId = room.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-tag';
      btn.setAttribute('aria-label', `انتخاب ${room.title}`);
      btn.innerHTML = `
        <span class="room-swatch" style="background:${palette.hex}"></span>
        <span class="room-tag-text">
          <span class="room-tag-title">${esc(room.title)}</span>
          <span class="room-tag-meta"></span>
        </span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleRoomClick(room.id);
      });
      anchor.appendChild(btn);
      labelsLayer.appendChild(anchor);
      roomLabelEls.set(room.id, { anchor, btn, meta: btn.querySelector('.room-tag-meta') });

      room.tools.forEach((tool) => {
        const bAnchor = document.createElement('div');
        bAnchor.className = 'bot-anchor';
        bAnchor.hidden = true;
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'bot-tag';
        bBtn.textContent = tool.name;
        bBtn.setAttribute('aria-label', `اجرای بات ${tool.name}`);
        bBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          runSingleToolBot(room.id, tool.id);
        });
        bAnchor.appendChild(bBtn);
        labelsLayer.appendChild(bAnchor);
        botLabelEls.set(`${room.id}:${tool.id}`, { anchor: bAnchor, btn: bBtn });
      });
    });
    refreshLabelStates();
  }

  function refreshLabelStates() {
    const wf = getActiveWorkflow();
    wf.rooms.forEach((room) => {
      const entry = roomLabelEls.get(room.id);
      if (!entry) return;
      const st = runState.roomStatus.get(room.id) || 'idle';
      const activeTools = room.tools.filter((t) => t.enabled).length;
      const runningBot = room.tools.find((t) => runState.botStatus.get(`${room.id}:${t.id}`) === 'running');
      entry.btn.dataset.selected = String(selectedRoomId === room.id);
      entry.btn.dataset.connectSource = String(connectMode && connectSourceId === room.id);
      entry.btn.dataset.status = st;
      entry.meta.textContent = runningBot
        ? `${runningBot.name} · در حال اجرا`
        : `${engine.faNum(activeTools)} بات ابزار · ${STATUS_TEXT[st] || 'آماده'}`;

      room.tools.forEach((tool) => {
        const key = `${room.id}:${tool.id}`;
        const bEntry = botLabelEls.get(key);
        if (!bEntry) return;
        const bst = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
        bEntry.btn.dataset.status = bst;
        bEntry.btn.textContent = bst === 'running' ? `${tool.name} · در حال اجرا` : tool.name;
      });
    });
  }

  function handleProjectedLabels(roomProjections, botProjections) {
    if (viewMode !== '3d') return;

    const visibleRooms = new Set();
    for (const p of roomProjections) {
      if (p.roomId === selectedRoomId) continue;
      const entry = roomLabelEls.get(p.roomId);
      if (!entry) continue;
      visibleRooms.add(p.roomId);
      entry.anchor.hidden = false;
      entry.anchor.style.left = `${p.x.toFixed(1)}px`;
      entry.anchor.style.top = `${p.y.toFixed(1)}px`;
    }
    roomLabelEls.forEach((entry, id) => {
      if (!visibleRooms.has(id)) entry.anchor.hidden = true;
    });

    const visibleBots = new Set();
    for (const p of botProjections) {
      const key = `${p.roomId}:${p.toolId}`;
      const entry = botLabelEls.get(key);
      if (!entry) continue;
      visibleBots.add(key);
      entry.anchor.hidden = false;
      entry.anchor.style.left = `${p.x.toFixed(1)}px`;
      entry.anchor.style.top = `${p.y.toFixed(1)}px`;
    }
    botLabelEls.forEach((entry, key) => {
      if (!visibleBots.has(key)) entry.anchor.hidden = true;
    });
  }

  // Mount 3D Campus!
  const campus = window.createWorkflowCampus({
    container: $('campus-viewport'),
    engine,
    onSelectRoom: (roomId) => handleRoomClick(roomId),
    onSelectBot: (roomId, toolId) => runSingleToolBot(roomId, toolId),
    onProjectLabels: handleProjectedLabels,
  });

  // Handle clicking a room in 3D or stepper (either enters room OR links two rooms in Connect Mode!).
  function handleRoomClick(roomId) {
    if (connectMode) {
      const wf = getActiveWorkflow();
      if (!connectSourceId) {
        connectSourceId = roomId;
        campus.setConnectSource(roomId);
        renderContextBanner();
        refreshLabelStates();
        return;
      }
      if (connectSourceId === roomId) {
        connectSourceId = null;
        campus.setConnectSource(null);
        renderContextBanner();
        refreshLabelStates();
        return;
      }
      const alreadyConnected = wf.edges.some((e) => e.from === connectSourceId && e.to === roomId);
      const res = alreadyConnected
        ? engine.removeEdge(wf, connectSourceId, roomId)
        : engine.addEdge(wf, connectSourceId, roomId);
      connectSourceId = null;
      campus.setConnectSource(null);
      if (res.ok) {
        updateActiveWorkflow(res.workflow, { keepCamera: true });
        showToast(alreadyConnected ? 'مسیر بین دو اتاق قطع شد' : 'مسیر ورک‌فلو بین دو اتاق متصل شد');
      } else {
        showToast(res.error);
      }
      renderContextBanner();
      refreshLabelStates();
      return;
    }

    selectRoom(roomId);
  }

  function toggleConnectMode(force) {
    connectMode = typeof force === 'boolean' ? force : !connectMode;
    connectSourceId = null;
    campus.setConnectSource(null);
    $('btn-connect-mode').setAttribute('aria-pressed', String(connectMode));
    if (connectMode) {
      selectedRoomId = null;
      showRunPanel = false;
      campus.setSelectedRoom(null);
      if (viewMode !== '3d') setViewMode('3d');
      renderPanels();
    }
    renderContextBanner();
    refreshLabelStates();
  }

  function selectRoom(roomId) {
    connectMode = false;
    connectSourceId = null;
    campus.setConnectSource(null);
    $('btn-connect-mode').setAttribute('aria-pressed', 'false');

    selectedRoomId = roomId;
    showRunPanel = false;
    showAddBotForm = false;
    inspectorTab = 'tools';
    if (viewMode !== '3d') setViewMode('3d');
    campus.setSelectedRoom(roomId);
    renderPanels();
    renderStageRail();
    renderContextBanner();
    refreshLabelStates();
  }

  function closePanels() {
    selectedRoomId = null;
    showRunPanel = false;
    campus.setSelectedRoom(null);
    renderPanels();
    renderStageRail();
    renderContextBanner();
    refreshLabelStates();
  }

  function setViewMode(mode) {
    viewMode = mode;
    const isGraph = mode === 'graph';
    document.body.dataset.view = mode;
    $('btn-view-3d').setAttribute('aria-pressed', String(!isGraph));
    $('btn-view-graph').setAttribute('aria-pressed', String(isGraph));
    const graphEl = $('graph-view');
    graphEl.setAttribute('aria-hidden', String(!isGraph));
    graphEl.inert = !isGraph;
    campus.setViewMode(mode);
    if (isGraph) {
      if (connectMode) toggleConnectMode(false);
      renderGraphView();
    } else {
      campus.resize();
    }
    renderContextBanner();
  }

  // Custom Workflow Switcher Popover.
  function renderWorkflowSwitcher() {
    const wf = getActiveWorkflow();
    $('wf-trigger-name').textContent = wf.name;
    $('wf-trigger-meta').textContent = `${engine.faNum(wf.rooms.length)} اتاق`;
    $('brief-input').value = wf.brief || '';

    const pop = $('wf-popover');
    pop.innerHTML = appState.workflows
      .map(
        (w) => `
      <button type="button" class="wf-option" data-wf-id="${esc(w.id)}" aria-selected="${w.id === appState.activeWorkflowId}">
        <div class="wf-option-top">
          <span>${esc(w.name)}</span>
          <span class="wf-trigger-meta tabular">${engine.faNum(w.rooms.length)} اتاق</span>
        </div>
        <div class="wf-option-sub">${esc(w.subtitle)}</div>
      </button>
    `,
      )
      .join('');
  }

  // Context Banner (either Spatial Connect Mode instructions OR Focused Room Breadcrumb).
  function renderContextBanner() {
    const banner = $('context-banner');
    const wf = getActiveWorkflow();
    if (connectMode) {
      const src = wf.rooms.find((r) => r.id === connectSourceId);
      banner.hidden = false;
      banner.innerHTML = src
        ? `<span>اتصال از <strong>${esc(src.title)}</strong> — حالا اتاق مقصد را کلیک کنید</span><button type="button" data-banner-act="exit-connect">انصراف</button>`
        : `<span>حالت اتصال: ابتدا اتاق مبدأ را در فضای سه‌بعدی انتخاب کنید</span><button type="button" data-banner-act="exit-connect">پایان</button>`;
      return;
    }
    if (selectedRoomId && viewMode === '3d') {
      const room = wf.rooms.find((r) => r.id === selectedRoomId);
      if (room) {
        banner.hidden = false;
        banner.innerHTML = `<button type="button" data-banner-act="back-overview">← بازگشت به کل ورک‌فلو</button><span>${esc(room.title)} · روی هر بات کلیک کنید تا اجرا شود</span>`;
        return;
      }
    }
    banner.hidden = true;
  }

  // Bottom Stage Stepper.
  function renderStageRail() {
    const wf = getActiveWorkflow();
    const { waves } = engine.validateWorkflowGraph(wf);
    const byId = new Map(wf.rooms.map((r) => [r.id, r]));

    $('stage-rail').innerHTML = waves
      .map((wave, wi) => {
        const nodesHtml = wave
          .map((roomId) => {
            const room = byId.get(roomId);
            if (!room) return '';
            const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
            const st = runState.roomStatus.get(room.id) || 'idle';
            return `
              <button type="button" class="stage-node" data-room-jump="${esc(room.id)}" data-selected="${selectedRoomId === room.id}" data-status="${st}">
                <span class="stage-bar" style="background:${pal.hex}"></span>
                <span>${esc(room.title.replace('اتاق ', ''))}</span>
              </button>
            `;
          })
          .join('');
        return `<div class="stage-wave">${wi > 0 ? '<span class="stage-arrow" aria-hidden="true">←</span>' : ''}${nodesHtml}</div>`;
      })
      .join('');
  }

  // Render Left Side Panel (either Room Studio Inspector OR Live Run Summary).
  function renderPanels() {
    const inspector = $('room-inspector');
    const runPanel = $('run-panel');
    const wf = getActiveWorkflow();
    const room = wf.rooms.find((r) => r.id === selectedRoomId);

    if (room && !showRunPanel) {
      inspector.hidden = false;
      runPanel.hidden = true;
      document.body.dataset.panelOpen = 'true';
      renderRoomInspector(wf, room);
    } else if (showRunPanel) {
      inspector.hidden = true;
      runPanel.hidden = false;
      document.body.dataset.panelOpen = 'true';
      renderRunSummaryPanel(wf);
    } else {
      inspector.hidden = true;
      runPanel.hidden = true;
      document.body.dataset.panelOpen = 'false';
    }
    if (viewMode === 'graph') {
      window.requestAnimationFrame(() => drawGraphEdges(wf));
    }
  }

  function renderRoomInspector(wf, room) {
    const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
    const st = runState.roomStatus.get(room.id) || 'idle';
    const activeTools = room.tools.filter((t) => t.enabled).length;

    $('inspector-badge').style.background = palette.hex;
    $('inspector-badge').textContent = room.title.replace('اتاق ', '').slice(0, 2);
    $('inspector-title').textContent = room.title;
    $('inspector-meta').textContent = `${room.role} · ${engine.faNum(activeTools)} بات فعال · ${STATUS_TEXT[st] || 'آماده'}`;

    document.querySelectorAll('#room-inspector .panel-tabs button').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.tab === inspectorTab));
    });

    const body = $('inspector-body');
    const roomOutputs = runState.outputs.get(room.id) || [];

    if (inspectorTab === 'tools') {
      const cards = room.tools
        .map((tool) => {
          const key = `${room.id}:${tool.id}`;
          const bst = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
          const lastOut = roomOutputs.find((o) => o.toolId === tool.id);
          const svgPath = ACCESSORY_ICONS[tool.accessory] || ACCESSORY_ICONS.star;
          return `
            <article class="tool-card" data-tool-id="${esc(tool.id)}" data-status="${bst}" data-enabled="${tool.enabled}">
              <div class="tool-card-head">
                <div class="tool-card-id">
                  <div class="tool-avatar" style="background:${palette.soft}; color:${palette.ink}">
                    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true">${svgPath}</svg>
                  </div>
                  <div>
                    <div class="tool-name">${esc(tool.name)}</div>
                    <p class="tool-desc">${esc(tool.desc)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  class="switch"
                  aria-checked="${tool.enabled}"
                  aria-label="فعال یا خاموش کردن ${esc(tool.name)}"
                  data-act="toggle-bot"
                  data-tool="${esc(tool.id)}"
                ></button>
              </div>
              <div class="tool-card-bar">
                <span class="tool-state-label">${ACCESSORY_LABELS[tool.accessory] || 'ابزار'} · ${STATUS_TEXT[bst] || 'آماده'}</span>
                <div class="tool-card-btns">
                  <button type="button" class="mini-play-btn" data-act="run-bot" data-tool="${esc(tool.id)}" ${!tool.enabled || runState.running ? 'disabled' : ''}>
                    ▶ اجرا
                  </button>
                  ${
                    room.tools.length > 1
                      ? `<button type="button" class="mini-del-btn" data-act="remove-bot" data-tool="${esc(tool.id)}">حذف</button>`
                      : ''
                  }
                </div>
              </div>
              ${
                lastOut
                  ? `<div class="output-card">${esc(lastOut.text)}${
                      lastOut.swatches
                        ? `<div class="swatch-row">${lastOut.swatches
                            .map((s) => `<span class="swatch-chip" style="background:${s.color}" title="${esc(s.label)}"></span>`)
                            .join('')}</div>`
                        : ''
                    }</div>`
                  : ''
              }
            </article>
          `;
        })
        .join('');

      const addSection =
        room.tools.length >= 4
          ? `<p class="panel-meta">ظرفیت این اتاق تکمیل است (حداکثر ۴ بات ابزار).</p>`
          : showAddBotForm
            ? `
            <form id="add-bot-form" class="subform">
              <div class="field">
                <label for="new-bot-name">نام بات ابزار جدید</label>
                <input id="new-bot-name" name="name" maxlength="28" placeholder="مثلاً: تحلیل‌گر بازخورد" required />
              </div>
              <div class="field">
                <label for="new-bot-desc">وظیفه ابزار</label>
                <input id="new-bot-desc" name="desc" maxlength="70" placeholder="مثلاً: استخراج نکات کلیدی نظرات کاربران" />
              </div>
              <div class="field">
                <label for="new-bot-acc">اکسسوری ربات سه‌بعدی</label>
                <select id="new-bot-acc" name="accessory">
                  ${engine.BOT_ACCESSORIES.map((acc) => `<option value="${acc}">${ACCESSORY_LABELS[acc] || acc}</option>`).join('')}
                </select>
              </div>
              <div id="add-bot-error" class="form-error" aria-live="polite"></div>
              <div style="display:flex; gap:8px;">
                <button type="submit" class="btn-primary" style="flex:1; height:36px;">افزودن به اتاق</button>
                <button type="button" class="btn-secondary" data-act="cancel-add-bot">انصراف</button>
              </div>
            </form>`
            : `<button type="button" class="btn-secondary" data-act="show-add-bot" style="width:100%;">+ افزودن بات ابزار جدید به این اتاق</button>`;

      body.innerHTML = cards + addSection;
    } else if (inspectorTab === 'connections') {
      const others = wf.rooms.filter((r) => r.id !== room.id);
      const outgoing = new Set(wf.edges.filter((e) => e.from === room.id).map((e) => e.to));
      const incoming = others
        .filter((o) => wf.edges.some((e) => e.from === o.id && e.to === room.id))
        .map((o) => o.title)
        .join('، ');

      const rows = others
        .map((other) => {
          const pal = engine.THEME_PALETTES[other.theme] || engine.THEME_PALETTES.teal;
          const isConnected = outgoing.has(other.id);
          const cyclic = !isConnected && engine.wouldCreateCycle(wf, room.id, other.id);
          return `
            <div class="conn-row">
              <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:700;">
                <span class="stage-bar" style="background:${pal.hex}"></span>
                <span>${esc(other.title)}</span>
              </div>
              <button
                type="button"
                class="${isConnected ? 'mini-del-btn' : 'mini-play-btn'}"
                data-act="${isConnected ? 'disconnect-out' : 'connect-out'}"
                data-target="${esc(other.id)}"
                ${cyclic ? 'disabled' : ''}
              >
                ${isConnected ? 'قطع اتصال' : cyclic ? 'حلقه غیرمجاز' : 'اتصال ←'}
              </button>
            </div>
          `;
        })
        .join('');

      body.innerHTML = `
        <div class="output-card">
          <strong>ورودی اتاق:</strong> ${incoming ? esc(incoming) : 'نقطه شروع ورک‌فلو (ورودی مستقیم موضوع)'}
        </div>
        <div style="font-size:12.5px; font-weight:750; color:var(--ink-2); margin-top:4px;">ارسال خروجی به اتاق‌های بعدی</div>
        ${rows}
        ${
          wf.rooms.length > 1
            ? `<button type="button" class="mini-del-btn" data-act="delete-room" style="align-self:flex-start; margin-top:8px;">حذف این اتاق از ورک‌فلو</button>`
            : ''
        }
      `;
    } else {
      body.innerHTML = roomOutputs.length
        ? roomOutputs
            .map(
              (out) => `
          <article class="tool-card" data-status="done">
            <div class="tool-card-head">
              <span class="tool-name">${esc(out.title)}</span>
              <span class="tool-state-label tabular">${esc(out.time)}</span>
            </div>
            <div class="output-card">${esc(out.text)}${
              out.swatches
                ? `<div class="swatch-row">${out.swatches
                    .map((s) => `<span class="swatch-chip" style="background:${s.color}" title="${esc(s.label)}"></span>`)
                    .join('')}</div>`
                : ''
            }</div>
          </article>`,
            )
            .join('')
        : `<div class="output-card">هنوز خروجی برای این اتاق ثبت نشده است. از تب «بات‌های ابزار» یک بات را اجرا کنید یا کل ورک‌فلو را شروع کنید.</div>`;
    }
  }

  function renderRunSummaryPanel(wf) {
    const pct = runState.totalWaves > 0 ? Math.round((runState.completedWaves / runState.totalWaves) * 100) : 0;
    $('run-panel-title').textContent = runState.running ? 'اجرای زنده ورک‌فلو' : 'نتایج کامل ورک‌فلو';
    $('run-panel-meta').textContent = runState.running
      ? `مرحله ${engine.faNum(Math.min(runState.completedWaves + 1, runState.totalWaves))} از ${engine.faNum(runState.totalWaves)} · ${wf.brief}`
      : `تکمیل شد · ${wf.brief}`;
    $('run-progress-fill').style.width = `${runState.running ? Math.max(pct, 15) : 100}%`;

    const body = $('run-panel-body');
    const blocks = wf.rooms
      .map((room) => {
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const st = runState.roomStatus.get(room.id) || 'idle';
        const outs = runState.outputs.get(room.id) || [];
        return `
          <article class="tool-card" data-status="${st}">
            <div class="tool-card-head">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="stage-bar" style="background:${pal.hex}; height:18px;"></span>
                <span class="tool-name">${esc(room.title)}</span>
              </div>
              <span class="tool-state-label">${STATUS_TEXT[st] || 'در صف'}</span>
            </div>
            ${
              outs.length
                ? outs
                    .map(
                      (o) => `
                  <div class="output-card">
                    <strong>${esc(o.title)}</strong>\n${esc(o.text)}${
                      o.swatches
                        ? `<div class="swatch-row">${o.swatches
                            .map((s) => `<span class="swatch-chip" style="background:${s.color}" title="${esc(s.label)}"></span>`)
                            .join('')}</div>`
                        : ''
                    }
                  </div>`,
                    )
                    .join('')
                : `<div class="panel-meta">${st === 'running' ? 'بات‌های این اتاق در حال پردازش هستند…' : 'در انتظار دریافت خروجی از اتاق قبلی'}</div>`
            }
          </article>
        `;
      })
      .join('');
    body.innerHTML = blocks;
  }

  // Interactive Dot-Grid 2D Workflow Blueprint.
  function renderGraphView() {
    const wf = getActiveWorkflow();
    const { waves } = engine.validateWorkflowGraph(wf);
    const byId = new Map(wf.rooms.map((r) => [r.id, r]));

    $('graph-title').textContent = `نقشه ورک‌فلو · ${wf.name}`;
    $('graph-subtitle').textContent = `${engine.faNum(wf.rooms.length)} اتاق کار (نود ایجنت) · ${engine.faNum(wf.edges.length)} مسیر انتقال · روی هر اتاق کلیک کنید تا وارد فضای سه‌بعدی آن شوید`;

    const board = $('graph-board');
    board.innerHTML = `<svg class="graph-svg" id="graph-svg" aria-hidden="true"></svg>`;

    let cardIndex = 0;
    waves.forEach((wave, wi) => {
      const col = document.createElement('div');
      col.className = 'graph-wave-col';
      col.innerHTML = `<div class="graph-wave-label">مرحله ${engine.faNum(wi + 1)}</div>`;

      wave.forEach((roomId) => {
        const room = byId.get(roomId);
        if (!room) return;
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const st = runState.roomStatus.get(room.id) || 'idle';
        const card = document.createElement('div');
        card.className = 'graph-node';
        card.style.setProperty('--stagger', String(cardIndex++));
        card.dataset.graphRoom = room.id;
        card.dataset.status = st;
        card.innerHTML = `
          <div class="graph-node-accent" style="background:${pal.hex}"></div>
          <div class="graph-node-body">
            <div class="graph-node-top">
              <div>
                <h3 class="graph-node-title">${esc(room.title)}</h3>
                <p class="graph-node-role">${esc(room.role)}</p>
              </div>
              <span class="tool-state-label">${STATUS_TEXT[st] || 'آماده'}</span>
            </div>
            <div class="graph-tool-list">
              ${room.tools
                .map(
                  (t) => `
                <div class="graph-tool-row" data-enabled="${t.enabled}">
                  <span>${esc(t.name)}</span>
                  <span class="panel-meta" style="margin:0;">${t.enabled ? ACCESSORY_LABELS[t.accessory] || 'ابزار' : 'خاموش'}</span>
                </div>`,
                )
                .join('')}
            </div>
            <div class="graph-node-foot">
              <button type="button" class="mini-play-btn" data-graph-enter="${esc(room.id)}">ورود به اتاق سه‌بعدی</button>
              <span class="panel-meta tabular" style="margin:0;">${engine.faNum(room.tools.filter((t) => t.enabled).length)} بات فعال</span>
            </div>
          </div>
        `;
        col.appendChild(card);
      });
      board.appendChild(col);
    });

    window.requestAnimationFrame(() => drawGraphEdges(wf));
    window.setTimeout(() => drawGraphEdges(wf), 340);
  }

  function drawGraphEdges(wf) {
    const board = $('graph-board');
    const svg = $('graph-svg');
    if (!board || !svg || viewMode !== 'graph') return;
    const bRect = board.getBoundingClientRect();
    const scaleX = bRect.width > 0 && board.offsetWidth > 0 ? bRect.width / board.offsetWidth : 1;
    const scaleY = bRect.height > 0 && board.offsetHeight > 0 ? bRect.height / board.offsetHeight : 1;
    svg.setAttribute('viewBox', `0 0 ${board.scrollWidth} ${board.scrollHeight}`);
    svg.style.width = `${board.scrollWidth}px`;
    svg.style.height = `${board.scrollHeight}px`;

    svg.innerHTML = wf.edges
      .map((edge) => {
        const fromEl = board.querySelector(`[data-graph-room="${edge.from}"]`);
        const toEl = board.querySelector(`[data-graph-room="${edge.to}"]`);
        if (!fromEl || !toEl) return '';
        const fr = fromEl.getBoundingClientRect();
        const tr = toEl.getBoundingClientRect();
        const fromRoom = wf.rooms.find((r) => r.id === edge.from);
        const pal = engine.THEME_PALETTES[fromRoom?.theme] || engine.THEME_PALETTES.teal;

        const x1 = (fr.left - bRect.left) / scaleX + board.scrollLeft;
        const y1 = (fr.top - bRect.top + fr.height / 2) / scaleY + board.scrollTop;
        const x2 = (tr.right - bRect.left) / scaleX + board.scrollLeft;
        const y2 = (tr.top - bRect.top + tr.height / 2) / scaleY + board.scrollTop;
        const dx = Math.max(Math.abs(x2 - x1) * 0.45, 42);
        const d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
        return `
          <path d="${d}" fill="none" stroke="${pal.hex}" stroke-width="2.6" stroke-opacity="0.78" stroke-dasharray="6 4" />
          <circle cx="${x1}" cy="${y1}" r="4.5" fill="${pal.hex}" />
          <circle cx="${x2}" cy="${y2}" r="5" fill="${pal.hex}" />
        `;
      })
      .join('');
  }

  // Run single Tool-Bot inside a room.
  async function runSingleToolBot(roomId, toolId) {
    if (runState.running) return;
    const wf = getActiveWorkflow();
    const room = wf.rooms.find((r) => r.id === roomId);
    const tool = room?.tools.find((t) => t.id === toolId);
    if (!room || !tool || !tool.enabled) return;

    const key = `${room.id}:${tool.id}`;
    runState.roomStatus.set(room.id, 'running');
    runState.botStatus.set(key, 'running');
    campus.setRoomStatus(room.id, 'running');
    campus.setBotStatus(room.id, tool.id, 'running');
    refreshLabelStates();
    renderPanels();
    renderStageRail();

    await new Promise((r) => window.setTimeout(r, 700));

    const result = engine.executeTool(tool, wf.brief);
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const list = (runState.outputs.get(room.id) || []).filter((o) => o.toolId !== tool.id);
    list.unshift({ toolId: tool.id, ...result, time });
    runState.outputs.set(room.id, list);

    runState.roomStatus.set(room.id, 'done');
    runState.botStatus.set(key, 'done');
    campus.setRoomStatus(room.id, 'done');
    campus.setBotStatus(room.id, tool.id, 'done');
    refreshLabelStates();
    renderPanels();
    renderStageRail();
    showToast(`خروجی «${tool.name}» آماده شد`);
  }

  // Run Full Multi-Room Workflow with live 3D data capsules + Live Execution & Results Panel!
  async function runFullWorkflow() {
    if (runState.running) {
      runState.running = false;
      runState.runToken++;
      $('btn-run-workflow').dataset.running = 'false';
      $('btn-run-label').textContent = 'اجرای ورک‌فلو';
      showToast('اجرای ورک‌فلو متوقف شد');
      renderPanels();
      return;
    }

    const wf = getActiveWorkflow();
    const briefInput = $('brief-input');
    const brief = briefInput.value.trim();
    if (!brief) {
      briefInput.focus();
      showToast('ابتدا موضوع ورک‌فلو را بنویسید');
      return;
    }
    if (brief !== wf.brief) {
      updateActiveWorkflow({ ...wf, brief }, { keepCamera: true });
    }

    const validation = engine.validateWorkflowGraph(wf);
    if (!validation.valid) {
      showToast(validation.error);
      return;
    }

    if (connectMode) toggleConnectMode(false);
    const token = ++runState.runToken;
    runState.running = true;
    runState.completedWaves = 0;
    runState.totalWaves = validation.waves.length;
    runState.roomStatus.clear();
    runState.botStatus.clear();
    runState.outputs.clear();

    wf.rooms.forEach((r) => {
      campus.setRoomStatus(r.id, 'idle');
      r.tools.forEach((t) => campus.setBotStatus(r.id, t.id, t.enabled ? 'idle' : 'disabled'));
    });

    selectedRoomId = null;
    showRunPanel = true;
    $('btn-run-workflow').dataset.running = 'true';
    $('btn-run-label').textContent = 'توقف اجرا';
    if (viewMode === '3d') campus.focusOverview(false);
    renderPanels();
    renderContextBanner();
    refreshLabelStates();
    renderStageRail();
    if (viewMode === 'graph') renderGraphView();

    const roomMap = new Map(wf.rooms.map((r) => [r.id, r]));
    const summaryByRoom = new Map();

    for (let wi = 0; wi < validation.waves.length; wi++) {
      if (!runState.running || runState.runToken !== token) return;
      const wave = validation.waves[wi];

      wave.forEach((roomId) => {
        runState.roomStatus.set(roomId, 'running');
        campus.setRoomStatus(roomId, 'running');
      });
      refreshLabelStates();
      renderStageRail();
      renderPanels();
      if (viewMode === 'graph') renderGraphView();

      await Promise.all(
        wave.map(async (roomId) => {
          const room = roomMap.get(roomId);
          if (!room) return;
          const upstreamIds = wf.edges.filter((e) => e.to === roomId).map((e) => e.from);
          const upstreamText = upstreamIds.map((id) => summaryByRoom.get(id) || '').join('\n');
          const activeBots = room.tools.filter((t) => t.enabled);
          const results = [];

          for (const tool of activeBots) {
            if (!runState.running || runState.runToken !== token) return;
            const key = `${room.id}:${tool.id}`;
            runState.botStatus.set(key, 'running');
            campus.setBotStatus(room.id, tool.id, 'running');
            refreshLabelStates();

            await new Promise((res) => window.setTimeout(res, 520));
            if (!runState.running || runState.runToken !== token) return;

            const out = engine.executeTool(tool, brief, upstreamText);
            const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
            results.push({ toolId: tool.id, ...out, time });
            runState.outputs.set(room.id, [...results]);
            runState.botStatus.set(key, 'done');
            campus.setBotStatus(room.id, tool.id, 'done');
            refreshLabelStates();
            renderPanels();
          }

          summaryByRoom.set(room.id, results.map((r) => r.text).join('\n'));
          runState.roomStatus.set(room.id, 'done');
          campus.setRoomStatus(room.id, 'done');
        }),
      );

      if (!runState.running || runState.runToken !== token) return;
      runState.completedWaves = wi + 1;
      refreshLabelStates();
      renderStageRail();
      renderPanels();
      if (viewMode === 'graph') renderGraphView();

      const outEdges = wf.edges.filter((e) => wave.includes(e.from));
      if (outEdges.length > 0 && wi < validation.waves.length - 1) {
        outEdges.forEach((e) => campus.launchPacket(e.from, e.to));
        await new Promise((res) => window.setTimeout(res, 820));
      }
    }

    if (runState.runToken === token) {
      runState.running = false;
      $('btn-run-workflow').dataset.running = 'false';
      $('btn-run-label').textContent = 'اجرای ورک‌فلو';
      renderPanels();
      showToast('تمامی اتاق‌های ورک‌فلو با موفقیت اجرا شدند');
    }
  }

  // Add Agent Room Dialog.
  let chosenTheme = 'emerald';
  function openAddRoomDialog() {
    const dlg = $('add-room-dialog');
    const wf = getActiveWorkflow();
    const connectSelect = $('new-room-from');
    connectSelect.innerHTML =
      `<option value="">نقطه شروع (بدون اتاق قبلی)</option>` +
      wf.rooms.map((r) => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join('');
    if (wf.rooms.length > 0) connectSelect.value = wf.rooms[wf.rooms.length - 1].id;

    $('room-templates').innerHTML = engine.ROOM_TEMPLATES.map(
      (tpl) => `
      <button type="button" class="template-btn" data-tpl="${esc(tpl.templateId)}">
        <strong>${esc(tpl.title)}</strong>
        <span>${esc(tpl.role)} · ${engine.faNum(tpl.tools.length)} بات</span>
      </button>`,
    ).join('');

    $('theme-picker').innerHTML = Object.values(engine.THEME_PALETTES)
      .map(
        (pal) => `
      <button type="button" class="theme-dot-btn" data-theme="${pal.id}" aria-label="${pal.label}" aria-pressed="${pal.id === chosenTheme}" style="background:${pal.hex}"></button>`,
      )
      .join('');

    $('new-room-title').value = '';
    $('new-room-role').value = '';
    $('add-room-error').textContent = '';
    dlg.showModal();
  }

  function syncAllUI() {
    renderWorkflowSwitcher();
    rebuildLabelElements();
    renderStageRail();
    renderPanels();
    renderContextBanner();
    if (viewMode === 'graph') renderGraphView();
  }

  // Wire UI Events.
  $('wf-trigger').addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = $('wf-popover');
    const nextOpen = pop.hidden;
    pop.hidden = !nextOpen;
    $('wf-trigger').setAttribute('aria-expanded', String(nextOpen));
  });

  $('wf-popover').addEventListener('click', (e) => {
    const opt = e.target.closest('[data-wf-id]');
    if (!opt) return;
    $('wf-popover').hidden = true;
    $('wf-trigger').setAttribute('aria-expanded', 'false');
    appState = { ...appState, activeWorkflowId: opt.dataset.wfId };
    engine.saveState(appState);
    runState.running = false;
    runState.runToken++;
    runState.roomStatus.clear();
    runState.botStatus.clear();
    runState.outputs.clear();
    selectedRoomId = null;
    showRunPanel = false;
    $('btn-run-workflow').dataset.running = 'false';
    $('btn-run-label').textContent = 'اجرای ورک‌فلو';
    campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
    syncAllUI();
  });

  document.addEventListener('click', (e) => {
    const pop = $('wf-popover');
    if (!pop.hidden && !pop.contains(e.target) && !$('wf-trigger').contains(e.target)) {
      pop.hidden = true;
      $('wf-trigger').setAttribute('aria-expanded', 'false');
    }
  });

  $('btn-view-3d').addEventListener('click', () => setViewMode('3d'));
  $('btn-view-graph').addEventListener('click', () => setViewMode('graph'));
  $('btn-connect-mode').addEventListener('click', () => toggleConnectMode());
  $('btn-run-workflow').addEventListener('click', runFullWorkflow);
  $('command-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runFullWorkflow();
  });

  $('btn-open-add-room').addEventListener('click', openAddRoomDialog);
  $('btn-graph-add-room').addEventListener('click', openAddRoomDialog);
  $('btn-close-inspector').addEventListener('click', closePanels);
  $('btn-back-overview').addEventListener('click', closePanels);
  $('btn-close-run').addEventListener('click', closePanels);

  $('btn-copy-all').addEventListener('click', async () => {
    const wf = getActiveWorkflow();
    const text = wf.rooms
      .map((r) => {
        const outs = runState.outputs.get(r.id) || [];
        return outs.length ? `## ${r.title}\n` + outs.map((o) => `${o.title}:\n${o.text}`).join('\n\n') : '';
      })
      .filter(Boolean)
      .join('\n\n---\n\n');
    if (!text) return showToast('هنوز خروجی آماده نشده است');
    try {
      await navigator.clipboard.writeText(text);
      showToast('تمامی خروجی‌های ورک‌فلو کپی شد');
    } catch {
      showToast('خروجی آماده است');
    }
  });

  $('context-banner').addEventListener('click', (e) => {
    const act = e.target.closest('[data-banner-act]')?.dataset.bannerAct;
    if (act === 'exit-connect') toggleConnectMode(false);
    else if (act === 'back-overview') closePanels();
  });

  $('btn-fit-camera').addEventListener('click', () => {
    if (selectedRoomId) closePanels();
    else campus.focusOverview(false);
  });
  $('btn-zoom-in').addEventListener('click', () => campus.zoomBy(1.22));
  $('btn-zoom-out').addEventListener('click', () => campus.zoomBy(0.82));
  $('btn-zen-toggle').addEventListener('click', () => {
    dockCollapsed = !dockCollapsed;
    $('command-shell').dataset.collapsed = String(dockCollapsed);
    $('btn-zen-toggle').setAttribute('aria-pressed', String(dockCollapsed));
  });

  $('stage-rail').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-room-jump]');
    if (btn) handleRoomClick(btn.dataset.roomJump);
  });

  $('graph-board').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-graph-enter]');
    if (btn) selectRoom(btn.dataset.graphEnter);
  });

  document.querySelectorAll('#room-inspector .panel-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      inspectorTab = btn.dataset.tab;
      renderPanels();
    });
  });

  $('inspector-body').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || !selectedRoomId) return;
    const act = btn.dataset.act;
    const wf = getActiveWorkflow();

    if (act === 'run-bot') runSingleToolBot(selectedRoomId, btn.dataset.tool);
    else if (act === 'show-add-bot') {
      showAddBotForm = true;
      renderPanels();
    } else if (act === 'cancel-add-bot') {
      showAddBotForm = false;
      renderPanels();
    } else if (act === 'toggle-bot') {
      const res = engine.toggleToolBotEnabled(wf, selectedRoomId, btn.dataset.tool);
      if (res.ok) {
        updateActiveWorkflow(res.workflow, { keepCamera: true });
        showToast(res.enabled ? 'بات ابزار روشن شد' : 'بات ابزار در حالت استراحت قرار گرفت');
      }
    } else if (act === 'remove-bot') {
      const res = engine.removeToolBotFromRoom(wf, selectedRoomId, btn.dataset.tool);
      if (res.ok) {
        updateActiveWorkflow(res.workflow, { keepCamera: true });
        showToast('بات ابزار حذف شد');
      } else showToast(res.error);
    } else if (act === 'connect-out') {
      const res = engine.addEdge(wf, selectedRoomId, btn.dataset.target);
      if (res.ok) {
        updateActiveWorkflow(res.workflow, { keepCamera: true });
        showToast('اتصال برقرار شد');
      } else showToast(res.error);
    } else if (act === 'disconnect-out') {
      const res = engine.removeEdge(wf, selectedRoomId, btn.dataset.target);
      if (res.ok) {
        updateActiveWorkflow(res.workflow, { keepCamera: true });
        showToast('اتصال قطع شد');
      }
    } else if (act === 'delete-room') {
      const res = engine.removeRoomFromWorkflow(wf, selectedRoomId);
      if (res.ok) {
        selectedRoomId = null;
        updateActiveWorkflow(res.workflow, { keepCamera: false });
        showToast('اتاق حذف شد');
      } else showToast(res.error);
    }
  });

  $('inspector-body').addEventListener('submit', (e) => {
    if (e.target.id !== 'add-bot-form' || !selectedRoomId) return;
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    if (!name) {
      $('add-bot-error').textContent = 'نام بات ابزار را وارد کنید.';
      return;
    }
    const res = engine.addToolBotToRoom(getActiveWorkflow(), selectedRoomId, {
      name,
      desc: form.desc.value.trim(),
      accessory: form.accessory.value,
    });
    if (!res.ok) {
      $('add-bot-error').textContent = res.error;
      return;
    }
    showAddBotForm = false;
    updateActiveWorkflow(res.workflow, { keepCamera: true });
    showToast(`بات «${name}» به اتاق اضافه شد`);
  });

  $('btn-close-add-room').addEventListener('click', () => $('add-room-dialog').close());
  $('btn-cancel-add-room').addEventListener('click', () => $('add-room-dialog').close());

  $('room-templates').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tpl]');
    if (!btn) return;
    const tpl = engine.ROOM_TEMPLATES.find((t) => t.templateId === btn.dataset.tpl);
    if (!tpl) return;
    const res = engine.addRoomToWorkflow(getActiveWorkflow(), {
      title: tpl.title,
      role: tpl.role,
      theme: tpl.theme,
      tools: tpl.tools,
      connectFromId: $('new-room-from').value,
    });
    if (!res.ok) {
      $('add-room-error').textContent = res.error;
      return;
    }
    $('add-room-dialog').close();
    updateActiveWorkflow(res.workflow, { keepCamera: false });
    selectRoom(res.roomId);
    showToast(`${tpl.title} به ورک‌فلو اضافه شد`);
  });

  $('theme-picker').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    chosenTheme = btn.dataset.theme;
    $('theme-picker').querySelectorAll('[data-theme]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.theme === chosenTheme));
    });
  });

  $('add-room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('new-room-title').value.trim();
    if (!title) {
      $('add-room-error').textContent = 'لطفاً نام اتاق کار را وارد کنید.';
      return;
    }
    const res = engine.addRoomToWorkflow(getActiveWorkflow(), {
      title,
      role: $('new-room-role').value.trim() || 'ایجنت تخصصی ورک‌فلو',
      theme: chosenTheme,
      connectFromId: $('new-room-from').value,
    });
    if (!res.ok) {
      $('add-room-error').textContent = res.error;
      return;
    }
    $('add-room-dialog').close();
    updateActiveWorkflow(res.workflow, { keepCamera: false });
    selectRoom(res.roomId);
    showToast(`اتاق «${title}» ساخته شد`);
  });

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Escape' && !$('add-room-dialog').open) {
      if (connectMode) toggleConnectMode(false);
      else if (selectedRoomId || showRunPanel) closePanels();
    } else if (e.key.toLowerCase() === 'h' && !$('add-room-dialog').open) {
      $('btn-zen-toggle').click();
    }
  });

  window.addEventListener('resize', () => {
    if (viewMode === 'graph') drawGraphEdges(getActiveWorkflow());
  });

  campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
  syncAllUI();
})();
