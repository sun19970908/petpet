// 每个场景都有的摇铃：画在宿主层（卧室窗 / 单窗模式的房间层），
// 场景页不用自己实现——新房间自动就有，样式和原来卧室里那只一致。
//
// 视觉照搬 pet_space/scenes/room 里那只铃：金色铃身 + 摇铃动画 + “摇铃”小字。

const STYLE_ID = 'scene-bell-style';

const CSS = `
.scene-bell {
  position: fixed; left: 2.2%; bottom: 2.8%; width: 6.2vmin; height: 11.4vmin;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer; z-index: 6;
  filter: drop-shadow(0 4px 6px rgba(60,40,10,.35));
  transition: transform .2s ease, filter .2s ease;
}
.scene-bell::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-bell:hover { transform: translateY(-2px) rotate(-5deg) scale(1.06); filter: drop-shadow(0 6px 10px rgba(255,200,80,.45)); }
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
  box-shadow: inset -.5vmin -.7vmin 1.2vmin rgba(120,70,10,.32), inset .4vmin .4vmin .8vmin rgba(255,255,255,.55);
}
.scene-bell .sb-body::before {
  content: ''; position: absolute; left: -9%; bottom: -7%; width: 118%; height: 25%;
  background: linear-gradient(#f9d67f, #c98922);
  border-radius: 50%; box-shadow: 0 .25vmin .35vmin rgba(80,50,10,.35);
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
  margin-top: 3%; font-size: 1.35vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}
`;

export function mountSceneBell(container, onRing) {
  if (!container || container.querySelector('.scene-bell')) return null;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scene-bell';
  btn.title = '摇一摇，让我回房间中央';
  btn.setAttribute('aria-label', '摇铃回房间中央');
  btn.innerHTML = '<span class="sb-handle"></span><span class="sb-body"></span><span class="sb-clapper"></span><span class="sb-label">摇铃</span>';
  btn.addEventListener('click', () => {
    btn.classList.remove('ring');
    void btn.offsetWidth;
    btn.classList.add('ring');
    onRing?.();
  });
  container.appendChild(btn);
  return btn;
}
