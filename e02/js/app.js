import { workbench, bindWorkbench } from './workbench.js';
import { menus, localStore, defaults, cloud } from './core.js';
const root = document.querySelector('#app');
let store;
try {
    store = localStore(localStorage);
}
catch {
    store = { load: () => ({ ...defaults }), save: () => false };
}
;
let state = store.load();
const media = matchMedia('(prefers-color-scheme: dark)');
let warning = '';
const icons = ['<path d="M3 10 12 3l9 7v11H3z M9 21v-8h6v8"/>', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18"/>', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>', '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'];
function icon(i) { return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${icons[Math.min(i, 3)]}</svg>`; }
const content = { '工作台': ['今日课程', '我的备课', '会员管理', '会员关怀'], '课表': ['课程排期', '预约名单'], '备课': ['主题备课', '会员备课', '自由备课'], '会员': ['会员总览', '会员档案', '课卡管理'], '首页': ['我的预约', '专属课卡', '练习旅程', '零时刻'], '约课': ['课程列表', '我的预约'], '课卡': ['我的课卡', '权益流水'], '我的': ['外观与显示', '身份切换', '版本与诊断'] };
function render() { document.documentElement.dataset.theme = state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme; const list = menus[state.role], idx = state[state.role], page = list[idx]; root.innerHTML = `<header><div class="brand"><span class="lotus">✳</span><div><strong>LINY</strong><small>瑜伽课堂助手</small></div></div><span class="version">E02 · Alpha 1</span></header><div class="shell"><nav aria-label="主导航">${list.map((n, i) => `<button data-nav="${i}" ${i === idx ? 'aria-current="page"' : ''}>${icon(i)}<span>${n}</span></button>`).join('')}</nav><main><section class="hero"><small>${state.role === 'teacher' ? '老师端' : '会员端'} · 工程测试环境</small><h1>${page}</h1><p>${state.role === 'teacher' ? '今天也从容地开始吧。' : '享受属于自己的练习时光。'}</p></section><div class="cards">${page === '备课' && state.role === 'teacher' ? workbench() : content[page].map((n, i) => `<section class="card"><h2>${n}</h2>${page === '我的' && i === 0 ? `<div class="choices">${['system', 'light', 'dark'].map((t, j) => `<button data-theme="${t}" aria-pressed="${state.theme === t}">${['跟随系统', '日间', '夜间'][j]}</button>`).join('')}</div>` : page === '我的' && i === 1 ? `<div class="choices"><button data-role="teacher" aria-pressed="${state.role === 'teacher'}">老师端</button><button data-role="member" aria-pressed="${state.role === 'member'}">会员端</button></div><small>仅本地界面切换，不代表真实授权</small>` : page === '我的' && i === 2 ? `<p>V2.0.1-E02 Alpha 1</p><p id="cloud">云端未配置</p><button data-dialog>查看工程说明</button>` : `<p class="muted">后续工程阶段接入</p><span class="placeholder">模块预留</span>`}</section>`).join('')}</div><p role="status" class="warning">${warning}</p><footer>轻松经营 · 高效备课 · 从容教学 · 温暖相伴</footer></main></div><dialog id="info"><h2>工程说明</h2><p>当前实现应用框架、本地偏好和备课草稿，不包含真实账号、课卡或云端业务。</p><form method="dialog"><button>关闭</button></form></dialog>`; }
function update() { warning = store.save(state) ? '' : '本地偏好无法保存，请检查浏览器存储权限。'; render(); }
root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b)
    return; if (b.dataset.nav !== undefined) {
    state[state.role] = Number(b.dataset.nav);
    update();
}
else if (b.dataset.theme) {
    state.theme = b.dataset.theme;
    update();
}
else if (b.dataset.role) {
    state.role = b.dataset.role;
    update();
}
else if (b.hasAttribute('data-dialog'))
    document.querySelector('#info')?.showModal(); });
media.addEventListener('change', () => { if (state.theme === 'system')
    render(); });
window.addEventListener('error', () => { warning = '页面发生异常，请刷新后重试。'; const el = root.querySelector('.warning'); if (el)
    el.textContent = warning; });
bindWorkbench(root, render);
render();
void cloud.status();
