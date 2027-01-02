import { poses, modes, fresh, add, remove, duration, total, draftStore } from './lesson.js';
const esc = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let store;
try {
    store = draftStore(localStorage);
}
catch {
    store = { load: () => fresh(), save: () => false };
}
let d = store.load(), notice = '', query = '';
const labels = { theme: '主题备课', member: '会员备课', free: '自由备课' };
export function workbench() { return `<section class="card lesson"><div class="choices">${modes.map(m => `<button data-mode="${m}" aria-pressed="${d.mode === m}">${labels[m]}</button>`).join('')}</div><p class="muted">${d.mode === 'member' ? '会员搜索、多选及规则推荐将在 Alpha 2 接入；当前仅手动编排。' : '主题模板将在 Alpha 2 接入；当前仅手动编排。'}</p><label>课程名称 <input data-title maxlength="100" value="${esc(d.title)}"></label><h2>已选动作 · ${d.entries.length} 项 · ${Math.floor(total(d) / 60)}分${total(d) % 60}秒</h2><div class="frames">${d.entries.map((x, i) => `<article><strong>${i + 1}. ${poses.find(p => p.id === x.poseId).name}</strong><label>秒 <input type="number" min="1" max="3600" data-duration="${x.id}" value="${x.seconds}"></label><button data-remove="${x.id}">删除</button></article>`).join('') || '<p>尚未添加动作</p>'}</div><button data-clear>清空草稿</button><h2>体式资源</h2><label>搜索 <input data-search value="${esc(query)}" placeholder="名称或分类"></label><div class="pose-list">${poses.filter(p => (p.name + p.category).includes(query)).map(p => `<article>${p.asset ? `<img src="${p.asset.path}" alt="" loading="lazy">` : '<span class="asset-empty">暂无图</span>'}<div><strong>${p.name}</strong><small>${p.category} · ${p.asset ? '历史素材' : '待审核素材'}</small></div><button data-add="${p.id}">添加</button></article>`).join('')}</div><p role="status">${esc(notice)}</p><small>本地单份草稿；示例时长非教学建议，未经审核不可用于正式课堂。</small></section>`; }
function save() { notice = store.save(d) ? '草稿已保存' : '存储不可用，草稿仅保留在当前页面'; }
export function bindWorkbench(root, render) { root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b)
    return; const a = b.dataset; if (a.mode && modes.includes(a.mode))
    d = { ...d, mode: a.mode };
else if (a.add)
    d = add(d, a.add);
else if (a.remove)
    d = remove(d, Number(a.remove));
else if ('clear' in a) {
    if (!confirm('清空当前草稿？'))
        return;
    d = fresh(d.mode);
}
else
    return; save(); render(); }); root.addEventListener('change', e => { const x = e.target; if (x.hasAttribute('data-title'))
    d = { ...d, title: x.value.slice(0, 100) };
else if (x.hasAttribute('data-duration'))
    d = duration(d, Number(x.dataset.duration), Number(x.value));
else if (x.hasAttribute('data-search')) {
    query = x.value;
    render();
    return;
}
else
    return; save(); render(); }); }
