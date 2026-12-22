import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck, HeartHandshake, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { validateAnswer } from '@/lib/nutrifollow/rules';
import { Brand } from './layout';
import { Card, Field, Button, Badge, Empty } from './shared';
interface Invite { patient_first_name: string; nutritionist_name: string; template_name: string; questions: string[]; guidance: string; answered: boolean; }
export function PatientArea({ token }: { token: string }) {
  const [invite, setInvite] = useState<Invite | null>(); const [values, setValues] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState(''); const [consent, setConsent] = useState(false); const [contact, setContact] = useState(false);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { void supabase.rpc('get_invitation', { p_token: token }).then(({ data, error }) => { if (error) console.error(error); setInvite((data as Invite) ?? null); }); }, [token]);
  if (invite === undefined) return <div className="loading">Preparando seu acompanhamento…</div>;
  return <div className="patient-area"><header><Brand /></header>
    {!invite ? <Card><Empty title="Link indisponível" description="Este link é inválido ou expirou. Peça um novo ao seu nutricionista." /></Card> : <>
      <div className="patient-intro"><span className="patient-leaf"><HeartHandshake size={28} /></span><Badge>Seu acompanhamento</Badge><h1>Olá, {invite.patient_first_name}.</h1><p>Como você está?<br />Vamos conversar sobre sua semana.</p><small>Acompanhamento com {invite.nutritionist_name || 'seu nutricionista'}</small></div>
      {invite.answered ? <Card className="success-card"><CheckCircle2 size={42} /><h2>Check-in enviado!</h2><p>Obrigado por compartilhar como você está.</p><Badge>Consentimento registrado</Badge></Card>
        : <Card title={invite.template_name} description="Responda com tranquilidade. Este espaço é para você."><form onSubmit={async e => {
          e.preventDefault(); const complete = invite.questions.map((_, i) => values[i] || '');
          if (!validateAnswer(complete, consent)) { setError('Responda todas as perguntas e dê seu consentimento para enviar.'); return; }
          setBusy(true); setError('');
          const wants = contact || complete.some((v, i) => invite.questions[i]?.toLowerCase().includes('conversar') && v.trim().toLowerCase() === 'sim');
          const { error } = await supabase.rpc('submit_checkin', { p_token: token, p_values: complete, p_difficulty: difficulty, p_wants_contact: wants, p_consent: consent });
          setBusy(false);
          if (error) setError('Não foi possível enviar. Tente novamente ou peça um novo link.'); else setInvite({ ...invite, answered: true });
        }}>
          {invite.questions.map((q, i) => <Field key={i} label={q}><textarea aria-label={q} required maxLength={2000} rows={2} value={values[i] || ''} onChange={e => setValues(v => { const n = [...v]; n[i] = e.target.value; return n; })} /></Field>)}
          <Field label="Quer compartilhar alguma dificuldade adicional?"><textarea rows={3} maxLength={2000} value={difficulty} onChange={e => setDifficulty(e.target.value)} placeholder="Opcional." /></Field>
          <label className="check-label"><input type="checkbox" checked={contact} onChange={e => setContact(e.target.checked)} />Gostaria de conversar com meu nutricionista.</label>
          <div className="consent-box"><ShieldCheck size={20} /><div><strong>Sua privacidade importa</strong><p>Suas respostas podem conter informações de saúde. Elas são armazenadas para que {invite.nutritionist_name || 'seu nutricionista'} acompanhe você. Para consultar ou excluir seus dados, fale com o profissional.</p><label className="check-label"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />Consinto com o registro das minhas respostas para este acompanhamento.</label></div></div>
          {error && <p className="form-error" role="alert">{error}</p>}<Button type="submit" disabled={busy}><Send size={16} />{busy ? 'Enviando…' : 'Enviar check-in'}</Button></form></Card>}
      <Card title="Orientações do seu nutricionista"><p className="guidance-text">{invite.guidance || 'Nenhuma orientação registrada.'}</p></Card>
      <p className="patient-disclaimer"><ShieldCheck size={15} />Este acompanhamento não substitui uma consulta e não é um canal de urgência.</p></>}
    <footer>NutriFollow · Cuidado que aproxima.</footer></div>;
}
