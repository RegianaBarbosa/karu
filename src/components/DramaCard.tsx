import { Star } from 'lucide-react';
import { Drama, UserDramaState } from '../types/karu';
import { LIST_STATUS_LABELS } from '../data/catalog';

interface DramaCardProps {
  drama: Drama;
  userState?: UserDramaState;
  onOpen: (drama: Drama) => void;
}

export function DramaCard({ drama, userState, onOpen }: DramaCardProps) {
  const watched = userState?.watchedEpisodes.length ?? 0;
  const pct =
    drama.totalEpisodes > 0
      ? Math.round((watched / drama.totalEpisodes) * 100)
      : 0;

  return (
    <button
      type="button"
      className="drama-card"
      onClick={() => onOpen(drama)}
      aria-label={`Abrir detalhes de ${drama.titlePt}`}
    >
      <div
        className="drama-poster"
        style={{
          background: `linear-gradient(150deg, ${drama.posterGradient[0]}, ${drama.posterGradient[1]}, ${drama.posterGradient[2]})`
        }}
      >
        {drama.posterUrl && (
          <img src={drama.posterUrl} alt="" loading="lazy" />
        )}
        <div className="drama-poster-overlay" aria-hidden="true" />
        <div className="drama-poster-top">
          <span className={`origin-tag origin-${drama.originTag}`}>
            {drama.originTag}
          </span>
          <span className="drama-rating-pill" aria-label={`Nota ${drama.rating}`}>
            <Star size={12} fill="currentColor" aria-hidden="true" />
            {drama.rating.toFixed(1)}
          </span>
        </div>
        <div className="drama-poster-bottom">
          <span className="drama-poster-original">{drama.originalTitle}</span>
          <h3 className="drama-poster-title">{drama.titlePt}</h3>
        </div>
      </div>

      <div className="drama-card-body">
        <div className="drama-card-meta">
          <span>
            {drama.year} · {drama.totalEpisodes} ep
          </span>
          <span>
            {userState ? LIST_STATUS_LABELS[userState.status] : drama.status}
          </span>
        </div>
        {watched > 0 && (
          <div>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>
    </button>
  );
}
