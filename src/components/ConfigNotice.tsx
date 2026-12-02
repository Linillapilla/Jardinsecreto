import React from 'react';
import { Database, KeyRound } from 'lucide-react';
import { BrandMark } from './BrandMark';

export const ConfigNotice: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-background text-on-background flex items-center justify-center p-page-margin">
      <div className="max-w-md w-full stitch-card p-gutter-lg space-y-gutter-md">
        <div className="flex items-center gap-3">
          <BrandMark size="sm" />
          <div>
            <h1 className="font-display text-headline-lg-mobile text-on-surface">
              Configura Supabase
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Faltan las variables de entorno del proyecto.
            </p>
          </div>
        </div>

        <div className="stitch-card-soft p-3.5 space-y-2 text-body-sm text-on-surface-variant">
          <p className="flex items-center gap-2 font-label text-on-surface">
            <KeyRound className="w-4 h-4 text-primary" />
            Pasos rápidos en local:
          </p>
          <ol className="list-decimal list-inside space-y-1.5">
            <li>
              Copia <code className="font-mono text-primary">.env.example</code> como{' '}
              <code className="font-mono text-primary">.env</code>.
            </li>
            <li>
              Agrega tu <code className="font-mono">VITE_SUPABASE_URL</code> y{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>.
            </li>
            <li>
              Ejecuta <code className="font-mono">supabase/schema.sql</code> en el SQL Editor de Supabase.
            </li>
            <li>Reinicia el servidor con <code className="font-mono">npm run dev</code>.</li>
          </ol>
        </div>

        <div className="flex items-center gap-2 text-body-sm text-outline">
          <Database className="w-4 h-4 shrink-0" />
          <span>Consulta el archivo README.md para la guía paso a paso.</span>
        </div>
      </div>
    </div>
  );
};
