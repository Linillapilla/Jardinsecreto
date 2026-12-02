import L from 'leaflet';
import type { PlantStatus } from '../types/database';

export interface StatusMeta {
  label: PlantStatus;
  subtitle: string;
  pinColor: string;
  pinAccent: string;
  badgeClasses: string;
  chipActiveClasses: string;
}

export const STATUS_META: Record<PlantStatus, StatusMeta> = {
  Diva: {
    label: 'Diva',
    subtitle: 'Saludable y radiante',
    pinColor: '#3C670D',
    pinAccent: '#A2D571',
    badgeClasses:
      'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border-on-surface',
    chipActiveClasses:
      'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border-on-surface',
  },
  'Falta agua': {
    label: 'Falta agua',
    subtitle: 'Necesita riego pronto',
    pinColor: '#7031D9',
    pinAccent: '#D3BBFF',
    badgeClasses:
      'bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary border-on-surface',
    chipActiveClasses:
      'bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary border-on-surface',
  },
  'Falta abono': {
    label: 'Falta abono',
    subtitle: 'Necesita nutrientes',
    pinColor: '#904900',
    pinAccent: '#FFB783',
    badgeClasses:
      'bg-light-tertiary text-light-on-tertiary dark:bg-dark-tertiary dark:text-dark-on-tertiary border-on-surface',
    chipActiveClasses:
      'bg-light-tertiary text-light-on-tertiary dark:bg-dark-tertiary dark:text-dark-on-tertiary border-on-surface',
  },
};

export function getGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function getSpeciesEmoji(plantName: string): string {
  const normalized = plantName.trim().toLowerCase();
  if (normalized.includes('ruda')) return '🌿';
  if (normalized.includes('romero')) return '🌲';
  if (normalized.includes('sábila') || normalized.includes('sabila') || normalized.includes('aloe')) return '🌵';
  if (normalized.includes('perejil')) return '🥬';
  if (normalized.includes('orégano') || normalized.includes('oregano')) return '🌱';
  if (normalized.includes('cidrón') || normalized.includes('cidron')) return '🍋';
  if (normalized.includes('yerbabuena') || normalized.includes('hierbabuena') || normalized.includes('menta'))
    return '🍃';
  return '🪴';
}

/**
 * Crea un pin SVG personalizado de Leaflet estilizado con bordes táctiles del sistema Google Stitch.
 */
export function createPlantPinIcon(status: PlantStatus, plantName: string, isSelected = false): L.DivIcon {
  const meta = STATUS_META[status];
  const emoji = getSpeciesEmoji(plantName);
  const scale = isSelected ? 1.18 : 1;

  const html = `
    <div style="transform: scale(${scale}); transition: transform 120ms ease-out; display: flex; flex-direction: column; align-items: center;">
      <div style="
        width: 38px;
        height: 38px;
        border-radius: 14px 14px 14px 4px;
        transform: rotate(-45deg);
        background: ${meta.pinColor};
        border: 2.5px solid #191B23;
        box-shadow: 0 4px 0 #191B23;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          font-size: 17px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 9999px;
          background: ${meta.pinAccent};
          border: 1.5px solid #191B23;
        ">${emoji}</span>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'jardin-marker-wrapper',
    html,
    iconSize: [42, 48],
    iconAnchor: [21, 44],
  });
}

export function createDraggablePinIcon(): L.DivIcon {
  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;">
      <div style="
        width: 44px;
        height: 44px;
        border-radius: 9999px;
        background: #7031D9;
        border: 3px solid #191B23;
        box-shadow: 0 5px 0 #191B23;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        font-size: 20px;
      ">📍</div>
    </div>
  `;

  return L.divIcon({
    className: 'jardin-marker-wrapper',
    html,
    iconSize: [44, 48],
    iconAnchor: [22, 44],
  });
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate.slice(0, 10);
  }
}

export function formatAuthorLabel(email: string | null, userId: string | null): string {
  if (email && email.includes('@')) {
    return email.split('@')[0];
  }
  if (userId) {
    return `Guardían #${userId.slice(0, 5)}`;
  }
  return 'Comunidad';
}
