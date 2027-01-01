import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Heart,
  ShieldAlert,
  Star,
  X
} from 'lucide-react';
import {
  Drama,
  EpisodeReaction,
  ListStatus,
  Review,
  SealId,
  UserDramaState
} from '../types/karu';
import { LIST_STATUS_LABELS, SEALS_META } from '../data/catalog';

interface DramaDetailModalProps {
  drama: Drama;
  userState?: UserDramaState;
  reviews: Review[];
  reactions: EpisodeReaction[];
  onClose: () => void;
  onChangeStatus: (dramaId: string, status: ListStatus) => void;
  onToggleEpisode: (drama: Drama, episodeNumber: number) => void;
  onMarkUpToEpisode: (drama: Drama, episodeNumber: number) => void;
  onToggleSeal: (dramaId: string, seal: SealId) => void;
  onAddReview: (
    drama: Drama,
    rating: number,
    body: string,
    hasSpoiler: boolean,
    seals: SealId[]
  ) => void;
  onAddReaction: (
    drama: Drama,
    episodeNumber: number,
    emoji: string,
    body: string,
    hasSpoiler: boolean
  ) => void;
}

type ModalTab = 'episodios' | 'avaliacoes' | 'reacoes';

const REACTION_EMOJIS = ['🥹', '😭', '🤯', '🥰', '😂', '🔥'];

export function DramaDetailModal({
  drama,
  userState,
  reviews,
  reactions,
  onClose,
  onChangeStatus,
  onToggleEpisode,
  onMarkUpToEpisode,
  onToggleSeal,
  onAddReview,
  onAddReaction
}: DramaDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('episodios');
  const [selectedEp, setSelectedEp] = useState<number>(1);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Formulário de resenha
  const [ratingInput, setRatingInput] = useState<number>(userState?.myRating ?? 0);
  const [reviewBody, setReviewBody] = useState('');
  const [reviewSpoiler, setReviewSpoiler] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Formulário de reação por episódio
  const [reactionEmoji, setReactionEmoji] = useState('🥹');
  const [reactionBody, setReactionBody] = useState('');
  const [reactionSpoiler, setReactionSpoiler] = useState(false);
  const [reactionError, setReactionError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const watchedEpisodes = userState?.watchedEpisodes ?? [];
  const watchedSet = new Set(watchedEpisodes);
  const mySeals = userState?.mySeals ?? [];
  const progressPct =
    drama.totalEpisodes > 0
      ? Math.round((watchedEpisodes.length / drama.totalEpisodes) * 100)
      : 0;

  const epReactions = reactions.filter((r) => r.episodeNumber === selectedEp);
  const hasWatchedSelectedEp = watchedSet.has(selectedEp);

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (ratingInput <= 0) {
      setReviewError('Escolha uma nota antes de publicar a resenha.');
      return;
    }
    if (reviewBody.trim().length > 0 && reviewBody.trim().length < 10) {
      setReviewError('Escreva pelo menos 10 caracteres ou publique apenas a nota.');
      return;
    }
    setReviewError(null);
    onAddReview(drama, ratingInput, reviewBody.trim(), reviewSpoiler, mySeals);
    setReviewBody('');
    setReviewSpoiler(false);
  }

  function handleReactionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (reactionBody.trim().length < 3) {
      setReactionError('Escreva uma reação curta antes de publicar.');
      return;
    }
    setReactionError(null);
    onAddReaction(
      drama,
      selectedEp,
      reactionEmoji,
      reactionBody.trim(),
      reactionSpoiler
    );
    setReactionBody('');
    setReactionSpoiler(false);
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drama-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div
          className="modal-hero"
          style={{
            background: `linear-gradient(135deg, ${drama.posterGradient[0]}, ${drama.posterGradient[1]}, ${drama.posterGradient[2]})`
          }}
        >
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar detalhes do dorama"
          >
            <X size={20} aria-hidden="true" />
          </button>

          <div className="filter-bar">
            <span className={`origin-tag origin-${drama.originTag}`}>
              {drama.originTag}
            </span>
            <span className="drama-rating-pill">
              <Star size={13} fill="currentColor" aria-hidden="true" />
              {drama.rating.toFixed(1)} · {drama.ratingsCount} avaliações
            </span>
            <span className="drama-rating-pill" style={{ color: '#FAF9FD' }}>
              {drama.year} · {drama.totalEpisodes} episódios
            </span>
          </div>

          <div>
            <span style={{ opacity: 0.85, fontSize: '0.86rem' }}>
              {drama.originalTitle}
            </span>
            <h2
              id="drama-modal-title"
              style={{
                margin: '2px 0 6px',
                fontSize: '1.75rem',
                fontWeight: 800,
                letterSpacing: '-0.03em'
              }}
            >
              {drama.titlePt}
            </h2>
            <p
              style={{
                margin: 0,
                maxWidth: '62ch',
                fontSize: '0.94rem',
                color: 'rgba(250, 249, 253, 0.9)'
              }}
            >
              {drama.synopsis}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
              marginTop: 6
            }}
          >
            <label htmlFor="modal-status-select" className="sr-only">
              Status na Minha Lista
            </label>
            <select
              id="modal-status-select"
              className="field-select"
              style={{
                width: 'auto',
                background: 'rgba(17, 15, 26, 0.7)',
                color: '#FAF9FD',
                borderColor: 'rgba(250, 249, 253, 0.35)',
                fontWeight: 700
              }}
              value={userState?.status ?? ''}
              onChange={(e) => {
                if (e.target.value) {
                  onChangeStatus(drama.id, e.target.value as ListStatus);
                }
              }}
            >
              <option value="" disabled>
                Salvar na Minha Lista
              </option>
              {(Object.keys(LIST_STATUS_LABELS) as ListStatus[]).map((st) => (
                <option key={st} value={st}>
                  {LIST_STATUS_LABELS[st]}
                </option>
              ))}
            </select>

            <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>
              {watchedEpisodes.length} de {drama.totalEpisodes} episódios assistidos ·{' '}
              {progressPct}%
            </span>
          </div>
        </div>

        <div className="modal-body">
          {/* Selos Curativos */}
          <section aria-labelledby="seals-heading">
            <h3
              id="seals-heading"
              style={{ margin: '0 0 10px', fontSize: '1rem', fontWeight: 800 }}
            >
              Selos da comunidade
            </h3>
            <div className="seals-row">
              {(Object.keys(SEALS_META) as SealId[]).map((sealId) => {
                const meta = SEALS_META[sealId];
                const selected = mySeals.includes(sealId);
                const total = drama.sealCounts[sealId] + (selected ? 1 : 0);
                return (
                  <button
                    key={sealId}
                    type="button"
                    className={`seal-pill ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    title={meta.description}
                    onClick={() => onToggleSeal(drama.id, sealId)}
                  >
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.label}</span>
                    <span style={{ opacity: 0.72 }}>{total}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Navegação interna do Modal */}
          <div className="filter-bar" role="tablist" aria-label="Seções do dorama">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'episodios'}
              className={`chip-btn ${activeTab === 'episodios' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('episodios')}
            >
              Episódios
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reacoes'}
              className={`chip-btn ${activeTab === 'reacoes' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('reacoes')}
            >
              Reações por episódio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'avaliacoes'}
              className={`chip-btn ${activeTab === 'avaliacoes' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('avaliacoes')}
            >
              Avaliações e resenhas
            </button>
          </div>

          {/* ABA 1: Episódios */}
          {activeTab === 'episodios' && (
            <section aria-label="Lista de episódios">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 14,
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Marque cada episódio para atualizar seu Maratonômetro automaticamente.
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onMarkUpToEpisode(drama, drama.totalEpisodes)}
                >
                  Concluir dorama
                </button>
              </div>

              <div className="episode-grid">
                {drama.episodes.map((ep) => {
                  const watched = watchedSet.has(ep.number);
                  return (
                    <div
                      key={ep.number}
                      className={`episode-row ${watched ? 'is-watched' : ''}`}
                    >
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.86rem', display: 'block' }}>
                          Ep {ep.number}
                        </strong>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {ep.title}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            watched ? 'btn-primary' : 'btn-secondary'
                          }`}
                          aria-pressed={watched}
                          aria-label={
                            watched
                              ? `Desmarcar episódio ${ep.number}`
                              : `Marcar episódio ${ep.number} como assistido`
                          }
                          onClick={() => onToggleEpisode(drama, ep.number)}
                        >
                          <Check size={14} aria-hidden="true" />
                          {watched ? 'Assistido' : 'Marcar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ABA 2: Reações por Episódio com Escudo Anti-Spoiler (RN-005) */}
          {activeTab === 'reacoes' && (
            <section aria-label="Reações por episódio com proteção de spoiler">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 16,
                  flexWrap: 'wrap'
                }}
              >
                <div className="field-group" style={{ minWidth: 220 }}>
                  <label htmlFor="reaction-ep-select" className="field-label">
                    Episódio selecionado
                  </label>
                  <select
                    id="reaction-ep-select"
                    className="field-select"
                    value={selectedEp}
                    onChange={(e) => setSelectedEp(Number(e.target.value))}
                  >
                    {drama.episodes.map((ep) => {
                      const defaultTitle = `Episódio ${ep.number}`;
                      const label =
                        ep.title === defaultTitle
                          ? defaultTitle
                          : `${defaultTitle} — ${ep.title}`;
                      return (
                        <option key={ep.number} value={ep.number}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {!hasWatchedSelectedEp && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onMarkUpToEpisode(drama, selectedEp)}
                  >
                    Marcar até o episódio {selectedEp}
                  </button>
                )}
              </div>

              <form
                onSubmit={handleReactionSubmit}
                className="surface-card"
                style={{ marginBottom: 18, padding: 16 }}
              >
                <div className="field-group">
                  <label htmlFor="reaction-text" className="field-label">
                    Sua reação do episódio {selectedEp}
                  </label>
                  <div className="filter-bar" style={{ marginBottom: 6 }}>
                    {REACTION_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        className={`chip-btn ${reactionEmoji === em ? 'is-active' : ''}`}
                        aria-pressed={reactionEmoji === em}
                        aria-label={`Escolher reação ${em}`}
                        onClick={() => setReactionEmoji(em)}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="reaction-text"
                    className="field-textarea"
                    rows={2}
                    placeholder="O que você sentiu nesse episódio?"
                    value={reactionBody}
                    onChange={(e) => setReactionBody(e.target.value)}
                  />
                  {reactionError && (
                    <span className="field-error" role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      {reactionError}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginTop: 12,
                    flexWrap: 'wrap'
                  }}
                >
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={reactionSpoiler}
                      onChange={(e) => setReactionSpoiler(e.target.checked)}
                    />
                    Contém spoiler deste episódio
                  </label>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Publicar reação
                  </button>
                </div>
              </form>

              {epReactions.length === 0 ? (
                <div className="empty-state">
                  <h3>Nenhuma reação no episódio {selectedEp} ainda</h3>
                  <p>
                    Publique sua reação acima para abrir a conversa com o clube.
                  </p>
                </div>
              ) : (
                <div className="feed-list">
                  {epReactions.map((item) => {
                    const lockedByProgress = !hasWatchedSelectedEp;
                    const shouldHide =
                      (lockedByProgress || item.hasSpoiler) && !revealedIds[item.id];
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
                              <strong style={{ fontSize: '0.9rem' }}>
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
                          <span style={{ fontSize: '1.35rem' }} aria-hidden="true">
                            {item.emoji}
                          </span>
                        </div>

                        {shouldHide ? (
                          <div className="spoiler-shield">
                            <div className="spoiler-shield-info">
                              <ShieldAlert
                                size={18}
                                color="var(--karu-violet)"
                                aria-hidden="true"
                              />
                              <div>
                                <strong>
                                  {lockedByProgress
                                    ? `Spoiler do episódio ${selectedEp} oculto`
                                    : 'Reação marcada com spoiler'}
                                </strong>
                                <p className="spoiler-blurred-preview" aria-hidden="true">
                                  {item.body}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                setRevealedIds((prev) => ({ ...prev, [item.id]: true }))
                              }
                            >
                              <Eye size={14} aria-hidden="true" />
                              Revelar spoiler
                            </button>
                          </div>
                        ) : (
                          <div>
                            <p className="feed-body">{item.body}</p>
                            {(lockedByProgress || item.hasSpoiler) && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                style={{ marginTop: 6 }}
                                onClick={() =>
                                  setRevealedIds((prev) => ({
                                    ...prev,
                                    [item.id]: false
                                  }))
                                }
                              >
                                <EyeOff size={14} aria-hidden="true" />
                                Ocultar spoiler
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ABA 3: Avaliações e Resenhas */}
          {activeTab === 'avaliacoes' && (
            <section aria-label="Avaliações e resenhas">
              <form
                onSubmit={handleReviewSubmit}
                className="surface-card"
                style={{ marginBottom: 18, padding: 16 }}
              >
                <div className="field-group">
                  <span className="field-label">Sua nota</span>
                  <div className="filter-bar" role="radiogroup" aria-label="Escolha uma nota de 1 a 5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={ratingInput === value}
                        className={`chip-btn ${ratingInput >= value ? 'is-active' : ''}`}
                        onClick={() => setRatingInput(value)}
                      >
                        ★ {value}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group" style={{ marginTop: 12 }}>
                  <label htmlFor="review-textarea" className="field-label">
                    Sua resenha
                  </label>
                  <textarea
                    id="review-textarea"
                    className="field-textarea"
                    rows={3}
                    placeholder="Conte o que achou da história, do elenco ou da trilha sonora"
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                  />
                  {reviewError && (
                    <span className="field-error" role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      {reviewError}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginTop: 12,
                    flexWrap: 'wrap'
                  }}
                >
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={reviewSpoiler}
                      onChange={(e) => setReviewSpoiler(e.target.checked)}
                    />
                    Minha resenha contém spoiler
                  </label>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Publicar resenha
                  </button>
                </div>
              </form>

              {reviews.length === 0 ? (
                <div className="empty-state">
                  <h3>Nenhuma resenha publicada ainda</h3>
                  <p>
                    Avalie {drama.titlePt} acima e ajude o clube a decidir o próximo dorama.
                  </p>
                </div>
              ) : (
                <div className="feed-list">
                  {reviews.map((rev) => {
                    const hidden = rev.hasSpoiler && !revealedIds[rev.id];
                    return (
                      <article key={rev.id} className="feed-card">
                        <div className="feed-card-header">
                          <div className="feed-author">
                            <span
                              className="karu-avatar"
                              style={{ background: rev.authorAvatarColor }}
                              aria-hidden="true"
                            >
                              {rev.authorName.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <strong style={{ fontSize: '0.92rem' }}>
                                {rev.authorName}
                              </strong>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: '0.78rem',
                                  color: 'var(--text-muted)'
                                }}
                              >
                                {rev.authorHandle} · {rev.createdAt}
                              </span>
                            </div>
                          </div>
                          <span className="drama-rating-pill">
                            <Star size={12} fill="currentColor" aria-hidden="true" />
                            {rev.rating.toFixed(1)}
                          </span>
                        </div>

                        {hidden ? (
                          <div className="spoiler-shield">
                            <div className="spoiler-shield-info">
                              <ShieldAlert
                                size={18}
                                color="var(--karu-violet)"
                                aria-hidden="true"
                              />
                              <span>
                                <strong>Spoiler oculto.</strong> Esta resenha comenta
                                momentos importantes da história.
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                setRevealedIds((prev) => ({ ...prev, [rev.id]: true }))
                              }
                            >
                              <Eye size={14} aria-hidden="true" />
                              Revelar spoiler
                            </button>
                          </div>
                        ) : (
                          <p className="feed-body">{rev.body}</p>
                        )}

                        {rev.seals.length > 0 && (
                          <div className="seals-row">
                            {rev.seals.map((s) => (
                              <span key={s} className="seal-pill">
                                <span aria-hidden="true">{SEALS_META[s].emoji}</span>
                                {SEALS_META[s].label}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="feed-actions">
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              fontSize: '0.84rem',
                              color: 'var(--text-muted)'
                            }}
                          >
                            <Heart size={14} aria-hidden="true" />
                            {rev.likes} curtidas
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
