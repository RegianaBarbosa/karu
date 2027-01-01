import {
  Bell,
  Bookmark,
  Compass,
  Gauge,
  Home,
  Users
} from 'lucide-react';
import { NavSection } from '../types/karu';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  unreadCount: number;
  maratonometroPct: number;
  levelTitle: string;
  theme: 'light' | 'dark';
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'minha_lista', label: 'Minha Lista', icon: Bookmark },
  { id: 'comunidade', label: 'Comunidade', icon: Users },
  { id: 'maratonometro', label: 'Maratonômetro', icon: Gauge },
  { id: 'explorar', label: 'Explorar', icon: Compass },
  { id: 'notificacoes', label: 'Notificações', icon: Bell }
];

export function Sidebar({
  activeSection,
  onNavigate,
  unreadCount,
  maratonometroPct,
  levelTitle,
  theme
}: SidebarProps) {
  const logoSrc =
    theme === 'dark'
      ? '/brand/karu-logo-horizontal-dark.png'
      : '/brand/karu-logo-horizontaL.png';

  return (
    <aside className="karu-sidebar" aria-label="Navegação principal">
      <div>
        <button
          type="button"
          className="karu-brand-row"
          onClick={() => onNavigate('inicio')}
          aria-label="Voltar para o início do Karu"
        >
          <img src={logoSrc} alt="Karu" className="karu-brand-logo" />
        </button>

        <nav className="karu-nav-list">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                className={`karu-nav-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(id)}
              >
                <span className="karu-nav-btn-left">
                  <Icon size={19} aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {id === 'notificacoes' && unreadCount > 0 && (
                  <span
                    className="karu-badge-count"
                    aria-label={`${unreadCount} notificações não lidas`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="karu-sidebar-footer">
        <button
          type="button"
          className="karu-mini-profile"
          onClick={() => onNavigate('maratonometro')}
          aria-label="Abrir seu Maratonômetro"
        >
          <span className="karu-avatar" aria-hidden="true">
            RC
          </span>
          <span className="karu-mini-profile-info">
            <span className="karu-mini-profile-name">@clube_karu</span>
            <span className="karu-mini-profile-meta">
              {maratonometroPct}% · {levelTitle}
            </span>
          </span>
        </button>
      </div>
    </aside>
  );
}
