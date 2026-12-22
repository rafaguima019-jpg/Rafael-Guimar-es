import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Brand } from './layout';
import { Card, Field, Button } from './shared';
export function Auth() {
  const [signup, setSignup] = useState(false); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  return <div className="patient-area"><header><Brand /></header>
    <Card title={signup ? 'Criar conta de nutricionista' : 'Entrar no seu consultório'} description="Mais acompanhamento, menos esquecimentos.">
      <form className="panel-padding" onSubmit={async e => {
        e.preventDefault(); setBusy(true); setMsg('');
        const f = new FormData(e.currentTarget); const email = String(f.get('email')), password = String(f.get('password'));
        const { data, error } = signup
          ? await supabase.auth.signUp({ email, password, options: { data: { name: String(f.get('name')) }, emailRedirectTo: location.origin } })
          : await supabase.auth.signInWithPassword({ email, password });
        setBusy(false);
        if (error) setMsg(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message === 'Email not confirmed' ? 'Confirme seu e-mail antes de entrar.' : `Não foi possível continuar: ${error.message}`);
        else if (signup && !data.session) setMsg('Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.');
      }}>
        {signup && <Field label="Nome completo"><input name="name" required /></Field>}
        <Field label="E-mail"><input name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Senha"><input name="password" type="password" required minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} /></Field>
        {msg && <p className="form-error" role="alert">{msg}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Aguarde…' : signup ? 'Criar conta' : 'Entrar'}</Button>{' '}
        <Button secondary onClick={() => { setSignup(!signup); setMsg(''); }}>{signup ? 'Já tenho conta' : 'Criar conta'}</Button>
      </form>
    </Card></div>;
}
