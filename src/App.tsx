import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Gauge,
  Home,
  Moon,
  Search,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import {
  Drama,
  EpisodeReaction,
  FeedActivity,
  ListStatus,
  NavSection,
  NotificationItem,
  OriginTag,
  Review,
  SealId,
  UserDramaState,
} from "./types/karu";
import {
  INITIAL_CATALOG,
  INITIAL_CUSTOM_LISTS,
  INITIAL_FEED,
  INITIAL_NOTIFICATIONS,
  INITIAL_REACTIONS,
  INITIAL_REVIEWS,
  INITIAL_USER_LIST,
  LIST_STATUS_LABELS,
  ORIGIN_TAGS,
  SEALS_META,
} from "./data/catalog";
import { calculateMaratonometro } from "./utils/maratonometro";
import { canSearchLiveTmdb, searchTmdbAsianDramas } from "./services/tmdb";
import { supabase } from "./lib/supabase";
import {
  fetchUserListFromSupabase,
  syncEpisodeToggle,
  syncReactionToSupabase,
  syncReviewToSupabase,
  syncUserListStatus,
} from "./services/karuRepository";
import { Sidebar } from "./components/Sidebar";
import { DramaCard } from "./components/DramaCard";
import { DramaDetailModal } from "./components/DramaDetailModal";
import { MaratonometroView } from "./components/MaratonometroView";
import { ComunidadeView } from "./components/ComunidadeView";
import { AuthModal } from "./components/AuthModal";
import { Toast } from "./components/Toast";

const STORAGE_LIST_KEY = "karu_user_list_v1";
const STORAGE_THEME_KEY = "karu_theme_v1";

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const [activeSection, setActiveSection] = useState<NavSection>("inicio");
  const [catalog, setCatalog] = useState<Drama[]>(INITIAL_CATALOG);
  const [userList, setUserList] = useState<Record<string, UserDramaState>>(
    () => {
      try {
        const saved = localStorage.getItem(STORAGE_LIST_KEY);
        return saved ? JSON.parse(saved) : INITIAL_USER_LIST;
      } catch {
        return INITIAL_USER_LIST;
      }
    },
  );
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [reactions, setReactions] =
    useState<EpisodeReaction[]>(INITIAL_REACTIONS);
  const [feed, setFeed] = useState<FeedActivity[]>(INITIAL_FEED);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [originFilter, setOriginFilter] = useState<OriginTag | "todos">(
    "todos",
  );
  const [sealFilter, setSealFilter] = useState<SealId | "todos">("todos");
  const [listStatusFilter, setListStatusFilter] = useState<
    ListStatus | "todos"
  >("todos");
  const [selectedDramaId, setSelectedDramaId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authUserLabel, setAuthUserLabel] = useState("@clube_karu");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        setAuthUserId(user.id);
        setAuthUserLabel(
          `@${user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "membro"}`,
        );
        fetchUserListFromSupabase(user.id).then((remote) => {
          if (remote) setUserList((prev) => ({ ...prev, ...remote }));
        });
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (user) {
        setAuthUserId(user.id);
        setAuthUserLabel(
          `@${user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "membro"}`,
        );
        fetchUserListFromSupabase(user.id).then((remote) => {
          if (remote) setUserList((prev) => ({ ...prev, ...remote }));
        });
      } else {
        setAuthUserId(null);
        setAuthUserLabel("@clube_karu");
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [activeSection]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(userList));
  }, [userList]);

  useEffect(() => {
    if (!canSearchLiveTmdb() || searchQuery.trim().length < 3) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const results = await searchTmdbAsianDramas(searchQuery);
      if (cancelled || results.length === 0) return;
      setCatalog((prev) => {
        const existingIds = new Set(prev.map((d) => d.tmdbId));
        const additions = results.filter((r) => !existingIds.has(r.tmdbId));
        return additions.length > 0 ? [...prev, ...additions] : prev;
      });
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  function notify(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((current) => (current === msg ? null : current));
    }, 2800);
  }

  const maratonometro = useMemo(
    () => calculateMaratonometro(catalog, userList),
    [catalog, userList],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const selectedDrama = useMemo(
    () => catalog.find((d) => d.id === selectedDramaId) ?? null,
    [catalog, selectedDramaId],
  );

  const watchingDramas = useMemo(
    () => catalog.filter((d) => userList[d.id]?.status === "assistindo"),
    [catalog, userList],
  );

  const trendingDramas = useMemo(
    () =>
      [...catalog]
        .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99))
        .slice(0, 6),
    [catalog],
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((drama) => {
      if (originFilter !== "todos" && drama.originTag !== originFilter) {
        return false;
      }
      if (sealFilter !== "todos" && drama.sealCounts[sealFilter] <= 0) {
        return false;
      }
      if (q.length > 0) {
        const matchesTitle =
          drama.titlePt.toLowerCase().includes(q) ||
          drama.originalTitle.toLowerCase().includes(q) ||
          drama.genres.some((g) => g.toLowerCase().includes(q));
        if (!matchesTitle) return false;
      }
      return true;
    });
  }, [catalog, searchQuery, originFilter, sealFilter]);

  const myListDramas = useMemo(() => {
    return catalog.filter((drama) => {
      const state = userList[drama.id];
      if (!state) return false;
      if (listStatusFilter !== "todos" && state.status !== listStatusFilter) {
        return false;
      }
      return true;
    });
  }, [catalog, userList, listStatusFilter]);

  // RN-003: Transições automáticas de status na Minha Lista
  function handleChangeStatus(dramaId: string, status: ListStatus) {
    setUserList((prev) => {
      const current = prev[dramaId] ?? {
        status,
        watchedEpisodes: [],
        mySeals: [],
        updatedAt: "Agora",
      };
      return {
        ...prev,
        [dramaId]: { ...current, status, updatedAt: "Agora" },
      };
    });
    notify(`Salvo em ${LIST_STATUS_LABELS[status]}`);
    if (authUserId) {
      const targetDrama = catalog.find((d) => d.id === dramaId);
      if (targetDrama) void syncUserListStatus(authUserId, targetDrama, status);
    }
  }

  function handleToggleEpisode(drama: Drama, episodeNumber: number) {
    setUserList((prev) => {
      const current = prev[drama.id] ?? {
        status: "assistindo" as ListStatus,
        watchedEpisodes: [],
        mySeals: [],
        updatedAt: "Agora",
      };
      const exists = current.watchedEpisodes.includes(episodeNumber);
      const nextWatched = exists
        ? current.watchedEpisodes.filter((n) => n !== episodeNumber)
        : [...current.watchedEpisodes, episodeNumber].sort((a, b) => a - b);

      if (authUserId) {
        void syncEpisodeToggle(authUserId, drama, episodeNumber, !exists);
      }

      let nextStatus = current.status;
      if (
        !exists &&
        nextWatched.length >= drama.totalEpisodes &&
        drama.status === "Finalizado"
      ) {
        nextStatus = "concluido";
      } else if (
        !exists &&
        (current.status === "quero_assistir" || current.status === "pausado")
      ) {
        nextStatus = "assistindo";
      }

      return {
        ...prev,
        [drama.id]: {
          ...current,
          status: nextStatus,
          watchedEpisodes: nextWatched,
          updatedAt: "Agora",
        },
      };
    });
    notify(`Episódio ${episodeNumber} atualizado`);
  }

  function handleMarkUpToEpisode(drama: Drama, episodeNumber: number) {
    const allUpTo = Array.from({ length: episodeNumber }, (_, i) => i + 1);
    const completed =
      episodeNumber >= drama.totalEpisodes && drama.status === "Finalizado";

    setUserList((prev) => {
      const current = prev[drama.id] ?? {
        status: "assistindo" as ListStatus,
        watchedEpisodes: [],
        mySeals: [],
        updatedAt: "Agora",
      };
      return {
        ...prev,
        [drama.id]: {
          ...current,
          status: completed ? "concluido" : "assistindo",
          watchedEpisodes: allUpTo,
          updatedAt: "Agora",
        },
      };
    });
    notify(
      completed
        ? `${drama.titlePt} concluído`
        : `Episódios marcados até o ${episodeNumber}`,
    );
  }

  function handleToggleSeal(dramaId: string, seal: SealId) {
    setUserList((prev) => {
      const current = prev[dramaId] ?? {
        status: "quero_assistir" as ListStatus,
        watchedEpisodes: [],
        mySeals: [],
        updatedAt: "Agora",
      };
      const hasSeal = current.mySeals.includes(seal);
      const nextSeals = hasSeal
        ? current.mySeals.filter((s) => s !== seal)
        : [...current.mySeals, seal];

      return {
        ...prev,
        [dramaId]: { ...current, mySeals: nextSeals, updatedAt: "Agora" },
      };
    });
    notify(`Selo ${SEALS_META[seal].label} atualizado`);
  }

  function handleAddReview(
    drama: Drama,
    rating: number,
    body: string,
    hasSpoiler: boolean,
    seals: SealId[],
  ) {
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      dramaId: drama.id,
      authorName: "Você",
      authorHandle: "@clube_karu",
      authorAvatarColor: "#FF2E74",
      rating,
      body: body || "Avaliação registrada sem resenha.",
      seals,
      hasSpoiler,
      createdAt: "Agora",
      likes: 0,
    };
    setReviews((prev) => [newReview, ...prev]);
    if (authUserId) {
      void syncReviewToSupabase(authUserId, drama, rating, newReview.body, hasSpoiler, seals);
    }
    setFeed((prev) => [
      {
        id: `feed-${Date.now()}`,
        authorName: "Você",
        authorHandle: "@clube_karu",
        authorAvatarColor: "#FF2E74",
        following: true,
        type: "resenha",
        dramaId: drama.id,
        dramaTitle: drama.titlePt,
        originTag: drama.originTag,
        text: newReview.body,
        rating,
        seals,
        hasSpoiler,
        createdAt: "Agora",
        likes: 0,
        likedByMe: false,
        commentsCount: 0,
      },
      ...prev,
    ]);
    notify("Resenha publicada");
  }

  function handleAddReaction(
    drama: Drama,
    episodeNumber: number,
    emoji: string,
    body: string,
    hasSpoiler: boolean,
  ) {
    const newReaction: EpisodeReaction = {
      id: `react-${Date.now()}`,
      dramaId: drama.id,
      episodeNumber,
      authorName: "Você",
      authorHandle: "@clube_karu",
      authorAvatarColor: "#6C47FF",
      emoji,
      body,
      hasSpoiler,
      createdAt: "Agora",
      likes: 0,
    };
    setReactions((prev) => [newReaction, ...prev]);
    if (authUserId) {
      void syncReactionToSupabase(authUserId, drama, episodeNumber, emoji, body, hasSpoiler);
    }
    notify("Reação publicada");
  }

  function handleToggleFeedLike(id: string) {
    setFeed((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              likedByMe: !item.likedByMe,
              likes: item.likedByMe ? item.likes - 1 : item.likes + 1,
            }
          : item,
      ),
    );
  }

  function handleReportSpoiler(id: string) {
    setFeed((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, hasSpoiler: true } : item,
      ),
    );
    notify("Spoiler sinalizado e ocultado");
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    notify("Notificações marcadas como lidas");
  }

  const highlightDrama =
    watchingDramas[0]?.titlePt ??
    catalog.find((d) => userList[d.id]?.status === "concluido")?.titlePt ??
    catalog[0].titlePt;

  const mobileLogo =
    theme === "dark"
      ? "/brand/karu-logo-horizontal.png"
      : "/brand/karu-logo-horizontal-light.png";

  return (
    <div className="karu-shell">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        unreadCount={unreadCount}
        maratonometroPct={maratonometro.percentage}
        levelTitle={maratonometro.levelTitle}
        theme={theme}
        userLabel={authUserLabel}
        isAuthenticated={Boolean(authUserId)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={async () => {
          if (supabase) await supabase.auth.signOut();
          notify("Você saiu da conta");
        }}
      />

      <div className="karu-main-wrap">
        {/* Topbar */}
        <header className="karu-topbar">
          <button
            type="button"
            className="karu-mobile-brand"
            onClick={() => setActiveSection("inicio")}
            aria-label="Voltar para o início"
          >
            <img src={mobileLogo} alt="Karu" />
          </button>

          <div className="karu-search-box">
            <label htmlFor="global-search" className="sr-only">
              Buscar doramas, séries ou pessoas
            </label>
            <Search size={18} className="karu-search-icon" aria-hidden="true" />
            <input
              id="global-search"
              type="search"
              className="karu-search-input"
              placeholder="Buscar doramas ou gêneros"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (
                  e.target.value.trim().length > 0 &&
                  activeSection !== "explorar"
                ) {
                  setActiveSection("explorar");
                }
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="karu-search-clear"
                aria-label="Limpar busca"
                onClick={() => setSearchQuery("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="karu-topbar-actions">
            <button
              type="button"
              className="karu-icon-btn"
              onClick={() =>
                setTheme((t) => (t === "light" ? "dark" : "light"))
              }
              aria-label={
                theme === "light" ? "Ativar modo escuro" : "Ativar modo claro"
              }
            >
              {theme === "light" ? (
                <Moon size={18} aria-hidden="true" />
              ) : (
                <Sun size={18} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="karu-icon-btn"
              onClick={() => setActiveSection("notificacoes")}
              aria-label="Abrir notificações"
            >
              <Bell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="karu-dot-indicator" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile pills (espelho do mockup mobile) */}
        <nav className="karu-mobile-pills" aria-label="Atalhos principais">
          {(
            [
              ["inicio", "Início"],
              ["minha_lista", "Minha Lista"],
              ["comunidade", "Comunidade"],
              ["explorar", "Explorar"],
            ] as [NavSection, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip-btn ${activeSection === id ? "is-active" : ""}`}
              onClick={() => setActiveSection(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="karu-content">
          {/* TELA 1: INÍCIO */}
          {activeSection === "inicio" && (
            <>
              <section className="karu-hero" aria-label="Boas-vindas ao Karu">
                <div>
                  <span className="karu-hero-eyebrow">
                    <Sparkles size={14} aria-hidden="true" />
                    Clube de doramas e séries asiáticas
                  </span>
                  <h1>Doramas em dia, papo sem spoiler</h1>
                  <p>
                    Organize sua lista e descubra o que a comunidade está
                    assistindo.
                  </p>
                  <div className="karu-hero-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveSection("explorar")}
                    >
                      Explorar doramas
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveSection("maratonometro")}
                    >
                      Abrir Maratonômetro
                    </button>
                  </div>
                </div>

                <div className="karu-hero-widget">
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: "50%",
                      border: "6px solid var(--karu-gold)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: "1.1rem",
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  >
                    {maratonometro.percentage}%
                  </div>
                  <div className="karu-hero-widget-meta">
                    <span className="karu-hero-widget-label">
                      Seu Maratonômetro
                    </span>
                    <span className="karu-hero-widget-value">
                      {maratonometro.watchedEpisodes} /{" "}
                      {maratonometro.totalActiveEpisodes} ep
                    </span>
                    <span className="karu-hero-widget-sub">
                      {maratonometro.levelTitle}
                    </span>
                  </div>
                </div>
              </section>

              {/* Continuar assistindo */}
              {watchingDramas.length > 0 && (
                <section aria-labelledby="continue-heading">
                  <div className="section-header">
                    <div>
                      <h2 id="continue-heading" className="section-title">
                        Continuar assistindo
                      </h2>
                      <p className="section-subtitle">
                        Retome de onde parou e marque seus episódios.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="section-link"
                      onClick={() => setActiveSection("minha_lista")}
                    >
                      Ver Minha Lista
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="continue-grid">
                    {watchingDramas.map((drama) => {
                      const state = userList[drama.id];
                      const watched = state?.watchedEpisodes.length ?? 0;
                      const pct = Math.round(
                        (watched / drama.totalEpisodes) * 100,
                      );
                      return (
                        <button
                          key={drama.id}
                          type="button"
                          className="continue-card"
                          onClick={() => setSelectedDramaId(drama.id)}
                          aria-label={`Abrir episódios de ${drama.titlePt}, ${watched} de ${drama.totalEpisodes} episódios assistidos`}
                        >
                          <div className="continue-top">
                            <span
                              className={`origin-tag origin-${drama.originTag}`}
                            >
                              {drama.originTag}
                            </span>
                            <ChevronRight
                              size={18}
                              className="continue-chevron"
                              aria-hidden="true"
                            />
                          </div>

                          <h3 className="continue-title">{drama.titlePt}</h3>

                          <div className="continue-progress">
                            <div className="continue-meta">
                              <span>
                                {watched} de {drama.totalEpisodes} episódios
                              </span>
                              <span className="continue-pct">{pct}%</span>
                            </div>
                            <div className="progress-track" aria-hidden="true">
                              <div
                                className="progress-fill"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Em alta na comunidade */}
              <section aria-labelledby="trending-heading">
                <div className="section-header">
                  <div>
                    <h2 id="trending-heading" className="section-title">
                      Em alta na comunidade
                    </h2>
                    <p className="section-subtitle">
                      Títulos mais comentados e marcados pelo clube nesta
                      semana.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="section-link"
                    onClick={() => setActiveSection("explorar")}
                  >
                    Ver todos
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>

                <div className="drama-grid">
                  {trendingDramas.map((drama) => (
                    <DramaCard
                      key={drama.id}
                      drama={drama}
                      userState={userList[drama.id]}
                      onOpen={(d) => setSelectedDramaId(d.id)}
                    />
                  ))}
                </div>
              </section>
            </>
          )}

          {/* TELA 2: MINHA LISTA */}
          {activeSection === "minha_lista" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <header>
                <h1 className="section-title" style={{ fontSize: "1.65rem" }}>
                  Minha Lista
                </h1>
                <p className="section-subtitle">
                  Organize seus doramas por momento e acompanhe cada temporada.
                </p>
              </header>

              <div
                className="filter-bar"
                role="tablist"
                aria-label="Filtrar Minha Lista por status"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={listStatusFilter === "todos"}
                  className={`chip-btn ${listStatusFilter === "todos" ? "is-active" : ""}`}
                  onClick={() => setListStatusFilter("todos")}
                >
                  Todos
                </button>
                {(Object.keys(LIST_STATUS_LABELS) as ListStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    role="tab"
                    aria-selected={listStatusFilter === st}
                    className={`chip-btn ${listStatusFilter === st ? "is-active" : ""}`}
                    onClick={() => setListStatusFilter(st)}
                  >
                    {LIST_STATUS_LABELS[st]}
                  </button>
                ))}
              </div>

              {myListDramas.length === 0 ? (
                <div className="empty-state">
                  <h3>Nenhum dorama nesta aba</h3>
                  <p>
                    Explore o catálogo para salvar títulos e acompanhar seus
                    episódios.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setActiveSection("explorar")}
                  >
                    Explorar doramas
                  </button>
                </div>
              ) : (
                <div className="drama-grid">
                  {myListDramas.map((drama) => (
                    <DramaCard
                      key={drama.id}
                      drama={drama}
                      userState={userList[drama.id]}
                      onOpen={(d) => setSelectedDramaId(d.id)}
                    />
                  ))}
                </div>
              )}

              {/* Listas temáticas personalizadas */}
              <section aria-labelledby="custom-lists-heading">
                <h2
                  id="custom-lists-heading"
                  className="section-title"
                  style={{ marginBottom: 14 }}
                >
                  Coleções temáticas
                </h2>
                <div className="continue-grid">
                  {INITIAL_CUSTOM_LISTS.map((list) => (
                    <article key={list.id} className="surface-card">
                      <span
                        className="origin-tag origin-C-Drama"
                        style={{ marginBottom: 8 }}
                      >
                        Lista pública
                      </span>
                      <h3 style={{ margin: "6px 0 4px", fontSize: "1.02rem" }}>
                        {list.title}
                      </h3>
                      <p
                        style={{
                          margin: "0 0 12px",
                          fontSize: "0.88rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {list.description}
                      </p>
                      <span
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {list.dramaIds.length} títulos selecionados
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TELA 3: COMUNIDADE */}
          {activeSection === "comunidade" && (
            <ComunidadeView
              feed={feed}
              catalog={catalog}
              onToggleLike={handleToggleFeedLike}
              onOpenDrama={(d) => setSelectedDramaId(d.id)}
              onReportSpoiler={handleReportSpoiler}
            />
          )}

          {/* TELA 4: MARATONÔMETRO */}
          {activeSection === "maratonometro" && (
            <MaratonometroView
              stats={maratonometro}
              highlightTitle={highlightDrama}
              reviewsCount={reviews.length}
              onNotify={notify}
            />
          )}

          {/* TELA 5: EXPLORAR */}
          {activeSection === "explorar" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <header>
                <h1 className="section-title" style={{ fontSize: "1.65rem" }}>
                  Explorar catálogo
                </h1>
                <p className="section-subtitle">
                  Filtre por origem asiática ou pelo selo curativo que combina
                  com o seu momento.
                </p>
              </header>

              <div
                className="filter-bar"
                aria-label="Filtrar por tag de origem"
              >
                <button
                  type="button"
                  className={`chip-btn ${originFilter === "todos" ? "is-active" : ""}`}
                  onClick={() => setOriginFilter("todos")}
                >
                  Todas as origens
                </button>
                {ORIGIN_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`chip-btn ${originFilter === tag ? "is-active" : ""}`}
                    onClick={() => setOriginFilter(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="seals-row" aria-label="Filtrar por selo curativo">
                <button
                  type="button"
                  className={`seal-pill ${sealFilter === "todos" ? "is-selected" : ""}`}
                  onClick={() => setSealFilter("todos")}
                >
                  Todos os selos
                </button>
                {(Object.keys(SEALS_META) as SealId[]).map((sealId) => (
                  <button
                    key={sealId}
                    type="button"
                    className={`seal-pill ${sealFilter === sealId ? "is-selected" : ""}`}
                    onClick={() =>
                      setSealFilter((prev) =>
                        prev === sealId ? "todos" : sealId,
                      )
                    }
                  >
                    <span aria-hidden="true">{SEALS_META[sealId].emoji}</span>
                    {SEALS_META[sealId].label}
                  </button>
                ))}
              </div>

              {filteredCatalog.length === 0 ? (
                <div className="empty-state">
                  <h3>Nenhum dorama encontrado para este filtro</h3>
                  <p>
                    Tente outro título na busca ou limpe os filtros
                    selecionados.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setSearchQuery("");
                      setOriginFilter("todos");
                      setSealFilter("todos");
                    }}
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="drama-grid">
                  {filteredCatalog.map((drama) => (
                    <DramaCard
                      key={drama.id}
                      drama={drama}
                      userState={userList[drama.id]}
                      onOpen={(d) => setSelectedDramaId(d.id)}
                    />
                  ))}
                </div>
              )}

              <p
                style={{
                  fontSize: "0.78rem",
                  color: "var(--text-muted)",
                  marginTop: 8,
                }}
              >
                Metadados compatíveis com TMDB enriquecidos com curadoria Karu.
              </p>
            </div>
          )}

          {/* TELA 6: NOTIFICAÇÕES */}
          {activeSection === "notificacoes" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div className="section-header">
                <div>
                  <h1 className="section-title" style={{ fontSize: "1.65rem" }}>
                    Notificações
                  </h1>
                  <p className="section-subtitle">
                    Novos episódios, curtidas e conquistas do clube sem vazar
                    spoilers.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleMarkAllRead}
                  >
                    <Check size={15} aria-hidden="true" />
                    Marcar todas como lidas
                  </button>
                )}
              </div>

              <div className="feed-list">
                {notifications.map((n) => (
                  <article
                    key={n.id}
                    className="feed-card"
                    style={{
                      borderColor: n.read
                        ? "var(--border-subtle)"
                        : "var(--karu-raspberry)",
                    }}
                  >
                    <div className="feed-card-header">
                      <strong>{n.title}</strong>
                      <span
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {n.timeAgo}
                      </span>
                    </div>
                    <p
                      className="feed-body"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {n.body}
                    </p>
                    {n.dramaId && (
                      <div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((item) =>
                                item.id === n.id
                                  ? { ...item, read: true }
                                  : item,
                              ),
                            );
                            setSelectedDramaId(n.dramaId!);
                          }}
                        >
                          Abrir dorama
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Navegação Inferior Mobile */}
        <nav className="karu-mobile-bottom" aria-label="Navegação mobile">
          {(
            [
              ["inicio", "Início", Home],
              ["minha_lista", "Lista", Bookmark],
              ["maratonometro", "Maratona", Gauge],
              ["comunidade", "Clube", Users],
              ["explorar", "Explorar", Compass],
            ] as [NavSection, string, typeof Home][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              className={`karu-mobile-bottom-btn ${
                activeSection === id ? "is-active" : ""
              }`}
              onClick={() => setActiveSection(id)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Modal de Detalhes do Dorama */}
      {selectedDrama && (
        <DramaDetailModal
          drama={selectedDrama}
          userState={userList[selectedDrama.id]}
          reviews={reviews.filter((r) => r.dramaId === selectedDrama.id)}
          reactions={reactions.filter((r) => r.dramaId === selectedDrama.id)}
          onClose={() => setSelectedDramaId(null)}
          onChangeStatus={handleChangeStatus}
          onToggleEpisode={handleToggleEpisode}
          onMarkUpToEpisode={handleMarkUpToEpisode}
          onToggleSeal={handleToggleSeal}
          onAddReview={handleAddReview}
          onAddReaction={handleAddReaction}
        />
      )}

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onSuccess={(msg) => notify(msg)}
        />
      )}

      <Toast message={toastMsg} />
    </div>
  );
}

export default App;
