import type { DemoData, InfoAlert } from './types';
import { OWNER, TODAY } from './data';
export const daysBetween = (a: string, b: string) => Math.floor((Date.parse(b+'T12:00:00')-Date.parse(a+'T12:00:00'))/86400000);
export function scopedData(data: DemoData, owner = OWNER): DemoData { return {...data, patients:data.patients.filter(p=>p.nutritionistId===owner), templates:data.templates.filter(p=>p.nutritionistId===owner), invitations:data.invitations.filter(p=>p.nutritionistId===owner), answers:data.answers.filter(p=>p.nutritionistId===owner), appointments:data.appointments.filter(p=>p.nutritionistId===owner)}; }
export function getAlerts(raw: DemoData, today = TODAY): InfoAlert[] {
 const d=scopedData(raw); const alerts: InfoAlert[]=[];
 for(const p of d.patients.filter(p=>p.status==='Ativo')) {
  const pending=d.invitations.find(i=>i.patientId===p.id && i.dueAt<today && !d.answers.some(a=>a.invitationId===i.id));
  if(pending) alerts.push({id:`pending-${pending.id}`,patientId:p.id,type:'Pendente',title:'Check-in não respondido',description:'O prazo do último check-in terminou. Que tal entrar em contato?'});
  const answer=d.answers.filter(a=>a.patientId===p.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
  if(answer && (answer.difficulty.trim() || answer.wantsContact)) alerts.push({id:`difficulty-${answer.id}`,patientId:p.id,type:'Dificuldade',title:answer.wantsContact ? 'Gostaria de conversar' : 'Dificuldade relatada',description:answer.difficulty || 'O paciente pediu para conversar com seu nutricionista.'});
  if(daysBetween(p.lastInteraction,today)>14) alerts.push({id:`inactive-${p.id}`,patientId:p.id,type:'Sem interação',title:'Tempo sem acompanhamento',description:`${daysBetween(p.lastInteraction,today)} dias desde a última interação.`});
  const ap=d.appointments.find(a=>a.patientId===p.id && a.status!=='Concluído' && daysBetween(today,a.date)>=0 && daysBetween(today,a.date)<=3);
  if(ap) alerts.push({id:`return-${ap.id}`,patientId:p.id,type:'Retorno',title:'Retorno próximo',description:`${ap.type} em ${formatDate(ap.date)} às ${ap.time}.`});
 }
 return alerts.filter(a=>!d.dismissedAlerts.includes(a.id));
}
export function metrics(raw: DemoData) { const d=scopedData(raw); const total=d.invitations.length; const answered=d.invitations.filter(i=>d.answers.some(a=>a.invitationId===i.id)).length; return {active:d.patients.filter(p=>p.status==='Ativo').length,received:d.answers.filter(a=>daysBetween(a.createdAt,TODAY)>=0&&daysBetween(a.createdAt,TODAY)<7).length,pending:total-answered,responseRate:total?Math.round(answered/total*100):0,attention:new Set(getAlerts(d).filter(a=>a.type!=='Retorno').map(a=>a.patientId)).size}; }
export const formatDate = (date:string) => new Date(date+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.','');
export const initials = (name:string) => name.split(' ').filter(Boolean).slice(0,2).map(n=>n[0]).join('');
export function validateAnswer(values: string[], consent: boolean) { return consent && values.length>0 && values.every(v=>v.trim().length>0); }
