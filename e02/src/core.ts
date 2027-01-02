export type Role='teacher'|'member'; export type Theme='light'|'dark'|'system';
export const menus={teacher:['工作台','课表','备课','会员','我的'],member:['首页','约课','课卡','我的']};
export interface State {role:Role;theme:Theme;teacher:number;member:number}
export const defaults:State={role:'teacher',theme:'system',teacher:0,member:0};
export function normalize(x:unknown):State {const a=(x&&typeof x==='object'?x:{}) as Partial<State>;return {role:a.role==='member'?'member':'teacher',theme:a.theme==='dark'||a.theme==='light'?a.theme:'system',teacher:Number.isInteger(a.teacher)&&a.teacher!>=0&&a.teacher!<5?a.teacher!:0,member:Number.isInteger(a.member)&&a.member!>=0&&a.member!<4?a.member!:0};}
export interface Store {load():State;save(s:State):boolean}
export function localStore(storage:Pick<Storage,'getItem'|'setItem'>):Store {const key='liny-e01-alpha1';return {load(){try{return normalize(JSON.parse(storage.getItem(key)||'null'))}catch{return {...defaults}}},save(s){try{storage.setItem(key,JSON.stringify(s));return true}catch{return false}}};}
export interface CloudAdapter {status():Promise<'unconfigured'|'ready'>}
export const cloud:CloudAdapter={async status(){return 'unconfigured'}};
