import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabase';
import { useAuth } from './hooks/useAuth';
import { AuthScreen } from './components/AuthScreen';
import { ConfigNotice } from './components/ConfigNotice';
import { HomePage } from './pages/HomePage';

export const App: React.FC = () => {
  const { user, loading, signIn, signUp, signOut } = useAuth();
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('jardin-secreto-theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('jardin-secreto-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('jardin-secreto-theme', 'light');
    }
  }, [isDark]);

  if (!isSupabaseConfigured) {
    return <ConfigNotice />;
  }

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-background text-on-background flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="font-label text-label-lg text-on-surface-variant">
          Abriendo el Jardín Secreto...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onSignIn={signIn}
        onSignUp={signUp}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />
    );
  }

  return (
    <HomePage
      user={user}
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
      onSignOut={signOut}
    />
  );
};

export default App;
