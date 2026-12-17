(function (root) {
  'use strict';

  const D = root.NovaData;
  const TPL = root.NovaTemplates;
  const { L, pick } = D;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // =========================================================================
  // 1. KNOWLEDGE BASE UI
  // =========================================================================
  function createKnowledgeUI({ container, store, getLang, onToast, onNavigate }) {
    let selectedFolder = 'all';
    let search = '';
    let selectedDocId = null;
    let editMode = false;
    let showCreate = false;

    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const docs = ws.knowledgeDocs || [];
      const folders = Array.from(new Set(docs.map((d) => d.folder || 'General')));
      const q = search.trim().toLowerCase();
      const filtered = docs.filter((d) => {
        if (selectedFolder !== 'all' && (d.folder || 'General') !== selectedFolder) return false;
        if (!q) return true;
        return pick(d.title, lang).toLowerCase().includes(q)
          || pick(d.content, lang).toLowerCase().includes(q)
          || (d.tags || []).some((t) => t.toLowerCase().includes(q));
      });

      if (!selectedDocId || !docs.some((d) => d.id === selectedDocId)) {
        selectedDocId = filtered[0]?.id || docs[0]?.id || null;
      }
      const activeDoc = docs.find((d) => d.id === selectedDocId) || null;

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('پایگاه دانش سازمانی', 'Knowledge Base')}</h2>
              <p class="nv-sub">${tr('مدیریت اسناد، راهنماها و دسترسی ایجنت‌ها و اتاق‌ها (ذخیره‌سازی محلی)', 'Manage briefs, playbooks, and room/agent knowledge access (local storage)')}</p>
            </div>
            <div class="nv-head-actions">
              <label class="nv-btn nv-btn-ghost" style="cursor:pointer;">
                ${tr('وارد کردن فایل (.md/.txt)', 'Import File (.md/.txt)')}
                <input type="file" id="kb-file-import" accept=".md,.txt,.json,.csv" style="display:none" />
              </label>
              <button type="button" class="nv-btn nv-btn-primary" data-kb-act="toggle-create">+ ${tr('سند جدید', 'New Document')}</button>
            </div>
          </div>

          ${showCreate ? `
            <form class="nv-card nv-inline-form" id="kb-create-form">
              <div class="nv-form-grid">
                <label>${tr('عنوان سند', 'Document Title')}<input name="title" required placeholder="${tr('مثلاً: استراتژی کمپین تابستان', 'e.g. Summer Launch Playbook')}" /></label>
                <label>${tr('پوشه', 'Folder')}<input name="folder" value="${selectedFolder === 'all' ? 'General' : esc(selectedFolder)}" /></label>
                <label>${tr('برچسب‌ها (با کاما)', 'Tags (comma-separated)')}<input name="tags" placeholder="prd, launch, kpi" /></label>
              </div>
              <label class="nv-block-label">${tr('محتوای سند (Markdown)', 'Document Content (Markdown)')}
                <textarea name="content" rows="4" required placeholder="${tr('متن راهنما، مشخصات یا گزارش را وارد کنید...', 'Enter guidelines, specs or notes...')}"></textarea>
              </label>
              <div class="nv-form-actions">
                <button type="submit" class="nv-btn nv-btn-primary">${tr('ذخیره در پایگاه دانش', 'Save Document')}</button>
                <button type="button" class="nv-btn nv-btn-ghost" data-kb-act="toggle-create">${tr('انصراف', 'Cancel')}</button>
              </div>
            </form>
          ` : ''}

          <div class="nv-split-3">
            <aside class="nv-card nv-folder-rail">
              <div class="nv-rail-head">${tr('پوشه‌ها', 'Folders')}</div>
              <button type="button" class="nv-rail-item ${selectedFolder === 'all' ? 'is-active' : ''}" data-kb-folder="all">
                <span>${tr('همه اسناد', 'All Documents')}</span><span class="nv-num">${docs.length}</span>
              </button>
              ${folders.map((f) => `
                <button type="button" class="nv-rail-item ${selectedFolder === f ? 'is-active' : ''}" data-kb-folder="${esc(f)}">
                  <span>${esc(f)}</span><span class="nv-num">${docs.filter((d) => (d.folder || 'General') === f).length}</span>
                </button>
              `).join('')}
            </aside>

            <section class="nv-card nv-doc-list-pane">
              <div class="nv-search-row">
                <input type="search" id="kb-search" value="${esc(search)}" placeholder="${tr('جست‌وجوی عنوان، متن یا برچسب...', 'Search title, content or tag...')}" />
              </div>
              <div class="nv-doc-list">
                ${filtered.length === 0 ? `<div class="nv-empty-sm">${tr('سندی با این فیلتر پیدا نشد.', 'No matching documents.')}</div>` : filtered.map((d) => `
                  <button type="button" class="nv-doc-row ${d.id === selectedDocId ? 'is-active' : ''}" data-kb-select="${esc(d.id)}">
                    <div class="nv-doc-row-top">
                      <strong>${esc(pick(d.title, lang))}</strong>
                      <span class="nv-status-txt is-ok">${esc(d.status || 'indexed')}</span>
                    </div>
                    <div class="nv-meta-line">
                      <span>${esc(d.folder || 'General')}</span>
                      <span>${(d.agentIds || []).length} ${tr('ایجنت', 'agents')}</span>
                      <span>${(d.versions || []).length}v</span>
                    </div>
                  </button>
                `).join('')}
              </div>
            </section>

            <section class="nv-card nv-doc-detail-pane">
              ${!activeDoc ? `<div class="nv-empty-sm">${tr('یک سند انتخاب کنید یا سند جدید بسازید.', 'Select a document or create a new one.')}</div>` : `
                <div class="nv-doc-detail-head">
                  <div>
                    <h3>${esc(pick(activeDoc.title, lang))}</h3>
                    <div class="nv-meta-line">
                      <span>${tr('نویسنده:', 'Author:')} ${esc(pick(activeDoc.author, lang))}</span>
                      <span>${tr('پوشه:', 'Folder:')} ${esc(activeDoc.folder || 'General')}</span>
                      <span>${tr('وضعیت پردازش:', 'Index:')} <strong>${tr('ایندکس‌شده (شبیه‌سازی)', 'Indexed (Simulated)')}</strong></span>
                    </div>
                  </div>
                  <div class="nv-head-actions">
                    <button type="button" class="nv-btn nv-btn-ghost" data-kb-act="toggle-edit">${editMode ? tr('پیش‌نمایش', 'Preview') : tr('ویرایش', 'Edit')}</button>
                    <button type="button" class="nv-btn nv-btn-danger-ghost" data-kb-act="delete-doc">${tr('حذف', 'Delete')}</button>
                  </div>
                </div>

                <div class="nv-tag-row">
                  ${(activeDoc.tags || []).map((t) => `<span class="nv-chip">#${esc(t)}</span>`).join('')}
                </div>

                ${editMode ? `
                  <form id="kb-edit-form" class="nv-edit-box">
                    <label class="nv-block-label">${tr('عنوان', 'Title')}
                      <input name="title" value="${esc(pick(activeDoc.title, lang))}" required />
                    </label>
                    <label class="nv-block-label">${tr('محتوا', 'Content')}
                      <textarea name="content" rows="10" required>${esc(pick(activeDoc.content, lang))}</textarea>
                    </label>
                    <div class="nv-form-actions">
                      <button type="submit" class="nv-btn nv-btn-primary">${tr('ذخیره نسخه جدید', 'Save New Version')}</button>
                    </div>
                  </form>
                ` : `
                  <pre class="nv-doc-content">${esc(pick(activeDoc.content, lang))}</pre>
                `}

                <div class="nv-divider"></div>

                <div class="nv-two-col">
                  <div>
                    <h4>${tr('دسترسی اتاق‌ها', 'Room Access')}</h4>
                    <div class="nv-check-list">
                      ${(ws.rooms || []).map((rm) => {
                        const checked = (activeDoc.roomIds || []).includes(rm.id);
                        return `<label class="nv-check-row"><input type="checkbox" data-kb-room="${esc(rm.id)}" ${checked ? 'checked' : ''} /><span>${esc(pick(rm.title, lang))}</span></label>`;
                      }).join('')}
                    </div>
                  </div>
                  <div>
                    <h4>${tr('دسترسی ایجنت‌ها', 'Agent Access')}</h4>
                    <div class="nv-check-list nv-scroll-sm">
                      ${(ws.agents || []).filter((a) => !a.archived).map((ag) => {
                        const checked = (activeDoc.agentIds || []).includes(ag.id);
                        return `<label class="nv-check-row"><input type="checkbox" data-kb-agent="${esc(ag.id)}" ${checked ? 'checked' : ''} /><span>${esc(pick(ag.name, lang))}</span></label>`;
                      }).join('')}
                    </div>
                  </div>
                </div>

                <div class="nv-divider"></div>
                <div class="nv-two-col">
                  <div>
                    <h4>${tr('تاریخچه نسخه‌ها', 'Version History')}</h4>
                    <ul class="nv-simple-list">
                      ${(activeDoc.versions || []).map((v) => `<li><strong>${esc(v.id)}</strong> — ${esc(pick(v.note, lang))}</li>`).join('')}
                    </ul>
                  </div>
                  <div>
                    <h4>${tr('ورک‌فلوها و گفت‌وگوهای مرتبط', 'Linked Workflows & Chats')}</h4>
                    <div class="nv-link-list">
                      ${(activeDoc.linkedWorkflowIds || []).map((wid) => {
                        const wf = (ws.workflows || []).find((w) => w.id === wid);
                        return wf ? `<button type="button" class="nv-link-btn" data-kb-open-wf="${esc(wid)}">${esc(pick(wf.name, lang))}</button>` : '';
                      }).join('') || `<span class="nv-muted">${tr('موردی متصل نیست', 'None linked')}</span>`}
                    </div>
                  </div>
                </div>
              `}
            </section>
          </div>
        </div>
      `;

      bindEvents(activeDoc);
    }

    function bindEvents(activeDoc) {
      const lang = getLang();
      container.querySelectorAll('[data-kb-folder]').forEach((el) => {
        el.addEventListener('click', () => { selectedFolder = el.dataset.kbFolder; render(); });
      });
      container.querySelectorAll('[data-kb-select]').forEach((el) => {
        el.addEventListener('click', () => { selectedDocId = el.dataset.kbSelect; editMode = false; render(); });
      });
      const searchEl = container.querySelector('#kb-search');
      if (searchEl) {
        searchEl.addEventListener('input', () => { search = searchEl.value; render(); });
      }
      container.querySelectorAll('[data-kb-act="toggle-create"]').forEach((el) => {
        el.addEventListener('click', () => { showCreate = !showCreate; render(); });
      });
      const toggleEdit = container.querySelector('[data-kb-act="toggle-edit"]');
      if (toggleEdit) toggleEdit.addEventListener('click', () => { editMode = !editMode; render(); });

      const delBtn = container.querySelector('[data-kb-act="delete-doc"]');
      if (delBtn && activeDoc) {
        delBtn.addEventListener('click', () => {
          store.deleteKnowledgeDoc(activeDoc.id);
          selectedDocId = null;
          onToast(tr('سند حذف شد', 'Document deleted'));
          render();
        });
      }

      const createForm = container.querySelector('#kb-create-form');
      if (createForm) {
        createForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(createForm);
          const title = String(fd.get('title') || '').trim();
          const content = String(fd.get('content') || '').trim();
          const folder = String(fd.get('folder') || 'General').trim() || 'General';
          const tags = String(fd.get('tags') || '').split(',').map((s) => s.trim()).filter(Boolean);
          if (!title) return;
          const doc = store.createKnowledgeDoc({ title: L(title, title), content: L(content, content), folder, tags });
          selectedDocId = doc.id;
          showCreate = false;
          onToast(tr('سند جدید به پایگاه دانش اضافه شد', 'Document added to Knowledge Base'));
          render();
        });
      }

      const editForm = container.querySelector('#kb-edit-form');
      if (editForm && activeDoc) {
        editForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(editForm);
          const titleVal = String(fd.get('title') || '').trim();
          const contentVal = String(fd.get('content') || '').trim();
          const nextTitle = Object.assign({}, typeof activeDoc.title === 'object' ? activeDoc.title : L(activeDoc.title, activeDoc.title));
          const nextContent = Object.assign({}, typeof activeDoc.content === 'object' ? activeDoc.content : L(activeDoc.content, activeDoc.content));
          nextTitle[lang] = titleVal;
          nextContent[lang] = contentVal;
          store.updateKnowledgeDoc(activeDoc.id, { title: nextTitle, content: nextContent });
          editMode = false;
          onToast(tr('تغییرات سند ذخیره شد', 'Document version saved'));
          render();
        });
      }

      const fileInput = container.querySelector('#kb-file-import');
      if (fileInput) {
        fileInput.addEventListener('change', () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const text = String(reader.result || '');
            const cleanTitle = file.name.replace(/\.[^.]+$/, '');
            const doc = store.createKnowledgeDoc({
              title: L(cleanTitle, cleanTitle),
              folder: 'Imported',
              tags: ['imported', file.name.split('.').pop() || 'file'],
              content: L(text, text),
            });
            selectedDocId = doc.id;
            onToast(tr(`فایل «${file.name}» وارد شد`, `Imported "${file.name}"`));
            render();
          };
          reader.readAsText(file);
        });
      }

      if (activeDoc) {
        container.querySelectorAll('[data-kb-room]').forEach((cb) => {
          cb.addEventListener('change', () => {
            const rid = cb.dataset.kbRoom;
            const next = new Set(activeDoc.roomIds || []);
            if (cb.checked) next.add(rid); else next.delete(rid);
            store.updateKnowledgeDoc(activeDoc.id, { roomIds: Array.from(next) });
            render();
          });
        });
        container.querySelectorAll('[data-kb-agent]').forEach((cb) => {
          cb.addEventListener('change', () => {
            const aid = cb.dataset.kbAgent;
            const next = new Set(activeDoc.agentIds || []);
            if (cb.checked) next.add(aid); else next.delete(aid);
            store.updateKnowledgeDoc(activeDoc.id, { agentIds: Array.from(next) });
            const ag = store.getActiveWorkspace()?.agents.find((a) => a.id === aid);
            if (ag) {
              const docSet = new Set(ag.knowledgeDocIds || []);
              if (cb.checked) docSet.add(activeDoc.id); else docSet.delete(activeDoc.id);
              store.updateAgent(aid, { knowledgeDocIds: Array.from(docSet) });
            }
            render();
          });
        });
      }

      container.querySelectorAll('[data-kb-open-wf]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setActiveWorkflow(btn.dataset.kbOpenWf);
          if (onNavigate) onNavigate('canvas');
        });
      });
    }

    return { render };
  }

  // =========================================================================
  // 2. TOOLS & INTEGRATIONS HUB UI
  // =========================================================================
  function createToolsUI({ container, store, getLang, onToast, onConnectApp }) {
    let tab = 'tools';
    let category = 'all';
    let search = '';
    let showNewTool = false;
    let showNewMcp = false;

    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const tools = ws.tools || [];
      const integrations = ws.integrations || [];
      const mcpServers = ws.mcpServers || [];
      const q = search.trim().toLowerCase();

      const filteredTools = tools.filter((t) => {
        if (category !== 'all' && t.category !== category) return false;
        if (!q) return true;
        return pick(t.name, lang).toLowerCase().includes(q)
          || pick(t.desc, lang).toLowerCase().includes(q)
          || String(t.provider || '').toLowerCase().includes(q);
      });

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('اپ‌ها و ابزارها', 'Apps & tools')}</h2>
              <p class="nv-sub">${tr('اپ خودت را انتخاب کن، به یک یا چند اتاق وصل کن، و روی نقشهٔ دفتر ببین کجای گردش‌کار نشسته است.', 'Pick your app, link it to one or more rooms, and see where it sits on the office map.')}</p>
            </div>
            <div class="nv-head-actions">
              <button type="button" class="nv-btn nv-btn-primary" data-tl-act="open-connect">${tr('وصل کردن اپ', 'Connect an app')}</button>
              ${tab === 'tools' ? `<button type="button" class="nv-btn nv-btn-ghost" data-tl-act="new-tool">+ ${tr('ابزار سفارشی', 'Custom Tool')}</button>` : ''}
              ${tab === 'mcp' ? `<button type="button" class="nv-btn nv-btn-ghost" data-tl-act="new-mcp">+ ${tr('سرور MCP', 'Add MCP')}</button>` : ''}
            </div>
          </div>

          <section class="nv-connect-hero">
            <div>
              <h3>${tr('از اپ خودت تا اتاق سه‌بعدی', 'From your app into a 3D room')}</h3>
              <p>${tr('اسلک، نوشن، گیت‌هاب، فیگما یا یک وب‌هوک. بعد از وصل شدن، عدد کوچک روی اتاق نشان می‌دهد این گردش‌کار از کدام اپ تغذیه می‌شود.', 'Slack, Notion, GitHub, Figma, or a webhook. After you link one, a small count on the room shows which workflow it feeds.')}</p>
            </div>
            <button type="button" class="nv-btn nv-btn-primary" data-tl-act="open-connect">${tr('انتخاب اپ', 'Choose an app')}</button>
          </section>

          <div class="nv-tabs-bar">
            <button type="button" class="nv-tab-btn ${tab === 'tools' ? 'is-active' : ''}" data-tl-tab="tools">${tr('کاتالوگ ابزارها', 'Tools Catalog')} <span class="nv-num">${tools.length}</span></button>
            <button type="button" class="nv-tab-btn ${tab === 'integrations' ? 'is-active' : ''}" data-tl-tab="integrations">${tr('اتصالات خارجی', 'Integrations')} <span class="nv-num">${integrations.length}</span></button>
            <button type="button" class="nv-tab-btn ${tab === 'mcp' ? 'is-active' : ''}" data-tl-tab="mcp">${tr('سرورهای MCP', 'Mock MCP Servers')} <span class="nv-num">${mcpServers.length}</span></button>
          </div>

          ${tab === 'tools' ? `
            ${showNewTool ? `
              <form class="nv-card nv-inline-form" id="tl-create-form">
                <div class="nv-form-grid">
                  <label>${tr('نام ابزار', 'Tool Name')}<input name="name" required placeholder="${tr('مثلاً: تحلیل‌گر قیف پرداخت', 'e.g. Checkout Funnel Analyzer')}" /></label>
                  <label>${tr('دسته‌بندی', 'Category')}
                    <select name="category">
                      ${D.TOOL_CATEGORIES.map((c) => `<option value="${esc(c.id)}">${esc(lang === 'en' ? c.en : c.fa)}</option>`).join('')}
                    </select>
                  </label>
                  <label>${tr('ارائه‌دهنده', 'Provider')}<input name="provider" value="Custom API" /></label>
                </div>
                <label class="nv-block-label">${tr('توضیح عملکرد', 'Description')}<input name="desc" required placeholder="${tr('کارکرد شبیه‌سازی‌شده این ابزار چیست؟', 'Describe simulated tool behavior')}" /></label>
                <div class="nv-form-actions">
                  <button type="submit" class="nv-btn nv-btn-primary">${tr('ایجاد ابزار', 'Create Tool')}</button>
                  <button type="button" class="nv-btn nv-btn-ghost" data-tl-act="new-tool">${tr('انصراف', 'Cancel')}</button>
                </div>
              </form>
            ` : ''}

            <div class="nv-filter-bar">
              <input type="search" id="tl-search" value="${esc(search)}" placeholder="${tr('جست‌وجوی ابزار یا سرویس...', 'Search tools or providers...')}" />
              <select id="tl-cat">
                <option value="all">${tr('همه دسته‌ها (۱۰ دسته)', 'All Categories (10)')}</option>
                ${D.TOOL_CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${category === c.id ? 'selected' : ''}>${esc(lang === 'en' ? c.en : c.fa)}</option>`).join('')}
              </select>
            </div>

            <div class="nv-grid-3">
              ${filteredTools.map((tl) => {
                const assignedCount = (ws.agents || []).filter((a) => (a.toolIds || []).includes(tl.id)).length;
                const catObj = D.TOOL_CATEGORIES.find((c) => c.id === tl.category);
                return `
                  <article class="nv-card nv-tool-card ${tl.enabled ? '' : 'is-muted'}">
                    <div class="nv-card-top">
                      <div>
                        <h4>${esc(pick(tl.name, lang))}</h4>
                        <div class="nv-meta-line"><span>${esc(tl.provider)}</span> · <span>${esc(catObj ? (lang === 'en' ? catObj.en : catObj.fa) : tl.category)}</span></div>
                      </div>
                      <label class="nv-switch">
                        <input type="checkbox" data-tl-toggle="${esc(tl.id)}" ${tl.enabled ? 'checked' : ''} />
                        <span></span>
                      </label>
                    </div>
                    <p class="nv-card-desc">${esc(pick(tl.desc, lang))}</p>
                    <div class="nv-kpi-strip">
                      <div><span>${tr('ایجنت‌ها', 'Agents')}</span><strong class="nv-num">${assignedCount}</strong></div>
                      <div><span>${tr('فراخوانی', 'Calls')}</span><strong class="nv-num">${tl.callCount || 0}</strong></div>
                      <div><span>${tr('تاخیر', 'Latency')}</span><strong class="nv-num">${tl.latencyMs || 280}ms</strong></div>
                    </div>
                    <div class="nv-schema-line">
                      <code>in: ${(tl.mockSchema?.input || []).join(', ')} → out: ${(tl.mockSchema?.output || []).join(', ')}</code>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          ` : ''}

          ${tab === 'integrations' ? `
            <div class="nv-notice-bar">${tr('اتصال‌ها روی همین مرورگر ذخیره می‌شوند تا گردش‌کار را بچینی. درخواستی به سرویس بیرونی فرستاده نمی‌شود.', 'Connections stay in this browser while you shape the workflow. Nothing is sent to an outside service.')}</div>
            <div class="nv-grid-3">
              ${integrations.slice().sort((a, b) => Number(Boolean(b.userConnected)) - Number(Boolean(a.userConnected))).map((item) => {
                const connected = item.status === 'connected';
                const mine = Boolean(item.userConnected);
                const lastLog = (item.history || [])[0];
                const rooms = mine ? (item.boundRoomIds || []).map((id) => ws.rooms.find((r) => r.id === id)).filter(Boolean) : [];
                return `
                  <article class="nv-card nv-int-card ${mine ? 'is-user' : ''}">
                    <div class="nv-card-top">
                      <div>
                        <h4>${esc(item.name)}</h4>
                        <div class="nv-meta-line"><span>${esc(mine ? (item.accountLabel || item.category) : item.category)}</span> · <span class="nv-status-txt ${connected ? 'is-ok' : 'is-off'}">${mine && connected ? tr('وصل به گردش‌کار', 'In the workflow') : connected ? tr('آماده در دفتر', 'Ready in the office') : tr('وصل نیست', 'Not linked')}</span></div>
                      </div>
                    </div>
                    ${mine && item.recipe ? `<div class="nv-recipe nv-recipe-compact"><div><span>${tr('وقتی', 'When')}</span><strong>${esc(pick(item.recipe.trigger, lang))}</strong></div><div><span>${tr('آنگاه', 'Then')}</span><strong>${esc(pick(item.recipe.action, lang))}</strong></div></div>` : `<p class="nv-card-desc">${esc(pick(item.description, lang))}</p>`}
                    ${rooms.length ? `<div class="nv-room-chip-row">${rooms.map((rm) => `<span class="nv-room-chip is-on"><span class="nv-dot" style="background:${esc(rm.accentColor || '#0d9488')}"></span>${esc(pick(rm.title, lang))}</span>`).join('')}</div>` : ''}
                    ${lastLog && !mine ? `<div class="nv-log-mini">${esc(pick(lastLog.note, lang))}</div>` : ''}
                    <div class="nv-card-foot">
                      ${mine ? `<button type="button" class="nv-btn nv-btn-primary nv-btn-sm" data-int-edit="${esc(item.id)}">${tr('ویرایش اتصال', 'Edit link')}</button>` : `<button type="button" class="nv-btn nv-btn-primary nv-btn-sm" data-int-test="${esc(item.id)}">${tr('بررسی اتصال', 'Check link')}</button>`}
                      <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-int-toggle="${esc(item.id)}">${connected ? tr('قطع اتصال', 'Disconnect') : tr('اتصال', 'Connect')}</button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          ` : ''}

          ${tab === 'mcp' ? `
            ${showNewMcp ? `
              <form class="nv-card nv-inline-form" id="mcp-create-form">
                <div class="nv-form-grid">
                  <label>${tr('نام سرور MCP', 'MCP Server Name')}<input name="name" required placeholder="Nova Finance Mock MCP" /></label>
                  <label>${tr('آدرس محلی', 'Mock Endpoint')}<input name="endpoint" value="mock://mcp.nova.local/custom" /></label>
                  <label>${tr('انتقال', 'Transport')}<select name="transport"><option value="stdio-sim">stdio-sim</option><option value="sse-sim">sse-sim</option></select></label>
                </div>
                <div class="nv-form-actions">
                  <button type="submit" class="nv-btn nv-btn-primary">${tr('ثبت سرور شبیه‌سازی', 'Add Mock Server')}</button>
                  <button type="button" class="nv-btn nv-btn-ghost" data-tl-act="new-mcp">${tr('انصراف', 'Cancel')}</button>
                </div>
              </form>
            ` : ''}
            <div class="nv-grid-2">
              ${mcpServers.map((srv) => `
                <article class="nv-card">
                  <div class="nv-card-top">
                    <div>
                      <h4>${esc(srv.name)}</h4>
                      <div class="nv-meta-line"><code>${esc(srv.endpoint)}</code></div>
                    </div>
                    <span class="nv-status-txt is-ok">${esc(srv.status)}</span>
                  </div>
                  <div class="nv-kpi-strip">
                    <div><span>${tr('پروتکل', 'Transport')}</span><strong>${esc(srv.transport)}</strong></div>
                    <div><span>${tr('تاخیر شبیه‌سازی', 'Sim Latency')}</span><strong class="nv-num">${srv.latencyMs || 180}ms</strong></div>
                    <div><span>${tr('ابزارهای متصل', 'Linked Tools')}</span><strong class="nv-num">${(srv.tools || []).length}</strong></div>
                  </div>
                </article>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;

      container.querySelectorAll('[data-tl-tab]').forEach((b) => {
        b.addEventListener('click', () => { tab = b.dataset.tlTab; render(); });
      });
      container.querySelectorAll('[data-tl-act="open-connect"]').forEach((b) => {
        b.addEventListener('click', () => { if (onConnectApp) onConnectApp(); });
      });
      container.querySelectorAll('[data-int-edit]').forEach((b) => {
        b.addEventListener('click', () => { if (onConnectApp) onConnectApp(b.dataset.intEdit); });
      });
      container.querySelectorAll('[data-tl-act="new-tool"]').forEach((b) => {
        b.addEventListener('click', () => { showNewTool = !showNewTool; render(); });
      });
      container.querySelectorAll('[data-tl-act="new-mcp"]').forEach((b) => {
        b.addEventListener('click', () => { showNewMcp = !showNewMcp; render(); });
      });
      const sEl = container.querySelector('#tl-search');
      if (sEl) sEl.addEventListener('input', () => { search = sEl.value; render(); });
      const cEl = container.querySelector('#tl-cat');
      if (cEl) cEl.addEventListener('change', () => { category = cEl.value; render(); });

      container.querySelectorAll('[data-tl-toggle]').forEach((cb) => {
        cb.addEventListener('change', () => {
          store.toggleTool(cb.dataset.tlToggle, cb.checked);
          onToast(cb.checked ? tr('ابزار فعال شد', 'Tool enabled') : tr('ابزار غیرفعال شد', 'Tool disabled'));
          render();
        });
      });
      container.querySelectorAll('[data-int-test]').forEach((b) => {
        b.addEventListener('click', () => {
          const updated = store.testIntegration(b.dataset.intTest);
          if (updated) onToast(tr(`تست اتصال ${updated.name} موفق بود`, `${updated.name} mock connection passed`));
          render();
        });
      });
      container.querySelectorAll('[data-int-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const updated = store.toggleIntegration(b.dataset.intToggle);
          if (updated) onToast(`${updated.name}: ${updated.status}`);
          render();
        });
      });

      const tlForm = container.querySelector('#tl-create-form');
      if (tlForm) {
        tlForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(tlForm);
          store.createCustomTool({
            name: String(fd.get('name') || '').trim(),
            category: String(fd.get('category') || 'custom'),
            provider: String(fd.get('provider') || 'Custom API').trim(),
            desc: String(fd.get('desc') || '').trim(),
          });
          showNewTool = false;
          onToast(tr('ابزار سفارشی ساخته شد', 'Custom tool created'));
          render();
        });
      }

      const mcpForm = container.querySelector('#mcp-create-form');
      if (mcpForm) {
        mcpForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(mcpForm);
          store.addMcpServer({
            name: String(fd.get('name') || '').trim(),
            endpoint: String(fd.get('endpoint') || '').trim(),
            transport: String(fd.get('transport') || 'stdio-sim'),
          });
          showNewMcp = false;
          onToast(tr('سرور MCP شبیه‌سازی‌شده ثبت شد', 'Mock MCP server registered'));
          render();
        });
      }
    }

    return { render };
  }

  // =========================================================================
  // 3. TEMPLATES GALLERY UI
  // =========================================================================
  function createTemplatesUI({ container, store, getLang, onToast, onNavigate }) {
    let category = 'all';
    let previewId = null;

    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const all = TPL.listTemplates();
      const categories = Array.from(new Set(all.map((t) => t.category)));
      const filtered = category === 'all' ? all : all.filter((t) => t.category === category);
      const previewSpec = previewId ? all.find((t) => t.id === previewId) : null;

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('گالری قالب‌های شرکت هوشمند', 'AI Organization Templates')}</h2>
              <p class="nv-sub">${tr('۱۰ سازمان کامل شامل اتاق‌های سه‌بعدی، کارمندان، ورک‌فلو و پایگاه دانش — نصب بدون حذف فضاهای فعلی', '10 complete virtual company templates with 3D rooms, agents, workflows & handbooks — installed safely as a new workspace')}</p>
            </div>
          </div>

          <div class="nv-tabs-bar">
            <button type="button" class="nv-tab-btn ${category === 'all' ? 'is-active' : ''}" data-tpl-cat="all">${tr('همه قالب‌ها', 'All Templates')} <span class="nv-num">${all.length}</span></button>
            ${categories.map((c) => `
              <button type="button" class="nv-tab-btn ${category === c ? 'is-active' : ''}" data-tpl-cat="${esc(c)}">${esc(c)}</button>
            `).join('')}
          </div>

          <div class="nv-grid-3">
            ${filtered.map((tpl) => `
              <article class="nv-card nv-tpl-card">
                <div class="nv-tpl-stripe" style="background:${esc(tpl.color)}"></div>
                <div class="nv-card-top">
                  <div>
                    <h4>${esc(pick(tpl.name, lang))}</h4>
                    <div class="nv-meta-line">${tpl.rooms.length} ${tr('اتاق', 'rooms')} · ${tpl.agents.length} ${tr('کارمند هوشمند', 'AI employees')}</div>
                  </div>
                </div>
                <p class="nv-card-desc">${esc(pick(tpl.tagline, lang))}</p>
                <div class="nv-meta-line">${tr('ورک‌فلو:', 'Workflow:')} <strong>${esc(pick(tpl.workflowName, lang))}</strong></div>
                <div class="nv-card-foot">
                  <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-tpl-preview="${esc(tpl.id)}">${tr('پیش‌نمایش', 'Preview')}</button>
                  <button type="button" class="nv-btn nv-btn-primary nv-btn-sm" data-tpl-install="${esc(tpl.id)}">${tr('نصب در فضای جدید', 'Install Workspace')}</button>
                </div>
              </article>
            `).join('')}
          </div>

          ${previewSpec ? `
            <div class="nv-modal-backdrop" data-tpl-close="1">
              <div class="nv-modal" role="dialog" aria-modal="true">
                <div class="nv-modal-head">
                  <div>
                    <h3>${esc(pick(previewSpec.name, lang))}</h3>
                    <p class="nv-sub">${esc(pick(previewSpec.tagline, lang))}</p>
                  </div>
                  <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-tpl-close="1">✕</button>
                </div>
                <div class="nv-modal-body">
                  <h4>${tr('اتاق‌های سه‌بعدی', '3D Department Rooms')} (${previewSpec.rooms.length})</h4>
                  <div class="nv-grid-2">
                    ${previewSpec.rooms.map((r) => `
                      <div class="nv-mini-card" style="border-inline-start:3px solid ${esc(r.color)}">
                        <strong>${esc(lang === 'en' ? r.en : r.fa)}</strong>
                        <div class="nv-muted">${esc(lang === 'en' ? r.roleEn : r.roleFa)}</div>
                      </div>
                    `).join('')}
                  </div>
                  <h4 style="margin-top:16px">${tr('کارمندان هوش مصنوعی', 'Included AI Employees')} (${previewSpec.agents.length})</h4>
                  <div class="nv-grid-2">
                    ${previewSpec.agents.map((a) => `
                      <div class="nv-mini-card">
                        <strong>${esc(lang === 'en' ? a[2] : a[1])}</strong>
                        <div class="nv-muted">${esc(lang === 'en' ? a[4] : a[3])} · <code>${esc(a[5])}</code></div>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="nv-modal-foot">
                  <button type="button" class="nv-btn nv-btn-ghost" data-tpl-close="1">${tr('بستن', 'Close')}</button>
                  <button type="button" class="nv-btn nv-btn-primary" data-tpl-install="${esc(previewSpec.id)}">${tr('نصب و ورود به دفتر سه‌بعدی', 'Install & Open 3D Office')}</button>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      container.querySelectorAll('[data-tpl-cat]').forEach((b) => {
        b.addEventListener('click', () => { category = b.dataset.tplCat; render(); });
      });
      container.querySelectorAll('[data-tpl-preview]').forEach((b) => {
        b.addEventListener('click', () => { previewId = b.dataset.tplPreview; render(); });
      });
      container.querySelectorAll('[data-tpl-close]').forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.target === el || el.tagName === 'BUTTON') { previewId = null; render(); }
        });
      });
      container.querySelectorAll('[data-tpl-install]').forEach((b) => {
        b.addEventListener('click', () => {
          const built = TPL.buildWorkspaceFromTemplate(b.dataset.tplInstall);
          if (!built) return;
          store.installWorkspaceObject(built);
          previewId = null;
          onToast(tr(`قالب «${pick(built.name, 'fa')}» در فضای کاری جدید نصب شد`, `Installed "${pick(built.name, 'en')}" as a new workspace`));
          if (onNavigate) onNavigate('studio3d');
        });
      });
    }

    return { render };
  }

  root.NovaResourcesUI = {
    createKnowledgeUI,
    createToolsUI,
    createTemplatesUI,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
