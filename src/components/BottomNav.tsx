import React from 'react';
import { BookOpen, Map as MapIcon, UserCircle } from 'lucide-react';
import type { AppTab } from '../types/database';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  totalPoints: number;
  totalSpecies: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  totalPoints,
  totalSpecies,
}) => {
  const items: {
    id: AppTab;
    label: string;
    badge?: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'map',
      label: 'Mapa',
      badge: totalPoints,
      icon: <MapIcon className="w-5 h-5" />,
    },
    {
      id: 'library',
      label: 'Biblioteca',
      badge: totalSpecies,
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      id: 'profile',
      label: 'Cuenta',
      icon: <UserCircle className="w-5 h-5" />,
    },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-[450] bg-surface-container-lowest border-t-2 border-on-surface px-3 pt-2 pb-safe"
    >
      <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`py-2 px-3 rounded-lg border-2 flex items-center justify-center gap-2 transition-all duration-state-change ${
                active
                  ? 'bg-primary text-on-primary border-on-surface border-b-4 font-label text-label-sm'
                  : 'bg-surface-container-low text-on-surface-variant border-transparent hover:border-outline-variant font-label text-label-sm'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.badge === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-full font-pixel text-[10px] leading-none border ${
                    active
                      ? 'bg-surface-container-lowest text-on-surface border-on-surface'
                      : 'bg-surface-container-high text-on-surface border-outline-variant'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
