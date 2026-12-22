import type { DemoData } from './types';
export let OWNER = '';
export const setOwner = (id: string) => { OWNER = id; };
export const localDate = (d: Date = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const addDays = (date: string, n: number) => { const d = new Date(date+'T12:00:00'); d.setDate(d.getDate()+n); return localDate(d); };
export const TODAY = localDate();
export const QUESTIONS = ['Como foi sua semana?', 'Conseguiu seguir as orientações?', 'Qual foi sua maior dificuldade?', 'Como está sua disposição?', 'Gostaria de conversar com seu nutricionista?'];
export function emptyData(): DemoData { return { patients:[], templates:[], invitations:[], answers:[], appointments:[], dismissedAlerts:[], profile:{name:'',email:'',phone:'',crn:'',weeklyReminder:true,retention:'12 meses'} }; }
