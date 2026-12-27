export const menus = { teacher: ['工作台', '课表', '备课', '会员', '我的'], member: ['首页', '约课', '课卡', '我的'] };
export const defaults = { role: 'teacher', theme: 'system', teacher: 0, member: 0 };
export function normalize(x) { const a = (x && typeof x === 'object' ? x : {}); return { role: a.role === 'member' ? 'member' : 'teacher', theme: a.theme === 'dark' || a.theme === 'light' ? a.theme : 'system', teacher: Number.isInteger(a.teacher) && a.teacher >= 0 && a.teacher < 5 ? a.teacher : 0, member: Number.isInteger(a.member) && a.member >= 0 && a.member < 4 ? a.member : 0 }; }
export function localStore(storage) { const key = 'liny-e01-alpha1'; return { load() { try {
        return normalize(JSON.parse(storage.getItem(key) || 'null'));
    }
    catch {
        return { ...defaults };
    } }, save(s) { try {
        storage.setItem(key, JSON.stringify(s));
        return true;
    }
    catch {
        return false;
    } } }; }
export const cloud = { async status() { return 'unconfigured'; } };
