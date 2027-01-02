export const poses = [{ "id": "tadasana", "name": "山式", "category": "站立", "seconds": 60, "asset": { "version": "V3.2-legacy", "status": "legacy-approved", "path": "assets/tadasana.webp" } }, { "id": "vrksasana", "name": "树式", "category": "平衡", "seconds": 90, "asset": { "version": "V3.2-legacy", "status": "legacy-approved", "path": "assets/vrksasana.webp" } }, { "id": "virabhadrasana-ii", "name": "战士二式", "category": "站立", "seconds": 90, "asset": { "version": "V3.2-legacy", "status": "legacy-approved", "path": "assets/virabhadrasana-ii.webp" } }, { "id": "balasana", "name": "婴儿式", "category": "修复", "seconds": 120, "asset": null }, { "id": "adho-mukha-svanasana", "name": "下犬式", "category": "倒置", "seconds": 90, "asset": null }, { "id": "bhujangasana", "name": "眼镜蛇式", "category": "后弯", "seconds": 60, "asset": null }, { "id": "setu-bandha-sarvangasana", "name": "桥式", "category": "后弯", "seconds": 90, "asset": null }, { "id": "paschimottanasana", "name": "坐姿前屈", "category": "前屈", "seconds": 120, "asset": null }, { "id": "baddha-konasana", "name": "束角式", "category": "坐姿", "seconds": 120, "asset": null }, { "id": "marjaryasana-bitilasana", "name": "猫牛式", "category": "热身", "seconds": 120, "asset": null }, { "id": "utkatasana", "name": "幻椅式", "category": "站立", "seconds": 60, "asset": null }, { "id": "savasana", "name": "挺尸式", "category": "修复", "seconds": 300, "asset": null }];
export const modes = ['theme', 'member', 'free'];
export const fresh = (mode = 'free') => ({ mode, title: '未命名课程', entries: [], nextId: 1 });
export function add(d, poseId) { const p = poses.find(p => p.id === poseId); if (!p || d.entries.length >= 200)
    return d; return { ...d, nextId: d.nextId + 1, entries: [...d.entries, { id: d.nextId, poseId, seconds: p.seconds }] }; }
export function remove(d, id) { return { ...d, entries: d.entries.filter(x => x.id !== id) }; }
export function duration(d, id, seconds) { if (!Number.isInteger(seconds) || seconds < 1 || seconds > 3600)
    return d; return { ...d, entries: d.entries.map(x => x.id === id ? { ...x, seconds } : x) }; }
export const total = (d) => d.entries.reduce((n, x) => n + x.seconds, 0);
export function normalizeDraft(x) { if (!x || typeof x !== 'object')
    return fresh(); const a = x; const d = fresh(modes.includes(a.mode) ? a.mode : 'free'); d.title = typeof a.title === 'string' ? a.title.slice(0, 100) : d.title; const seen = new Set(); if (Array.isArray(a.entries))
    for (const v of a.entries.slice(0, 200)) {
        if (v && Number.isSafeInteger(v.id) && v.id > 0 && v.id < Number.MAX_SAFE_INTEGER - 1000 && !seen.has(v.id) && poses.some(p => p.id === v.poseId) && Number.isInteger(v.seconds) && v.seconds >= 1 && v.seconds <= 3600) {
            seen.add(v.id);
            d.entries.push({ id: v.id, poseId: v.poseId, seconds: v.seconds });
        }
    } d.nextId = Math.max(0, ...seen) + 1; return d; }
export function draftStore(s) { return { load() { try {
        return normalizeDraft(JSON.parse(s.getItem('liny-e02-draft') || 'null'));
    }
    catch {
        return fresh();
    } }, save(d) { try {
        s.setItem('liny-e02-draft', JSON.stringify(d));
        return true;
    }
    catch {
        return false;
    } } }; }
