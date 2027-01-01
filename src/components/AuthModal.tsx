import { useState } from 'react';
import { AlertCircle, Mail, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'entrar' | 'criar'>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes('@')) {
      setErrorMsg('Informe um e-mail válido para continuar.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'O backend Supabase ainda não foi conectado neste ambiente. Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) {
          setErrorMsg('Não foi possível entrar. Confira seu e-mail e sua senha.');
          return;
        }
        onSuccess('Sessão iniciada');
        onClose();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName.trim() || email.split('@')[0]
            }
          }
        });
        if (error) {
          setErrorMsg('Não foi possível criar sua conta. Tente outro e-mail.');
          return;
        }
        onSuccess('Conta criada. Confira seu e-mail para confirmar.');
        onClose();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'Conecte seu projeto Supabase nas variáveis de ambiente para usar login com Google.'
      );
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
    if (error) {
      setErrorMsg('Não foi possível abrir o login com Google. Tente novamente.');
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 440 }}>
        <div
          className="modal-hero"
          style={{
            background: 'linear-gradient(135deg, #1b1138, #6c47ff, #ff2e74)'
          }}
        >
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar janela de acesso"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <h2 id="auth-modal-title" style={{ margin: 0, fontSize: '1.45rem' }}>
            {mode === 'entrar' ? 'Entrar no Karu' : 'Criar conta no Karu'}
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
            Sincronize sua lista, seu Maratonômetro e suas resenhas em qualquer navegador.
          </p>
        </div>

        <div className="modal-body">
          <div className="filter-bar" role="tablist" aria-label="Modo de acesso">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'entrar'}
              className={`chip-btn ${mode === 'entrar' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('entrar');
                setErrorMsg(null);
              }}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'criar'}
              className={`chip-btn ${mode === 'criar' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('criar');
                setErrorMsg(null);
              }}
            >
              Criar conta
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            {mode === 'criar' && (
              <div className="field-group">
                <label htmlFor="auth-name" className="field-label">
                  Nome de exibição
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="field-input"
                  placeholder="Como o clube vai chamar você"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            )}

            <div className="field-group">
              <label htmlFor="auth-email" className="field-label">
                E-mail
              </label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="auth-password" className="field-label">
                Senha
              </label>
              <input
                id="auth-password"
                type="password"
                className="field-input"
                placeholder="Pelo menos 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <div className="field-error" role="alert">
                <AlertCircle size={15} aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%' }}
            >
              <Mail size={16} aria-hidden="true" />
              {loading
                ? 'Processando...'
                : mode === 'entrar'
                  ? 'Entrar com e-mail'
                  : 'Criar minha conta'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleGoogleLogin}
            >
              Continuar com Google
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
