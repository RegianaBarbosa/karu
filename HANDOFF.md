# HANDOFF — Karu

> Última atualização: 2027-01-01

## Estado Atual
O projeto **Karu** (*Seu clube dorameiro*) está com o ERS v1.1.0 (`docs/ERS.md`), a aplicação web responsiva (React + TypeScript + Vite) inspecionada no navegador e o **backend Supabase provisionado e conectado** (`karu`, região `sa-east-1`, organização `RBLC Projetos`), com migrations aplicadas, catálogo inicial populado, Edge Function `tmdb-proxy` ativa e `.env` local configurado (ignorado pelo Git).

## Alterações Recentes

### 2027-01-01 — Provisionamento do projeto Karu no Supabase e deploy do proxy TMDB
- **O que mudou**:
  - Provisionado o projeto `karu` no Supabase (`sa-east-1`, organização `RBLC Projetos`, status `ACTIVE_HEALTHY`).
  - Aplicadas as migrations `karu_initial_schema` (12 tabelas + trigger de perfil + RLS completo) e `karu_seed_initial_catalog` (9 títulos asiáticos curados em `public.titles`).
  - Publicada a Edge Function `tmdb-proxy` (`status: ACTIVE`, `version: 1`, `verify_jwt: false` para busca pública no catálogo).
  - Configurado `.env` local com a URL e a chave publishable do Supabase (confirmado fora do `git status` via `.gitignore`).
- **Arquivos principais**:
  - `supabase/migrations/20270101_000001_karu_initial_schema.sql`
  - `supabase/migrations/20270101_000002_karu_seed_initial_catalog.sql`
  - `supabase/functions/tmdb-proxy/index.ts`
  - `.env` (local, não versionado)
- **Validação**: Migrations e deploy da Edge Function confirmados com sucesso via Supabase MCP; `git status --short` confirmou `.env` ignorado; `npm run build` (`tsc && vite build`) aprovado (`✓ built in 11.77s`).

### 2027-01-01 — Camada de Backend Supabase no front-end e polimento UX/UI
- **O que mudou**: Integrado `@supabase/supabase-js` (`src/lib/supabase.ts`, `src/services/karuRepository.ts`, `src/components/AuthModal.tsx`), atualização de `src/services/tmdb.ts` para usar `tmdb-proxy` e inspeção visual completa (Desktop/Mobile, Claro/Escuro).

## Decisões Técnicas e Pontos de Atenção
- **Segurança:** `.env` está protegido no `.gitignore` e nenhuma credencial foi gravada no código ou no `HANDOFF.md`.
- **Secret TMDB:** Para ativar a busca ao vivo de títulos externos no TMDB pela Edge Function `tmdb-proxy`, basta cadastrar o secret `TMDB_ACCESS_TOKEN` no projeto `karu` no painel do Supabase (ou via ferramenta `create_edge_function_secret`).
- **Google OAuth:** Caso queira habilitar o botão *Continuar com Google*, configurar o provedor Google em *Authentication → Providers* no painel do Supabase.

## Próximos Passos / Pendências
- [x] Atualizar o `docs/ERS.md` com UX Writing, Copywriting e UX/UI.
- [x] Construir e validar o build da aplicação web MVP em React + TypeScript + Vite.
- [x] Rodar `npm run dev` e inspecionar visualmente no navegador (Desktop e Mobile, Modo Claro e Escuro).
- [x] Provisionar projeto `karu` no Supabase (`RBLC Projetos`, `sa-east-1`), aplicar migrations, publicar `tmdb-proxy` e configurar `.env`.
- [ ] Cadastrar o secret `TMDB_ACCESS_TOKEN` na Edge Function `tmdb-proxy` (opcional, quando tiver o token do TMDB).
- [ ] Fazer commit inicial, subir para o GitHub e configurar deploy na **Vercel** (com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`).
