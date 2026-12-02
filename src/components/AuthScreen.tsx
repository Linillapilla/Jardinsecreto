import React, { useState } from 'react';
import { Eye, EyeOff, Leaf, Lock, Mail, Moon, Sparkles, Sun, Users } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onSignIn,
  onSignUp,
  isDark,
  onToggleTheme,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onSignIn(email.trim(), password);
      } else {
        const res = await onSignUp(email.trim(), password);
        if (res.needsEmailConfirmation) {
          setInfoMessage(
            '¡Cuenta creada! Revisa tu bandeja de entrada para confirmar tu correo e iniciar sesión.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al autenticar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-on-background flex flex-col">
      <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between px-page-margin py-gutter-lg gap-gutter-lg">
        {/* Top bar con selector de tema */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lilac-container text-on-lilac-container border border-outline-variant font-pixel text-pixel-sm">
            <Sparkles className="w-3.5 h-3.5" />
            SIG BOTÁNICO
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-md bg-surface-container-lowest border-2 border-b-4 border-on-surface flex items-center justify-center text-on-surface active:translate-y-0.5 active:border-b-2 transition-all"
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>

        {/* Brand Header (Fiel al flujo Google Stitch) */}
        <header className="flex flex-col items-center text-center gap-gutter-sm">
          <BrandMark size="lg" />
          <div className="space-y-1">
            <h1 className="font-display text-display-lg-mobile text-on-background tracking-tight">
              Jardín Secreto
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-xs mx-auto">
              Repositorio colaborativo y geolocalizado de plantas aromáticas urbanas.
            </p>
          </div>
        </header>

        {/* Tarjeta principal de acceso */}
        <main className="stitch-card p-gutter-md space-y-gutter-md">
          {/* Selector Login / Registro */}
          <div className="grid grid-cols-2 gap-gutter-sm p-1 bg-surface-container rounded-md border border-outline-variant">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 px-3 rounded-sm font-label text-label-lg transition-all ${
                mode === 'login'
                  ? 'bg-primary text-on-primary border border-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 px-3 rounded-sm font-label text-label-lg transition-all ${
                mode === 'register'
                  ? 'bg-secondary text-on-secondary border border-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Registrarme
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-md bg-error-container text-on-error-container border-2 border-error text-body-sm"
            >
              {error}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="p-3 rounded-md bg-lilac-container text-on-lilac-container border-2 border-lilac text-body-sm"
            >
              {infoMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-gutter-md">
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block font-label text-label-sm text-on-surface">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="stitch-input pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block font-label text-label-sm text-on-surface">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="stitch-input pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={mode === 'login' ? 'stitch-btn-primary w-full' : 'stitch-btn-secondary w-full'}
            >
              <Leaf className="w-4 h-4" />
              {submitting
                ? 'Conectando al jardín...'
                : mode === 'login'
                ? 'Entrar al Jardín Secreto'
                : 'Crear cuenta colaborativa'}
            </button>
          </form>
        </main>

        {/* Pie comunitario */}
        <footer className="stitch-card-soft p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-deep-indigo-container text-on-deep-indigo-container border border-on-surface flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <p className="font-body text-body-sm text-on-surface-variant leading-snug">
            Todos los usuarios autenticados comparten el mismo mapa vivo para cuidar, regar y descubrir aromáticas.
          </p>
        </footer>
      </div>
    </div>
  );
};
