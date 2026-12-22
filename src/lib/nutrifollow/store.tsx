import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '../supabase';
import type { DemoData, Patient, Template, Invitation, Appointment, Profile } from './types';
import { emptyData, setOwner, localDate, QUESTIONS } from './data';

interface Store { data: DemoData; update: (fn: (d: DemoData) => DemoData) => void; ready: boolean; }
const Context = createContext<Store | null>(null);
export const newId = () => crypto.randomUUID();
const day = (v: string | null) => (v ? localDate(new Date(v)) : '');
const check = <T extends { error: { message: string } | null }>(r: T) => { if (r.error) throw new Error(r.error.message); return r; };

async function load(uid: string): Promise<DemoData> {
  const q = (t: string) => supabase.from(t).select('*');
  const [pr, p, t, i, a, ap, d] = (await Promise.all([q('profiles'), q('patients').order('created_at'), q('templates').order('created_at'), q('invitations').order('sent_at', { ascending: false }), q('answers'), q('appointments'), q('dismissed_alerts')])).map(r => check(r).data as any[]);
  const n = pr![0] ?? {};
  let templates: Template[] = t!.map(x => ({ id: x.id, nutritionistId: uid, name: x.name, frequency: x.frequency, questions: x.questions }));
  if (!templates.length) {
    const first: Template = { id: newId(), nutritionistId: uid, name: 'Acompanhamento semanal', frequency: 'Semanal', questions: [...QUESTIONS] };
    check(await supabase.from('templates').insert(templateRow(first)));
    templates = [first];
  }
  return {
    profile: { name: n.name || n.email?.split('@')[0] || 'Nutricionista', email: n.email ?? '', phone: n.phone ?? '', crn: n.crn ?? '', weeklyReminder: n.weekly_reminder ?? true, retention: n.retention || '12 meses' },
    templates,
    patients: p!.map(x => ({ id: x.id, nutritionistId: uid, name: x.name, email: x.email, phone: x.phone, firstConsultation: x.first_consultation ?? day(x.created_at), frequency: x.frequency, status: x.status, lastInteraction: x.last_interaction ?? day(x.created_at), guidance: x.guidance, color: x.color })),
    invitations: i!.map(x => ({ id: x.id, nutritionistId: uid, patientId: x.patient_id, templateId: x.template_id, sentAt: day(x.sent_at), dueAt: day(x.due_at) })),
    answers: a!.map(x => ({ id: x.id, nutritionistId: uid, patientId: x.patient_id, invitationId: x.invitation_id, createdAt: day(x.created_at), values: x.answer_values, difficulty: x.difficulty, wantsContact: x.wants_contact, consent: x.consent })),
    appointments: ap!.map(x => ({ id: x.id, nutritionistId: uid, patientId: x.patient_id, date: x.date, time: x.time.slice(0, 5), type: x.type, status: x.status, note: x.note })),
    dismissedAlerts: d!.map(x => x.alert_key),
  };
}
const patientRow = (p: Patient) => ({ id: p.id, name: p.name, email: p.email, phone: p.phone, first_consultation: p.firstConsultation || null, frequency: p.frequency, status: p.status, last_interaction: p.lastInteraction || null, guidance: p.guidance, color: p.color });
const templateRow = (t: Template) => ({ id: t.id, name: t.name, frequency: t.frequency, questions: t.questions });
const invitationRow = (i: Invitation) => ({ id: i.id, patient_id: i.patientId, template_id: i.templateId, sent_at: new Date(i.sentAt + 'T12:00:00').toISOString(), due_at: new Date(i.dueAt + 'T23:59:59').toISOString() });
const appointmentRow = (a: Appointment) => ({ id: a.id, patient_id: a.patientId, date: a.date, time: a.time, type: a.type, status: a.status, note: a.note });
const profileRow = (p: Profile) => ({ name: p.name, email: p.email, phone: p.phone, crn: p.crn, weekly_reminder: p.weeklyReminder, retention: p.retention });

async function syncTable<T extends { id: string }>(table: string, before: T[], after: T[], row: (x: T) => object) {
  const old = new Map(before.map(x => [x.id, x]));
  const added = after.filter(x => !old.has(x.id));
  if (added.length) check(await supabase.from(table).insert(added.map(row)));
  for (const x of after) if (old.has(x.id) && old.get(x.id) !== x) check(await supabase.from(table).update(row(x)).eq('id', x.id));
}
async function removeRows<T extends { id: string }>(table: string, before: T[], after: T[]) {
  const keep = new Set(after.map(x => x.id));
  const gone = before.filter(x => !keep.has(x.id)).map(x => x.id);
  if (gone.length) check(await supabase.from(table).delete().in('id', gone));
}
async function sync(uid: string, a: DemoData, b: DemoData) {
  await removeRows('appointments', a.appointments, b.appointments);
  await removeRows('invitations', a.invitations, b.invitations);
  await removeRows('patients', a.patients, b.patients);
  await removeRows('templates', a.templates, b.templates);
  await syncTable('patients', a.patients, b.patients, patientRow);
  await syncTable('templates', a.templates, b.templates, templateRow);
  await syncTable('invitations', a.invitations, b.invitations, invitationRow);
  await syncTable('appointments', a.appointments, b.appointments, appointmentRow);
  if (a.profile !== b.profile) check(await supabase.from('profiles').update(profileRow(b.profile)).eq('id', uid));
  const seen = b.dismissedAlerts.filter(k => !a.dismissedAlerts.includes(k));
  if (seen.length) check(await supabase.from('dismissed_alerts').upsert(seen.map(alert_key => ({ nutritionist_id: uid, alert_key }))));
}

export function DataProvider({ uid, children }: { uid: string; children: ReactNode }) {
  setOwner(uid);
  const [data, setData] = useState(emptyData);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef(data);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const refresh = useCallback(async () => {
    try { const next = await load(uid); if (pending.current) return; current.current = next; setData(next); setReady(true); setFailed(false); }
    catch (e) { console.error(e); setFailed(true); }
  }, [uid]);
  useEffect(() => {
    void refresh();
    const onFocus = () => { if (!pending.current) void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);
  const update = useCallback((fn: (d: DemoData) => DemoData) => {
    const before = current.current; const after = fn(before);
    current.current = after; setData(after); pending.current++;
    queue.current = queue.current.then(() => sync(uid, before, after)).then(
      () => { pending.current--; },
      async e => { console.error(e); pending.current--; toast.error('Não foi possível salvar. Os dados foram recarregados.'); await refresh(); },
    );
  }, [uid, refresh]);
  if (failed && !ready) return <div className="loading">Não foi possível carregar seus dados. <button className="btn" onClick={() => void refresh()}>Tentar novamente</button></div>;
  return <Context.Provider value={{ data, update, ready }}>{children}</Context.Provider>;
}
export function useDemo() { const v = useContext(Context); if (!v) throw new Error('Contexto indisponível'); return v; }
