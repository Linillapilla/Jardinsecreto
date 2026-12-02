import React from 'react';
import type { User } from '@supabase/supabase-js';
import { LogOut, MapPin, Moon, Sparkles, Sprout, Sun } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface ProfileViewProps {
  user: User;
  totalGlobalCount: number;
  userContributionsCount: number;
  totalSpeciesCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onSignOut: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  totalGlobalCount,
  userContributionsCount,
  totalSpeciesCount,
  isDark,
  onToggleTheme,
  onSignOut,
}) => {
  return (
    <div className="flex-1 overflow-y-auto bg-background px-page-margin pt-4 pb-28">
      <div className="max-w-md mx-auto space-y-gutter-md">
        <header className="stitch-card p-gutter-md flex items-center gap-3.5">
          <BrandMark size="sm" />
          <div className="min-w-0 flex-1">
            <span className="font-pixel text-pixel-sm text-primary">
              GUARDIANÍA COLABORATIVA
            </span>
            <h1 className="font-display text-headline-lg-mobile text-on-surface truncate">
              {user.email?.split('@')[0] ?? 'Jardinero/a'}
            </h1>
            <p className="font-mono text-mono-sm text-on-surface-variant truncate">
              {user.email}
            </p>
          </div>
        </header>

        {/* Estadísticas de comunidad */}
        <section className="grid grid-cols-3 gap-2.5">
          <div className="stitch-card p-3 text-center space-y-1">
            <MapPin className="w-5 h-5 text-primary mx-auto" />
            <div className="font-pixel text-pixel-lg text-on-surface">
              {userContributionsCount}
            </div>
            <div className="font-body text-body-sm text-on-surface-variant">
              Tus aportes
            </div>
          </div>

          <div className="stitch-card p-3 text-center space-y-1">
            <Sparkles className="w-5 h-5 text-secondary mx-auto" />
            <div className="font-pixel text-pixel-lg text-on-surface">
              {totalGlobalCount}
            </div>
            <div className="font-body text-body-sm text-on-surface-variant">
              Total jardín
            </div>
          </div>

          <div className="stitch-card p-3 text-center space-y-1">
            <Sprout className="w-5 h-5 text-tertiary mx-auto" />
            <div className="font-pixel text-pixel-lg text-on-surface">
              {totalSpeciesCount}
            </div>
            <div className="font-body text-body-sm text-on-surface-variant">
              Especies
            </div>
          </div>
        </section>

        {/* Apariencia y sesión */}
        <section className="stitch-card p-gutter-md space-y-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="stitch-btn-surface w-full justify-between"
          >
            <span className="flex items-center gap-2">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}</span>
            </span>
            <span className="font-pixel text-pixel-sm px-2 py-0.5 rounded bg-surface-container">
              {isDark ? 'DARK' : 'LIGHT'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSignOut()}
            className="w-full py-3 px-4 rounded-md bg-error-container text-on-error-container border-2 border-b-4 border-on-surface font-label text-label-lg flex items-center justify-center gap-2 active:translate-y-0.5 active:border-b-2 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </section>
      </div>
    </div>
  );
};
