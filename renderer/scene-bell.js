// 每个场景都有的左下角「菜单」：画在宿主层（卧室窗 / 单窗模式的房间层），
// 场景页不用自己实现——新房间自动就有。
//
// 默认只显示菜单 logo + “菜单”；悬停后展开菜单卡片，里面是摇铃和场景切换按钮；
// 点场景按钮弹出当前存在的场景列表，点击即可切换。

const STYLE_ID = 'scene-bell-style';

const CSS = `
.scene-menu-dock {
  position: fixed; left: 2.2%; bottom: 2.8%; width: 6.2vmin; height: 11.4vmin;
  z-index: 6;
}
.scene-menu-trigger {
  position: relative; width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer;
  filter: drop-shadow(0 4px 6px rgba(60,40,10,.35));
  transition: transform .2s ease, filter .2s ease;
}
.scene-menu-trigger::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-menu-trigger:hover { transform: translateY(-2px) scale(1.04); filter: drop-shadow(0 6px 10px rgba(255,200,80,.42)); }
.scene-menu-trigger:hover::before { opacity: 1; }
.scene-menu-trigger:active { transform: scale(.95); }
.scene-menu-trigger .smt-logo {
  width: 5vmin; height: 5vmin; border-radius: 1.5vmin;
  display: flex; align-items: center; justify-content: center;
  border: .22vmin solid #a86a16;
  background: linear-gradient(145deg, #fff0b5 0%, #f3c45c 34%, #d99a2b 74%, #b5771c 100%);
  box-shadow: inset -.4vmin -.5vmin .9vmin rgba(120,70,10,.25), inset .3vmin .3vmin .6vmin rgba(255,255,255,.55), 0 .35vmin .8vmin rgba(60,40,10,.28);
  transition: transform .2s ease;
}
.scene-menu-trigger:hover .smt-logo { transform: rotate(-3deg); }
.scene-menu-trigger .smt-logo svg {
  width: 62%; height: 62%; fill: none; stroke: #5a3a12; stroke-width: 2.4;
  stroke-linecap: round; stroke-linejoin: round;
}
.scene-menu-trigger .smt-label {
  margin-top: 4%; font-size: 1.35vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}

.scene-menu-panel {
  position: absolute; left: 100%; bottom: .2vmin; padding-left: 1.2vmin;
  opacity: 0; transform: translateX(-1.2vmin); pointer-events: none;
  transition: opacity .18s ease, transform .18s ease;
}
.scene-menu-dock:hover .scene-menu-panel,
.scene-menu-dock:focus-within .scene-menu-panel,
.scene-menu-dock.open .scene-menu-panel {
  opacity: 1; transform: translateX(0); pointer-events: auto;
}
.scene-menu-card {
  display: flex; align-items: center; gap: 1vmin;
  padding: .7vmin .9vmin;
  background: rgba(255,249,235,.94);
  border: .18vmin solid rgba(168,106,22,.42); border-radius: 1.6vmin;
  box-shadow: 0 .8vmin 2vmin rgba(40,28,10,.3);
}
.scene-menu-actions { display: flex; flex-direction: column; gap: .65vmin; align-items: stretch; }

.scene-bell {
  position: relative; flex: none; width: 4.9vmin; height: 8.8vmin;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer; z-index: 1;
  filter: drop-shadow(0 3px 5px rgba(60,40,10,.3));
  transition: transform .2s ease, filter .2s ease;
}
.scene-bell::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-bell:hover { transform: translateY(-2px) rotate(-5deg) scale(1.06); filter: drop-shadow(0 5px 8px rgba(255,200,80,.45)); }
.scene-bell:hover::before { opacity: 1; }
.scene-bell:active { transform: scale(.95); }
.scene-bell.ring { animation: scene-bell-swing .65s ease; }
@keyframes scene-bell-swing {
  0%, 100% { transform: rotate(0); }
  22% { transform: rotate(-14deg); }
  46% { transform: rotate(10deg); }
  68% { transform: rotate(-6deg); }
  84% { transform: rotate(3deg); }
}
.scene-bell .sb-handle {
  width: 24%; height: 11%; background: linear-gradient(90deg, #e9b24a, #ffe7a3 45%, #c98922);
  border: .18vmin solid #a86a16; border-bottom: 0; border-radius: 50% 50% 0 0;
}
.scene-bell .sb-body {
  position: relative; width: 82%; height: 46%;
  background: linear-gradient(145deg, #fff0b5 0%, #f3c45c 30%, #d99a2b 66%, #a86a16 100%);
  border-radius: 50% 50% 38% 38% / 72% 72% 28% 28%;
  box-shadow: inset -.4vmin -.6vmin 1vmin rgba(120,70,10,.32), inset .3vmin .3vmin .7vmin rgba(255,255,255,.55);
}
.scene-bell .sb-body::before {
  content: ''; position: absolute; left: -9%; bottom: -7%; width: 118%; height: 25%;
  background: linear-gradient(#f9d67f, #c98922);
  border-radius: 50%; box-shadow: 0 .2vmin .3vmin rgba(80,50,10,.35);
}
.scene-bell .sb-body::after {
  content: ''; position: absolute; left: 22%; top: 16%; width: 22%; height: 42%;
  background: linear-gradient(rgba(255,255,255,.8), rgba(255,255,255,0));
  border-radius: 50%; transform: rotate(-18deg); opacity: .65;
}
.scene-bell .sb-clapper {
  width: 19%; aspect-ratio: 1 / 1; margin-top: -5%; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #8a5a14, #3f2a08 72%);
  box-shadow: 0 .2vmin .4vmin rgba(0,0,0,.35);
}
.scene-bell .sb-label {
  margin-top: 3%; font-size: 1.25vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}

.scene-switch-wrap { position: relative; flex: none; }
.scene-switch-btn,
.scene-console-btn,
.scene-log-btn,
.scene-restart-btn {
  display: flex; align-items: center; justify-content: center; gap: .5vmin;
  min-width: 9.8vmin; padding: .85vmin 1.15vmin; border-radius: 999px;
  border: .18vmin solid rgba(168,106,22,.55);
  background: linear-gradient(180deg, rgba(255,248,222,.97), rgba(247,217,151,.95));
  color: #5a3a12; font-size: 1.35vmin; line-height: 1; font-weight: 600;
  cursor: pointer; white-space: nowrap;
  box-shadow: 0 .35vmin .9vmin rgba(60,40,10,.22);
  transition: transform .15s ease, box-shadow .15s ease, background .15s ease;
}
.scene-switch-btn:hover,
.scene-console-btn:hover,
.scene-log-btn:hover,
.scene-restart-btn:hover {
  transform: translateY(-.15vmin);
  background: linear-gradient(180deg, #fffaf0, #f6d58c);
  box-shadow: 0 .5vmin 1.1vmin rgba(60,40,10,.3);
}
.scene-switch-btn:active,
.scene-console-btn:active,
.scene-log-btn:active,
.scene-restart-btn:active { transform: scale(.96); }
.scene-switch-btn svg,
.scene-console-btn svg,
.scene-log-btn svg,
.scene-restart-btn svg { width: 1.6vmin; height: 1.6vmin; flex: none; }
.scene-restart-btn svg { transition: transform .25s ease; }
.scene-restart-btn:hover svg { transform: rotate(-90deg); }
.scene-menu-list {
  position: absolute; left: 0; bottom: calc(100% + 1vmin);
  min-width: 16vmin; max-height: 44vmin; overflow-y: auto;
  padding: .6vmin; display: flex; flex-direction: column; gap: .3vmin;
  background: rgba(255,249,235,.98);
  border: .18vmin solid rgba(168,106,22,.45); border-radius: 1.4vmin;
  box-shadow: 0 .8vmin 2.2vmin rgba(40,28,10,.35);
}
.scene-menu-list[hidden] { display: none; }
.scene-menu-item {
  display: flex; align-items: center; justify-content: space-between; gap: 1.2vmin;
  border: 0; border-radius: 1vmin; padding: .75vmin 1vmin;
  background: transparent; color: #4d3412;
  font-size: 1.45vmin; line-height: 1.2; text-align: left; white-space: nowrap;
  cursor: pointer;
}
.scene-menu-item:hover { background: rgba(217,154,43,.2); }
.scene-menu-item.current { background: rgba(217,154,43,.28); font-weight: 700; }
.scene-menu-item.current::after { content: '当前'; font-size: 1.1vmin; opacity: .65; font-weight: 400; }
.scene-menu-empty { padding: .75vmin 1vmin; font-size: 1.35vmin; color: #7a5a2a; white-space: nowrap; }
`;

export function buildSceneMenuView({ data = null, syncScene = '', loadFailed = false } = {}) {
  const current = String(data?.current || syncScene || '');
  const scenes = Array.isArray(data?.scenes)
    ? data.scenes.filter((scene) => scene && typeof scene.id === 'string' && scene.id.trim())
    : [];
  const emptyText = scenes.length
    ? ''
    : (loadFailed ? '场景列表读取失败，请稍后重试' : '没有可用场景');
  return { current, scenes, emptyText };
}

export function mountSceneBell(container, options = {}) {
  if (!container || container.querySelector('.scene-menu-dock')) return null;
  if (typeof options === 'function') options = { onRing: options };
  const { onRing, sync } = options;

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  const dock = document.createElement('div');
  dock.className = 'scene-menu-dock';
  dock.innerHTML = `
    <button type="button" class="scene-menu-trigger" title="菜单" aria-label="菜单">
      <span class="smt-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>
      </span>
      <span class="smt-label">菜单</span>
    </button>
    <div class="scene-menu-panel">
      <div class="scene-menu-card">
        <button type="button" class="scene-bell" title="摇一摇，让我回房间中央" aria-label="摇铃回房间中央">
          <span class="sb-handle"></span><span class="sb-body"></span><span class="sb-clapper"></span><span class="sb-label">摇铃</span>
        </button>
        <div class="scene-menu-actions">
          <div class="scene-switch-wrap">
            <button type="button" class="scene-switch-btn" title="切换场景" aria-label="切换场景" aria-haspopup="menu" aria-expanded="false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>
              </svg>
              <span>场景</span>
            </button>
            <div class="scene-menu-list" role="menu" hidden></div>
          </div>
          <button type="button" class="scene-console-btn" title="打开管家控制台" aria-label="打开管家控制台">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 10 3 2.5-3 2.5"/><path d="M13 15h4"/>
            </svg>
            <span>管家控制台</span>
          </button>
          <button type="button" class="scene-log-btn" title="打开日志控制台" aria-label="打开日志控制台">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 6h14M5 12h10M5 18h13"/>
            </svg>
            <span>日志控制台</span>
          </button>
          <button type="button" class="scene-restart-btn" title="重启桌宠" aria-label="重启桌宠">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>
            </svg>
            <span>重启桌宠</span>
          </button>
        </div>
      </div>
    </div>`;

  const bell = dock.querySelector('.scene-bell');
  const switchBtn = dock.querySelector('.scene-switch-btn');
  const consoleBtn = dock.querySelector('.scene-console-btn');
  const logBtn = dock.querySelector('.scene-log-btn');
  const restartBtn = dock.querySelector('.scene-restart-btn');
  const menuEl = dock.querySelector('.scene-menu-list');
  let menuOpen = false;
  let renderSeq = 0;

  function setMenuOpen(next) {
    menuOpen = Boolean(next);
    dock.classList.toggle('open', menuOpen);
    switchBtn.setAttribute('aria-expanded', String(menuOpen));
    menuEl.hidden = !menuOpen;
    if (menuOpen) renderSceneMenu();
  }

  async function renderSceneMenu() {
    const seq = ++renderSeq;
    let data = { current: sync?.scene || '', scenes: [] };
    let loadFailed = false;
    try {
      if (sync && typeof sync.listScenes === 'function') data = await sync.listScenes();
    } catch {
      loadFailed = true;
      if (seq !== renderSeq) return;
    }
    if (seq !== renderSeq) return;
    const { current, scenes, emptyText } = buildSceneMenuView({
      data,
      syncScene: sync?.scene || '',
      loadFailed,
    });
    menuEl.replaceChildren();
    if (!scenes.length) {
      const empty = document.createElement('div');
      empty.className = 'scene-menu-empty';
      empty.textContent = emptyText;
      menuEl.appendChild(empty);
      return;
    }
    for (const scene of scenes) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'scene-menu-item' + (scene.id === current ? ' current' : '');
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(scene.id === current));
      const label = document.createElement('span');
      label.textContent = typeof scene.label === 'string' && scene.label.trim() ? scene.label.trim() : scene.id;
      item.appendChild(label);
      item.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (scene.id === current) { setMenuOpen(false); return; }
        item.disabled = true;
        try {
          if (sync && typeof sync.switchScene === 'function') await sync.switchScene(scene.id);
          setMenuOpen(false);
        } catch {
          item.disabled = false;
          item.title = '切换场景失败';
        }
      });
      menuEl.appendChild(item);
    }
  }

  bell.addEventListener('click', () => {
    bell.classList.remove('ring');
    void bell.offsetWidth;
    bell.classList.add('ring');
    onRing?.();
  });
  switchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!menuOpen);
  });
  consoleBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    const open = window.petWindow && window.petWindow.openButlerConsole;
    if (typeof open !== 'function') return;
    try {
      const res = await open();
      if (res && res.ok === false) {
        console.warn('[butler-console] 打开失败:', res.error || '');
        consoleBtn.title = res.error || '打开管家控制台失败';
        setTimeout(() => { consoleBtn.title = '打开管家控制台'; }, 5000);
      }
    } catch (err) {
      console.warn('[butler-console] 打开失败:', err);
    }
  });
  logBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    const open = window.petWindow && window.petWindow.openLogConsole;
    if (typeof open !== 'function') return;
    try {
      const res = await open();
      if (res && res.ok === false) console.warn('[log-console] 打开失败:', res.error || '');
    } catch (err) {
      console.warn('[log-console] 打开失败:', err);
    }
  });
  restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    const restart = window.petWindow && window.petWindow.restartApp;
    if (typeof restart === 'function') restart();
  });
  document.addEventListener('click', (e) => {
    if (menuOpen && !dock.contains(e.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      switchBtn.focus();
    }
  });
  window.addEventListener('blur', () => { if (menuOpen) setMenuOpen(false); });

  container.appendChild(dock);
  return bell;
}