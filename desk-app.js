// 2D Workspace Desk controller for Studio Nova.
// Uses the exact same NovaWorkflowEngine and localStorage state as the 3D Campus (index.html).
(function () {
  const engine = window.NovaWorkflowEngine;
  if (!engine) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ACCESSORY_LABELS = {
    glasses: 'ایجنت پژوهشگر',
    hexhud: 'ایجنت تحلیل‌گر داده',
    beret: 'ایجنت طراح محصول',
    headphones: 'ایجنت محتوا و ارتباطات',
    sprout: 'ایجنت مدیر محصول',
    radar: 'ایجنت رشد و بازار',
    stylus: 'ایجنت معمار سیستم',
    star: 'ایجنت راهبر تیم',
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
  let selectedRoomId = getActiveWorkflow()?.rooms[0]?.id || null;
  let detailTab = 'room'; // 'room' | 'outputs'
  let roomFilter = 'all'; // 'all' | 'active'
  let searchQuery = '';
  let showAddBotForm = false;
  let chosenTheme = 'emerald';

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

  function updateActiveWorkflow(nextWorkflow) {
    appState = {
      ...appState,
      workflows: appState.workflows.map((w) => (w.id === nextWorkflow.id ? nextWorkflow : w)),
    };
    engine.saveState(appState);
    if (!nextWorkflow.rooms.some((r) => r.id === selectedRoomId)) {
      selectedRoomId = nextWorkflow.rooms[0]?.id || null;
    }
    renderAll();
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
    }, 2500);
  }

  function setSidebarOpen(open) {
    const sb = $('desk-sidebar');
    const bg = $('drawer-backdrop');
    sb.dataset.open = String(open);
    bg.hidden = !open;
    $('btn-open-sidebar').setAttribute('aria-expanded', String(open));
  }

  function renderSidebar() {
    const wf = getActiveWorkflow();
    $('workflow-nav').innerHTML = appState.workflows.length
      ? appState.workflows
          .map(
            (w) => `
      <button type="button" class="sb-item" data-switch-wf="${esc(w.id)}" aria-current="${wf && w.id === wf.id}">
        <span class="sb-item-start">
          <span class="sb-item-title">${esc(w.name)}</span>
        </span>
        <span class="sb-item-meta tabular">${engine.faNum(w.rooms.length)} اتاق</span>
      </button>`,
          )
          .join('')
      : '<div class="muted-line" style="padding:6px 10px;">هنوز ورک‌فلویی ساخته نشده</div>';

    $('rooms-nav').innerHTML = wf?.rooms?.length
      ? wf.rooms
          .map((room) => {
            const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
            const activeCount = room.tools.filter((t) => t.enabled).length;
            return `
        <button type="button" class="sb-item" data-select-room="${esc(room.id)}" aria-current="${room.id === selectedRoomId}">
          <span class="sb-item-start">
            <span class="sb-swatch" style="background:${pal.hex}"></span>
            <span class="sb-item-title">${esc(room.title)}</span>
          </span>
          <span class="sb-item-meta tabular">${engine.faNum(activeCount)} ایجنت</span>
        </button>`;
          })
          .join('')
      : '<div class="muted-line" style="padding:6px 10px;">اتاقی وجود ندارد</div>';
  }

  function renderHeaderAndPipeline() {
    const wf = getActiveWorkflow();
    if (!wf) {
      $('crumb-workflow').textContent = 'میز کار خالی';
      $('wf-heading').textContent = 'فضای کاری خالی';
      $('wf-summary').textContent = 'برای شروع، یک ورک‌فلو بسازید یا به طراح گرافیکی استودیو نوا بروید.';
      $('wf-metrics').innerHTML = `
        <span><strong>۰</strong> اتاق</span>
        <span aria-hidden="true">·</span>
        <span><strong>۰</strong> ایجنت</span>
      `;
      const briefInput = $('brief-input');
      if (document.activeElement !== briefInput) {
        briefInput.value = '';
      }
      $('pipeline-strip').innerHTML = '';
      return;
    }

    const { waves } = engine.validateWorkflowGraph(wf);
    const totalBots = wf.rooms.reduce((sum, r) => sum + r.tools.length, 0);
    const activeBots = wf.rooms.reduce((sum, r) => sum + r.tools.filter((t) => t.enabled).length, 0);

    $('crumb-workflow').textContent = wf.name;
    $('wf-heading').textContent = wf.name;
    $('wf-summary').textContent = wf.subtitle;
    $('wf-metrics').innerHTML = `
      <span><strong>${engine.faNum(wf.rooms.length)}</strong> اتاق</span>
      <span aria-hidden="true">·</span>
      <span><strong>${engine.faNum(activeBots)}</strong> از ${engine.faNum(totalBots)} ایجنت فعال</span>
      <span aria-hidden="true">·</span>
      <span><strong>${engine.faNum(wf.edges.length)}</strong> مسیر اتصال</span>
    `;

    const briefInput = $('brief-input');
    if (document.activeElement !== briefInput) {
      briefInput.value = wf.brief || '';
    }

    const byId = new Map(wf.rooms.map((r) => [r.id, r]));
    $('pipeline-strip').innerHTML = waves.length
      ? waves
          .map((wave, wi) => {
            const chips = wave
              .map((roomId) => {
                const room = byId.get(roomId);
                if (!room) return '';
                const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
                const st = runState.roomStatus.get(room.id) || 'idle';
                return `
            <button type="button" class="pipe-node" data-select-room="${esc(room.id)}" data-selected="${room.id === selectedRoomId}" data-status="${st}">
              <span class="pipe-bar" style="background:${pal.hex}"></span>
              <span>${esc(room.title.replace('اتاق ', ''))}</span>
            </button>`;
              })
              .join('');
            return `<div class="pipe-wave">${wi > 0 ? '<span class="pipe-arrow" aria-hidden="true">←</span>' : ''}${chips}</div>`;
          })
          .join('')
      : '<div class="muted-line">اولین اتاق را اضافه کنید تا زنجیره اجرا ساخته شود.</div>';
  }

  function renderRoomsGrid() {
    const wf = getActiveWorkflow();
    const grid = $('rooms-grid');
    if (!wf) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <div>هنوز هیچ ورک‌فلو یا اتاق کاری ساخته نشده است.</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn-primary" data-create-first-wf>+ ساخت اولین ورک‌فلو</button>
            <a class="btn-secondary" href="index.html">ورود به طراح گرافیکی</a>
          </div>
        </div>`;
      return;
    }

    if (wf.rooms.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <div>این ورک‌فلو هنوز اتاقی ندارد. اولین اتاق کار خود را بسازید.</div>
          <button type="button" class="btn-primary" data-open-add-room>+ ساخت اولین اتاق</button>
        </div>`;
      return;
    }

    const q = searchQuery.trim().toLowerCase();

    const filteredRooms = wf.rooms.filter((room) => {
      if (roomFilter === 'active' && !(runState.outputs.get(room.id)?.length > 0)) return false;
      if (!q) return true;
      const inRoom = room.title.toLowerCase().includes(q) || room.role.toLowerCase().includes(q);
      const inBot = room.tools.some((t) => t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q));
      return inRoom || inBot;
    });

    if (filteredRooms.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <div>${roomFilter === 'active' ? 'هنوز خروجی برای هیچ اتاقی ثبت نشده است.' : 'اتاق یا ابزاری با این عبارت پیدا نشد.'}</div>
          <button type="button" class="btn-secondary" data-clear-filter>نمایش همه اتاق‌ها</button>
        </div>`;
      return;
    }

    grid.innerHTML = filteredRooms
      .map((room) => {
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const st = runState.roomStatus.get(room.id) || 'idle';
        const outCount = wf.edges.filter((e) => e.from === room.id).length;
        const inCount = wf.edges.filter((e) => e.to === room.id).length;

        const botRows = room.tools
          .map((tool) => {
            const key = `${room.id}:${tool.id}`;
            const bst = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
            const svgPath = ACCESSORY_ICONS[tool.accessory] || ACCESSORY_ICONS.star;
            return `
            <div class="bot-row" data-enabled="${tool.enabled}">
              <div class="bot-row-id">
                <span class="bot-avatar" style="background:${pal.hex}24; color:${pal.hex}; border: 1px solid ${pal.hex}44">
                  <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true">${svgPath}</svg>
                </span>
                <div style="min-width:0;">
                  <div class="bot-row-name">${esc(tool.name)}</div>
                  <div class="bot-row-sub">${ACCESSORY_LABELS[tool.accessory] || 'ایجنت'} · ${STATUS_TEXT[bst] || 'آماده'}</div>
                </div>
              </div>
              <div class="bot-row-actions">
                <button
                  type="button"
                  role="switch"
                  class="switch"
                  aria-checked="${tool.enabled}"
                  aria-label="روشن یا خاموش کردن ${esc(tool.name)}"
                  data-act="toggle-bot"
                  data-room="${esc(room.id)}"
                  data-tool="${esc(tool.id)}"
                ></button>
                <button
                  type="button"
                  class="mini-play-btn"
                  data-act="run-bot"
                  data-room="${esc(room.id)}"
                  data-tool="${esc(tool.id)}"
                  ${!tool.enabled || runState.running ? 'disabled' : ''}
                >▶ اجرا</button>
              </div>
            </div>`;
          })
          .join('');

        return `
        <article class="room-card" data-room-id="${esc(room.id)}" data-selected="${room.id === selectedRoomId}" data-status="${st}">
          <div class="room-card-top" style="background:${pal.hex}"></div>
          <div class="room-card-body">
            <div class="room-card-head">
              <button type="button" class="room-select-btn" data-select-room="${esc(room.id)}">
                <span class="room-card-title">${esc(room.title)}</span>
                <span class="room-card-role">${esc(room.role)}</span>
              </button>
              <span class="status-text">${STATUS_TEXT[st] || 'آماده'}</span>
            </div>
            <div class="room-meta-line tabular">
              <span>${engine.faNum(room.tools.filter((t) => t.enabled).length)} ابزار فعال</span>
              <span aria-hidden="true">·</span>
              <span>${inCount > 0 ? `${engine.faNum(inCount)} ورودی` : 'شروع ورک‌فلو'}</span>
              <span aria-hidden="true">·</span>
              <span>${outCount > 0 ? `${engine.faNum(outCount)} خروجی` : 'مرحله پایانی'}</span>
            </div>
            <div class="bot-rows">${botRows}</div>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderDetailPanel() {
    const wf = getActiveWorkflow();
    document.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.detailTab === detailTab));
    });

    const body = $('detail-body');
    if (!wf) {
      body.innerHTML = `<div class="empty-state">ابتدا یک ورک‌فلو بسازید تا جزئیات اتاق‌ها نمایش داده شود.</div>`;
      return;
    }

    if (detailTab === 'outputs') {
      const pct = runState.totalWaves > 0 ? Math.round((runState.completedWaves / runState.totalWaves) * 100) : 0;
      const anyOutputs = wf.rooms.some((r) => (runState.outputs.get(r.id) || []).length > 0);
      const progressHtml =
        runState.running || anyOutputs
          ? `
          <div style="display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between; font-size:12.5px; font-weight:700;">
              <span>${runState.running ? `در حال اجرا · مرحله ${engine.faNum(Math.min(runState.completedWaves + 1, runState.totalWaves))} از ${engine.faNum(runState.totalWaves)}` : 'گزارش خروجی ورک‌فلو'}</span>
              <button type="button" class="text-action" data-act="copy-all">کپی خروجی کامل</button>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${runState.running ? Math.max(pct, 16) : 100}%"></div></div>
          </div>`
          : '';

      const blocks = wf.rooms
        .map((room) => {
          const outs = runState.outputs.get(room.id) || [];
          const st = runState.roomStatus.get(room.id) || 'idle';
          if (!outs.length && st === 'idle') return '';
          const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
          return `
          <div style="display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between; font-size:13px; font-weight:800;">
              <span style="display:inline-flex; align-items:center; gap:7px;">
                <span class="sb-swatch" style="background:${pal.hex}"></span>
                ${esc(room.title)}
              </span>
              <span class="status-text">${STATUS_TEXT[st] || 'آماده'}</span>
            </div>
            ${
              outs.length
                ? outs
                    .map(
                      (o) => `
                  <div class="output-block">
                    <div class="output-block-head">
                      <span>${esc(o.title)}</span>
                      <span class="sb-item-meta tabular">${esc(o.time)}</span>
                    </div>
                    <div>${esc(o.text)}</div>
                    ${
                      o.swatches
                        ? `<div class="swatch-row">${o.swatches
                            .map((s) => `<span class="swatch-chip" style="background:${s.color}" title="${esc(s.label)}"></span>`)
                            .join('')}</div>`
                        : ''
                    }
                  </div>`,
                    )
                    .join('')
                : `<div class="muted-line">ایجنت‌ها و ابزارهای این اتاق در حال پردازش هستند…</div>`
            }
          </div>`;
        })
        .filter(Boolean)
        .join('');

      body.innerHTML =
        progressHtml +
        (blocks ||
          `<div class="empty-state">
            <div>هنوز هیچ ابزار یا ورک‌فلویی اجرا نشده است.</div>
            <button type="button" class="btn-primary" data-act="run-wf-inline">اجرای ورک‌فلو</button>
          </div>`);
      return;
    }

    // Room Management Tab
    const room = wf.rooms.find((r) => r.id === selectedRoomId) || wf.rooms[0];
    if (!room) {
      body.innerHTML = `<div class="empty-state">اتاقی برای نمایش وجود ندارد.</div>`;
      return;
    }
    const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
    const roomOutputs = runState.outputs.get(room.id) || [];
    const others = wf.rooms.filter((r) => r.id !== room.id);
    const outgoing = new Set(wf.edges.filter((e) => e.from === room.id).map((e) => e.to));

    const addBotHtml =
      room.tools.length >= 4
        ? `<p class="muted-line">ظرفیت این اتاق تکمیل است (حداکثر ۴ ایجنت و ابزار).</p>`
        : showAddBotForm
          ? `
          <form id="add-bot-form" class="subform">
            <div class="field">
              <label for="new-bot-name">نام ایجنت / ابزار جدید</label>
              <input id="new-bot-name" name="name" maxlength="28" placeholder="مثلاً: تحلیلگر SQL (Mixpanel)" required />
            </div>
            <div class="field">
              <label for="new-bot-desc">مأموریت و ابزار متصل</label>
              <input id="new-bot-desc" name="desc" maxlength="70" placeholder="مثلاً: بررسی نرخ تبدیل و ارسال خلاصه به Slack" />
            </div>
            <div class="field">
              <label for="new-bot-acc">نقش کاراکتر ایجنت</label>
              <select id="new-bot-acc" name="accessory">
                ${engine.BOT_ACCESSORIES.map((acc) => `<option value="${acc}">${ACCESSORY_LABELS[acc] || acc}</option>`).join('')}
              </select>
            </div>
            <div id="add-bot-error" class="form-error" aria-live="polite"></div>
            <div style="display:flex; gap:8px;">
              <button type="submit" class="btn-primary" style="flex:1; height:36px;">افزودن به اتاق</button>
              <button type="button" class="btn-secondary" style="height:36px;" data-act="cancel-add-bot">انصراف</button>
            </div>
          </form>`
          : `<button type="button" class="btn-secondary" style="width:100%;" data-act="show-add-bot">+ افزودن ایجنت و ابزار جدید</button>`;

    const botManageRows = room.tools.length
      ? room.tools
          .map(
            (tool) => `
        <div class="conn-row">
          <div style="min-width:0;">
            <div style="font-size:13px; font-weight:750;">${esc(tool.name)}</div>
            <div class="bot-row-sub">${esc(tool.desc)}</div>
          </div>
          <button type="button" class="mini-del-btn" data-act="remove-bot" data-room="${esc(room.id)}" data-tool="${esc(tool.id)}">حذف</button>
        </div>`,
          )
          .join('')
      : '<p class="muted-line">هنوز ایجنت یا ابزاری در این اتاق نیست. از دکمه زیر بسازید.</p>';

    const connRows = others
      .map((other) => {
        const opal = engine.THEME_PALETTES[other.theme] || engine.THEME_PALETTES.teal;
        const isConnected = outgoing.has(other.id);
        const cyclic = !isConnected && engine.wouldCreateCycle(wf, room.id, other.id);
        return `
          <div class="conn-row">
            <span class="conn-row-id">
              <span class="pipe-bar" style="background:${opal.hex}"></span>
              <span>${esc(other.title)}</span>
            </span>
            <button
              type="button"
              class="${isConnected ? 'mini-del-btn' : 'mini-play-btn'}"
              data-act="${isConnected ? 'disconnect-out' : 'connect-out'}"
              data-target="${esc(other.id)}"
              ${cyclic ? 'disabled' : ''}
            >${isConnected ? 'قطع اتصال' : cyclic ? 'حلقه غیرمجاز' : 'اتصال ←'}</button>
          </div>`;
      })
      .join('');

    const latestOutputHtml = roomOutputs.length
      ? `
        <div style="display:flex; flex-direction:column; gap:8px;">
          <h4 class="sub-heading">آخرین خروجی این اتاق</h4>
          <div class="output-block">
            <div class="output-block-head">
              <span>${esc(roomOutputs[0].title)}</span>
              <span class="sb-item-meta tabular">${esc(roomOutputs[0].time)}</span>
            </div>
            <div>${esc(roomOutputs[0].text)}</div>
            ${
              roomOutputs[0].swatches
                ? `<div class="swatch-row">${roomOutputs[0].swatches
                    .map((s) => `<span class="swatch-chip" style="background:${s.color}" title="${esc(s.label)}"></span>`)
                    .join('')}</div>`
                : ''
            }
          </div>
        </div>`
      : '';

    body.innerHTML = `
      <div class="detail-head">
        <div class="detail-badge" style="background:${pal.hex}">${esc(room.title.replace('اتاق ', '').slice(0, 2))}</div>
        <div>
          <h3>${esc(room.title)}</h3>
          <p>${esc(room.role)}</p>
        </div>
      </div>

      ${latestOutputHtml}

      <div style="display:flex; flex-direction:column; gap:8px;">
        <h4 class="sub-heading">ابزارها و ایجنت‌های این اتاق (${engine.faNum(room.tools.length)} از ۴)</h4>
        <div class="conn-list">${botManageRows}</div>
        ${addBotHtml}
      </div>

      <div style="display:flex; flex-direction:column; gap:8px;">
        <h4 class="sub-heading">ارسال خروجی به اتاق‌های بعدی</h4>
        <div class="conn-list">${connRows || '<p class="muted-line">اتاق دیگری در این ورک‌فلو نیست.</p>'}</div>
      </div>

      <button type="button" class="mini-del-btn" data-act="delete-room" style="align-self:flex-start;">حذف این اتاق از ورک‌فلو</button>
    `;
  }

  function renderAll() {
    renderSidebar();
    renderHeaderAndPipeline();
    renderRoomsGrid();
    renderDetailPanel();
  }

  // Run single Tool-Bot.
  async function runSingleToolBot(roomId, toolId) {
    if (runState.running) return;
    const wf = getActiveWorkflow();
    const room = wf.rooms.find((r) => r.id === roomId);
    const tool = room?.tools.find((t) => t.id === toolId);
    if (!room || !tool || !tool.enabled) return;

    const brief = $('brief-input').value.trim() || wf.brief;
    if (brief !== wf.brief) {
      updateActiveWorkflow({ ...wf, brief });
    }

    selectedRoomId = roomId;
    const key = `${room.id}:${tool.id}`;
    runState.roomStatus.set(room.id, 'running');
    runState.botStatus.set(key, 'running');
    renderAll();

    await new Promise((r) => window.setTimeout(r, 420));

    const result = engine.executeTool(tool, brief);
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const list = (runState.outputs.get(room.id) || []).filter((o) => o.toolId !== tool.id);
    list.unshift({ toolId: tool.id, ...result, time });
    runState.outputs.set(room.id, list);
    runState.roomStatus.set(room.id, 'done');
    runState.botStatus.set(key, 'done');
    renderAll();
    showToast(`خروجی «${tool.name}» آماده شد`);
  }

  // Run Full Workflow across parallel waves.
  async function runFullWorkflow() {
    if (runState.running) {
      runState.running = false;
      runState.runToken++;
      $('btn-run-workflow').dataset.running = 'false';
      $('btn-run-label').textContent = 'اجرای ورک‌فلو';
      showToast('اجرای ورک‌فلو متوقف شد');
      renderAll();
      return;
    }

    const wf = getActiveWorkflow();
    if (!wf) {
      showToast('ابتدا یک ورک‌فلو بسازید');
      return;
    }
    const briefInput = $('brief-input');
    const brief = briefInput.value.trim();
    if (!brief) {
      briefInput.focus();
      showToast('ابتدا موضوع ورک‌فلو را بنویسید');
      return;
    }
    if (brief !== wf.brief) {
      updateActiveWorkflow({ ...wf, brief });
    }

    const validation = engine.validateWorkflowGraph(wf);
    if (!validation.valid) {
      showToast(validation.error);
      return;
    }

    const token = ++runState.runToken;
    runState.running = true;
    runState.completedWaves = 0;
    runState.totalWaves = validation.waves.length;
    runState.roomStatus.clear();
    runState.botStatus.clear();
    runState.outputs.clear();

    detailTab = 'outputs';
    $('btn-run-workflow').dataset.running = 'true';
    $('btn-run-label').textContent = 'توقف اجرا';
    renderAll();

    const roomMap = new Map(wf.rooms.map((r) => [r.id, r]));
    const summaryByRoom = new Map();

    for (let wi = 0; wi < validation.waves.length; wi++) {
      if (!runState.running || runState.runToken !== token) return;
      const wave = validation.waves[wi];
      wave.forEach((id) => runState.roomStatus.set(id, 'running'));
      renderAll();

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
            renderAll();

            await new Promise((r) => window.setTimeout(r, 340));
            if (!runState.running || runState.runToken !== token) return;

            const out = engine.executeTool(tool, brief, upstreamText);
            const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
            results.push({ toolId: tool.id, ...out, time });
            runState.outputs.set(room.id, [...results]);
            runState.botStatus.set(key, 'done');
            renderAll();
          }

          summaryByRoom.set(room.id, results.map((r) => r.text).join('\n'));
          runState.roomStatus.set(room.id, 'done');
        }),
      );

      if (!runState.running || runState.runToken !== token) return;
      runState.completedWaves = wi + 1;
      renderAll();
    }

    if (runState.runToken === token) {
      runState.running = false;
      $('btn-run-workflow').dataset.running = 'false';
      $('btn-run-label').textContent = 'اجرای ورک‌فلو';
      renderAll();
      showToast('تمامی اتاق‌های ورک‌فلو با موفقیت اجرا شدند');
    }
  }

  // Add Agent Room Dialog.
  function ensureActiveWorkflowForRoom() {
    let wf = getActiveWorkflow();
    if (!wf) {
      const created = engine.createWorkflow(appState, { name: 'ورک‌فلو اول من', brief: '' });
      if (!created.ok) return null;
      appState = created.state;
      engine.saveState(appState);
      wf = created.workflow;
      renderAll();
    }
    return wf;
  }

  function openAddRoomDialog() {
    const dlg = $('add-room-dialog');
    const wf = ensureActiveWorkflowForRoom();
    if (!wf) return;
    const sel = $('new-room-from');
    sel.innerHTML =
      `<option value="">نقطه شروع (بدون اتاق قبلی)</option>` +
      wf.rooms.map((r) => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join('');
    if (wf.rooms.length > 0) sel.value = wf.rooms[wf.rooms.length - 1].id;

    $('room-templates').innerHTML = engine.ROOM_TEMPLATES.map(
      (tpl) => `
      <button type="button" class="template-btn" data-tpl="${esc(tpl.templateId)}">
        <strong>${esc(tpl.title)}</strong>
        <span>${esc(tpl.role)} · ${engine.faNum(tpl.tools.length)} ابزار متصل</span>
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

  // Event Wiring.
  $('btn-open-sidebar').addEventListener('click', () => setSidebarOpen(true));
  $('btn-close-sidebar').addEventListener('click', () => setSidebarOpen(false));
  $('drawer-backdrop').addEventListener('click', () => setSidebarOpen(false));

  $('desk-sidebar').addEventListener('click', (e) => {
    const wfBtn = e.target.closest('[data-switch-wf]');
    if (wfBtn) {
      appState = { ...appState, activeWorkflowId: wfBtn.dataset.switchWf };
      engine.saveState(appState);
      runState.running = false;
      runState.runToken++;
      runState.roomStatus.clear();
      runState.botStatus.clear();
      runState.outputs.clear();
      $('btn-run-workflow').dataset.running = 'false';
      $('btn-run-label').textContent = 'اجرای ورک‌فلو';
      selectedRoomId = getActiveWorkflow()?.rooms[0]?.id || null;
      showAddBotForm = false;
      detailTab = 'room';
      setSidebarOpen(false);
      renderAll();
      return;
    }

    const roomBtn = e.target.closest('[data-select-room]');
    if (roomBtn) {
      selectedRoomId = roomBtn.dataset.selectRoom;
      detailTab = 'room';
      showAddBotForm = false;
      setSidebarOpen(false);
      renderAll();
    }
  });

  $('pipeline-strip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-select-room]');
    if (!btn) return;
    selectedRoomId = btn.dataset.selectRoom;
    detailTab = 'room';
    showAddBotForm = false;
    renderAll();
  });

  $('desk-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderRoomsGrid();
  });

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      roomFilter = btn.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.filter === roomFilter));
      });
      renderRoomsGrid();
    });
  });

  document.querySelectorAll('[data-detail-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      detailTab = btn.dataset.detailTab;
      renderDetailPanel();
    });
  });

  $('rooms-grid').addEventListener('click', (e) => {
    if (e.target.closest('[data-create-first-wf]')) {
      const created = engine.createWorkflow(appState, { name: 'ورک‌فلو اول من', brief: '' });
      if (created.ok) {
        appState = created.state;
        engine.saveState(appState);
        renderAll();
        openAddRoomDialog();
      }
      return;
    }

    if (e.target.closest('[data-open-add-room]')) {
      openAddRoomDialog();
      return;
    }

    if (e.target.closest('[data-clear-filter]')) {
      roomFilter = 'all';
      searchQuery = '';
      $('desk-search').value = '';
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.filter === 'all'));
      });
      renderRoomsGrid();
      return;
    }

    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      const act = actBtn.dataset.act;
      const roomId = actBtn.dataset.room;
      const toolId = actBtn.dataset.tool;
      if (act === 'toggle-bot') {
        const res = engine.toggleToolBotEnabled(getActiveWorkflow(), roomId, toolId);
        if (res.ok) {
          updateActiveWorkflow(res.workflow);
          showToast(res.enabled ? 'ابزار و ایجنت فعال شد' : 'ابزار در حالت آماده به کار قرار گرفت');
        }
      } else if (act === 'run-bot') {
        runSingleToolBot(roomId, toolId);
      }
      return;
    }

    const roomBtn = e.target.closest('[data-select-room]');
    if (roomBtn) {
      selectedRoomId = roomBtn.dataset.selectRoom;
      detailTab = 'room';
      showAddBotForm = false;
      renderAll();
    }
  });

  $('detail-body').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const wf = getActiveWorkflow();

    if (act === 'run-wf-inline') {
      runFullWorkflow();
    } else if (act === 'copy-all') {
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
    } else if (act === 'show-add-bot') {
      showAddBotForm = true;
      renderDetailPanel();
    } else if (act === 'cancel-add-bot') {
      showAddBotForm = false;
      renderDetailPanel();
    } else if (act === 'remove-bot') {
      const res = engine.removeToolBotFromRoom(wf, btn.dataset.room, btn.dataset.tool);
      if (res.ok) {
        updateActiveWorkflow(res.workflow);
        showToast('ابزار از اتاق حذف شد');
      } else showToast(res.error);
    } else if (act === 'connect-out' && selectedRoomId) {
      const res = engine.addEdge(wf, selectedRoomId, btn.dataset.target);
      if (res.ok) {
        updateActiveWorkflow(res.workflow);
        showToast('اتصال برقرار شد');
      } else showToast(res.error);
    } else if (act === 'disconnect-out' && selectedRoomId) {
      const res = engine.removeEdge(wf, selectedRoomId, btn.dataset.target);
      if (res.ok) {
        updateActiveWorkflow(res.workflow);
        showToast('اتصال قطع شد');
      }
    } else if (act === 'delete-room' && selectedRoomId) {
      const res = engine.removeRoomFromWorkflow(wf, selectedRoomId);
      if (res.ok) {
        updateActiveWorkflow(res.workflow);
        showToast('اتاق حذف شد');
      } else showToast(res.error);
    }
  });

  $('detail-body').addEventListener('submit', (e) => {
    if (e.target.id !== 'add-bot-form' || !selectedRoomId) return;
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    if (!name) {
      $('add-bot-error').textContent = 'نام ایجنت یا ابزار را وارد کنید.';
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
    updateActiveWorkflow(res.workflow);
    showToast(`ایجنت و ابزار «${name}» به اتاق اضافه شد`);
  });

  $('btn-run-workflow').addEventListener('click', runFullWorkflow);
  $('brief-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runFullWorkflow();
  });

  $('btn-add-room').addEventListener('click', openAddRoomDialog);
  $('btn-sidebar-add-room').addEventListener('click', () => {
    setSidebarOpen(false);
    openAddRoomDialog();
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
    selectedRoomId = res.roomId;
    detailTab = 'room';
    updateActiveWorkflow(res.workflow);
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
    selectedRoomId = res.roomId;
    detailTab = 'room';
    updateActiveWorkflow(res.workflow);
    showToast(`اتاق «${title}» اضافه شد`);
  });

  // Sync automatically if edited in 3D view in another tab.
  window.addEventListener('storage', (e) => {
    if (e.key === engine.STORAGE_KEY) {
      appState = engine.loadState();
      const wf = getActiveWorkflow();
      if (!wf || !wf.rooms.some((r) => r.id === selectedRoomId)) {
        selectedRoomId = wf?.rooms[0]?.id || null;
      }
      renderAll();
    }
  });

  // Keyboard shortcut Ctrl+K / Cmd+K for search.
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('desk-search').focus();
    }
  });

  renderAll();
})();
