import { useState } from 'react';
import { Eye, EyeOff, Flag, Heart, MessageCircle, ShieldAlert, Star } from 'lucide-react';
import { Drama, FeedActivity } from '../types/karu';
import { SEALS_META } from '../data/catalog';

interface ComunidadeViewProps {
  feed: FeedActivity[];
  catalog: Drama[];
  onToggleLike: (id: string) => void;
  onOpenDrama: (drama: Drama) => void;
  onReportSpoiler: (id: string) => void;
}

export function ComunidadeView({
  feed,
  catalog,
  onToggleLike,
  onOpenDrama,
  onReportSpoiler
}: ComunidadeViewProps) {
  const [tab, setTab] = useState<'seguindo' | 'explorar'>('explorar');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const visibleFeed =
    tab === 'seguindo' ? feed.filter((item) => item.following) : feed;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <h1 className="section-title" style={{ fontSize: '1.65rem' }}>
          Comunidade
        </h1>
        <p className="section-subtitle">
          Veja resenhas, maratonas e selos de quem assiste junto com você.
        </p>
      </header>

      <div className="filter-bar" role="tablist" aria-label="Filtro do feed social">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'explorar'}
          className={`chip-btn ${tab === 'explorar' ? 'is-active' : ''}`}
          onClick={() => setTab('explorar')}
        >
          Explorar comunidade
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'seguindo'}
          className={`chip-btn ${tab === 'seguindo' ? 'is-active' : ''}`}
          onClick={() => setTab('seguindo')}
        >
          Seguindo
        </button>
      </div>

      {visibleFeed.length === 0 ? (
        <div className="empty-state">
          <h3>Nenhuma atividade por aqui ainda</h3>
          <p>Siga outros dorameiros ou mude para Explorar comunidade.</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setTab('explorar')}
          >
            Explorar comunidade
          </button>
        </div>
      ) : (
        <div className="feed-list">
          {visibleFeed.map((item) => {
            const drama = catalog.find((d) => d.id === item.dramaId);
            const hideSpoiler = item.hasSpoiler && !revealed[item.id];
            return (
              <article key={item.id} className="feed-card">
                <div className="feed-card-header">
                  <div className="feed-author">
                    <span
                      className="karu-avatar"
                      style={{ background: item.authorAvatarColor }}
                      aria-hidden="true"
                    >
                      {item.authorName.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <strong style={{ fontSize: '0.94rem' }}>
                        {item.authorName}
                      </strong>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)'
                        }}
                      >
                        {item.authorHandle} · {item.createdAt}
                      </span>
                    </div>
                  </div>
                  <span className={`origin-tag origin-${item.originTag}`}>
                    {item.originTag}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap'
                  }}
                >
                  <button
                    type="button"
                    className="continue-title"
                    onClick={() => drama && onOpenDrama(drama)}
                  >
                    {item.dramaTitle}
                  </button>
                  {item.rating && (
                    <span className="drama-rating-pill">
                      <Star size={12} fill="currentColor" aria-hidden="true" />
                      {item.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                {hideSpoiler ? (
                  <div className="spoiler-shield">
                    <div className="spoiler-shield-info">
                      <ShieldAlert
                        size={18}
                        color="var(--karu-violet)"
                        aria-hidden="true"
                      />
                      <span>
                        <strong>
                          {item.episodeNumber
                            ? `Spoiler do episódio ${item.episodeNumber} oculto.`
                            : 'Spoiler oculto.'}
                        </strong>{' '}
                        Revele apenas se já assistiu.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setRevealed((prev) => ({ ...prev, [item.id]: true }))
                      }
                    >
                      <Eye size={14} aria-hidden="true" />
                      Revelar spoiler
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="feed-body">{item.text}</p>
                    {item.hasSpoiler && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={() =>
                          setRevealed((prev) => ({ ...prev, [item.id]: false }))
                        }
                      >
                        <EyeOff size={14} aria-hidden="true" />
                        Ocultar spoiler
                      </button>
                    )}
                  </div>
                )}

                {item.seals && item.seals.length > 0 && (
                  <div className="seals-row">
                    {item.seals.map((sealId) => (
                      <span key={sealId} className="seal-pill">
                        <span aria-hidden="true">{SEALS_META[sealId].emoji}</span>
                        {SEALS_META[sealId].label}
                      </span>
                    ))}
                  </div>
                )}

                <div className="feed-actions">
                  <button
                    type="button"
                    className={`btn btn-ghost btn-sm ${
                      item.likedByMe ? 'is-active' : ''
                    }`}
                    style={
                      item.likedByMe
                        ? { color: 'var(--karu-raspberry)' }
                        : undefined
                    }
                    aria-pressed={item.likedByMe}
                    onClick={() => onToggleLike(item.id)}
                  >
                    <Heart
                      size={15}
                      fill={item.likedByMe ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    {item.likes} curtidas
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => drama && onOpenDrama(drama)}
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    {item.commentsCount} comentários
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onReportSpoiler(item.id)}
                  >
                    <Flag size={14} aria-hidden="true" />
                    Reportar spoiler
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
