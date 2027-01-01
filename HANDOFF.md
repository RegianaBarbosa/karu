# HANDOFF — Karu

> Última atualização: 2027-01-01

## Estado Atual
O projeto **Karu** (*Seu clube dorameiro*) possui a Especificação de Requisitos de Software (`docs/ERS.md` v1.1.0) enriquecida com diretrizes de **UX Writing**, **Copywriting** e **UX/UI**, além da primeira versão funcional da **aplicação web responsiva** em React + TypeScript + Vite com build de produção validado e `.gitignore` configurado para o repositório.

## Alterações Recentes

### 2027-01-01 — Criação do `.gitignore`
- **O que mudou**: Criado o arquivo `.gitignore` na raiz do projeto para ignorar `node_modules/`, artefatos de build (`dist/`, `dist-ssr/`, `*.tsbuildinfo`, caches), arquivos de variáveis de ambiente (`.env`, `.env.*`, preservando `.env.example`), logs, cobertura de testes, `.vercel`, configurações locais de editores e arquivos de sistema operacional.
- **Arquivos principais**: `.gitignore`, `HANDOFF.md`.
- **Validação**: Verificado via `git status --short` que `node_modules/` e `dist/` deixaram de aparecer como untracked e `.env.example` permanece rastreável.

### 2026-12-27 — Aplicação de UX Writing, Copywriting e UX/UI no ERS e na aplicação web
- **O que mudou**:
  - **ERS (`docs/ERS.md` v1.1.0):** Adicionadas seções completas de Direção Estética UX/UI (tokens da marca, assinatura visual, wireframes Desktop/Mobile, movimento intencional), Matriz de Voz e Tom, diretrizes de Copywriting sem AI tells e Catálogo de Microcopy acessível.
  - **Aplicação Web (`src/`):** Construída interface web responsiva (Desktop sidebar + Mobile pills/bottom nav) fiel ao `Guia de Identidade Visual Karu.png`, com Modo Claro (`#FAF9FD`) e Modo Escuro (`#110F1A`), catálogo curado com suporte opcional à API v3 do TMDB, *Minha Lista*, controle de episódios com transições automáticas (`RN-003`), **Maratonômetro** (`RN-004`) com exportação do card vertical *"Maratonei!"* em PNG, **Selos Curativos**, **Reações por Episódio com Escudo Anti-Spoiler** (`RN-005`), feed da **Comunidade**, **Explorar** com filtros combináveis e central de **Notificações**.
- **Arquivos principais**:
  - `docs/ERS.md`
  - `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `.env.example`
  - `public/brand/` (ativos de logo copiados da raiz)
  - `src/styles/tokens.css`, `src/styles/app.css`
  - `src/types/karu.ts`, `src/data/catalog.ts`, `src/services/tmdb.ts`, `src/utils/maratonometro.ts`
  - `src/components/Sidebar.tsx`, `src/components/DramaCard.tsx`, `src/components/DramaDetailModal.tsx`, `src/components/MaratonometroView.tsx`, `src/components/ComunidadeView.tsx`, `src/components/Toast.tsx`
  - `src/App.tsx`, `src/main.tsx`, `src/vite-env.d.ts`
- **Validação**: `npm install` (0 vulnerabilidades) e `npm run build` (`tsc && vite build`) executados com sucesso (`✓ built in 2.73s`).

### 2026-12-26 — Criação da Especificação de Requisitos de Software (ERS)
- **O que mudou**: Criado o documento ERS inicial no padrão IEEE 830 / ISO 29148 cobrindo o MVP Web focado em comunidade.
- **Arquivos principais**: `docs/ERS.md`, `HANDOFF.md`.

## Decisões Técnicas e Pontos de Atenção
- **Plataforma alvo:** Exclusivamente Web responsiva (Desktop e Mobile browser).
- **TMDB opcional no front:** Para habilitar busca ao vivo na API v3 do TMDB, configure `VITE_TMDB_ACCESS_TOKEN` em `.env` (referência em `.env.example`). Sem a chave, o catálogo curado local funciona integralmente. Em produção, a chamada ao TMDB deverá migrar para o backend (conforme `docs/ERS.md` seção 5.3).
- **UX Writing:** Botões e labels em sentence case, verbo + objeto, sem complementos entre parênteses; estados vazios e erros com orientação clara de recuperação.

## Próximos Passos / Pendências
- [x] Atualizar o `docs/ERS.md` com UX Writing, Copywriting e UX/UI.
- [x] Construir e validar o build da aplicação web MVP em React + TypeScript + Vite.
- [ ] Rodar `npm run dev` e inspecionar visualmente no navegador (Desktop e Mobile, Modo Claro e Escuro).
- [ ] Integrar backend real (ex.: Supabase Auth + Postgres + proxy seguro para TMDB).
- [ ] Inicializar o repositório Git e configurar CI/CD (ex.: Vercel).
