import { Copy, Download, Sparkles } from 'lucide-react';
import { ORIGIN_TAGS } from '../data/catalog';
import {
  downloadMaratoneiCard,
  MaratonometroStats
} from '../utils/maratonometro';

interface MaratonometroViewProps {
  stats: MaratonometroStats;
  highlightTitle: string;
  reviewsCount: number;
  onNotify: (msg: string) => void;
}

export function MaratonometroView({
  stats,
  highlightTitle,
  reviewsCount,
  onNotify
}: MaratonometroViewProps) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (stats.percentage / 100) * circumference;

  const badges = [
    {
      id: 'maratonista',
      emoji: '👑',
      title: 'Maratonista',
      desc: 'Assistiu mais de 30 episódios',
      unlocked: stats.watchedEpisodes >= 30
    },
    {
      id: 'favorito',
      emoji: '⭐',
      title: 'Favorito do clube',
      desc: 'Concluiu pelo menos 2 doramas',
      unlocked: stats.completedDramas >= 2
    },
    {
      id: 'social',
      emoji: '💬',
      title: 'Voz da comunidade',
      desc: 'Publicou resenhas ou reações',
      unlocked: reviewsCount >= 1
    },
    {
      id: 'conquista',
      emoji: '🏆',
      title: 'Temporada fechada',
      desc: 'Atingiu 75% no Maratonômetro',
      unlocked: stats.percentage >= 75
    }
  ];

  function handleDownload() {
    downloadMaratoneiCard(stats, highlightTitle, '@clube_karu');
    onNotify('Card Maratonei baixado');
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      onNotify('Link copiado');
    } catch {
      onNotify('Link pronto para compartilhar');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header>
        <h1 className="section-title" style={{ fontSize: '1.65rem' }}>
          Maratonômetro
        </h1>
        <p className="section-subtitle">
          Acompanhe seu ritmo de episódios e gere seu card para compartilhar com o clube.
        </p>
      </header>

      <div className="maratonometro-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Painel Principal */}
          <section className="surface-card" aria-label="Resumo do Maratonômetro">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                flexWrap: 'wrap'
              }}
            >
              <svg
                width="160"
                height="160"
                viewBox="0 0 160 160"
                role="img"
                aria-label={`Progresso do Maratonômetro: ${stats.percentage}%`}
              >
                <defs>
                  <linearGradient id="karuRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFB800" />
                    <stop offset="50%" stopColor="#FF2E74" />
                    <stop offset="100%" stopColor="#6C47FF" />
                  </linearGradient>
                </defs>
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-surface-soft)"
                  strokeWidth="16"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="url(#karuRing)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 80 80)"
                />
                <text
                  x="80"
                  y="78"
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="30"
                  fontWeight="800"
                >
                  {stats.percentage}%
                </text>
                <text
                  x="80"
                  y="100"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="12"
                  fontWeight="600"
                >
                  {stats.watchedEpisodes} / {stats.totalActiveEpisodes} ep
                </text>
              </svg>

              <div style={{ flex: 1, minWidth: 200 }}>
                <span
                  className="origin-tag origin-J-Drama"
                  style={{ marginBottom: 8 }}
                >
                  <Sparkles size={12} style={{ marginRight: 5 }} aria-hidden="true" />
                  {stats.levelTitle}
                </span>
                <h2 style={{ margin: '6px 0', fontSize: '1.25rem', fontWeight: 800 }}>
                  {stats.watchedEpisodes} de {stats.totalActiveEpisodes} episódios assistidos
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {stats.levelMessage}.
                </p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-tile">
                <span className="stat-tile-value">{stats.completedDramas}</span>
                <span className="stat-tile-label">Doramas concluídos</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile-value">{stats.watchingDramas}</span>
                <span className="stat-tile-label">Assistindo agora</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile-value">{stats.estimatedHours}h</span>
                <span className="stat-tile-label">Tempo estimado</span>
              </div>
            </div>
          </section>

          {/* Distribuição por Tag de Origem */}
          <section className="surface-card" aria-label="Episódios por origem">
            <h2 className="section-title" style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Episódios por origem
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ORIGIN_TAGS.map((tag) => {
                const count = stats.byOrigin[tag];
                const share =
                  stats.watchedEpisodes > 0
                    ? Math.round((count / stats.watchedEpisodes) * 100)
                    : 0;
                return (
                  <div key={tag}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        marginBottom: 5
                      }}
                    >
                      <span>{tag}</span>
                      <span>
                        {count} ep · {share}%
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${share}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Conquistas */}
          <section className="surface-card" aria-label="Selos e conquistas">
            <h2 className="section-title" style={{ fontSize: '1.08rem' }}>
              Suas conquistas
            </h2>
            <div className="badges-grid">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`badge-card ${b.unlocked ? '' : 'is-locked'}`}
                >
                  <span className="badge-emoji" aria-hidden="true">
                    {b.emoji}
                  </span>
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block' }}>
                      {b.title}
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {b.desc}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        marginTop: 4,
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: b.unlocked ? 'var(--karu-raspberry)' : 'var(--text-muted)'
                      }}
                    >
                      {b.unlocked ? 'Desbloqueado' : 'Em progresso'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Card Compartilhável Maratonei! */}
        <aside className="maratonei-preview" aria-label="Prévia do card compartilhável Maratonei">
          <span style={{ fontSize: '0.84rem', fontWeight: 700, opacity: 0.9 }}>
            karu · @clube_karu
          </span>
          <h2 className="maratonei-title">Maratonei!</h2>
          <div style={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1 }}>
            {stats.percentage}%
          </div>
          <span style={{ fontSize: '0.88rem', opacity: 0.9 }}>
            {stats.watchedEpisodes} de {stats.totalActiveEpisodes} episódios
          </span>

          <div className="maratonei-pill-card">
            {stats.levelTitle}
            <span
              style={{
                display: 'block',
                fontSize: '0.82rem',
                color: 'var(--karu-violet)',
                marginTop: 4
              }}
            >
              Destaque: {highlightTitle}
            </span>
          </div>

          <span className="maratonei-hashtag">#Karu</span>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              width: '100%',
              marginTop: 6
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleDownload}
            >
              <Download size={16} aria-hidden="true" />
              Baixar card
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{
                width: '100%',
                background: 'rgba(250, 249, 253, 0.14)',
                color: '#FFFFFF',
                borderColor: 'rgba(250, 249, 253, 0.35)'
              }}
              onClick={handleCopyLink}
            >
              <Copy size={16} aria-hidden="true" />
              Copiar link
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
