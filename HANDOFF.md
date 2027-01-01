# HANDOFF — Karu

> Última atualização: 2027-01-01

## Estado Atual
O projeto **Karu** (*Seu clube dorameiro*) conta com o ERS completo (`docs/ERS.md` v1.1.0), aplicação web responsiva em React + TypeScript + Vite inspecionada no navegador (Desktop Claro/Escuro e Mobile 390×844) com zero erros de console/rede, polimento visual aplicado e build de produção validado.

## Alterações Recentes

### 2027-01-01 — Atualização dos assets de marca (logos e favicon)
- **O que mudou**:
  - Reorganizados os arquivos de identidade visual em `public/brand/` com variantes para tema claro/escuro e novos ícones (`karu-logo-horizontal.png`, `karu-logo-horizontal-light.png`, `karu-logo-horizontal-back-dark.png`, `karu_icon_logo.png`, `karu_icon_logo_dark.png`, `karu_icon_logo_light.png`, `karu_icon_logo_roxo.png`), removendo os antigos `karu-icon-logo.png` e `karu-logo-horizontal-dark.png`.
  - Atualizadas as referências da logo horizontal em `src/App.tsx` e `src/components/Sidebar.tsx` (`karu-logo-horizontal.png` no modo escuro e `karu-logo-horizontal-light.png` no modo claro).
  - Atualizado o favicon em `index.html` para `/brand/karu_icon_logo.png`.
- **Arquivos principais**:
  - `index.html`, `src/App.tsx`, `src/components/Sidebar.tsx`, `public/brand/*`
- **Validação**: Não re-executado `npm run build` após a troca dos assets (build anterior passou com sucesso).

### 2027-01-01 — Inspeção visual no navegador (Desktop/Mobile) e polimento de UX/UI
- **O que mudou**:
  - Inspeção completa da aplicação rodando em `http://localhost:5173/` nos modos Claro e Escuro, Desktop (`1280×800`) e Mobile (`390×844`), validando fluxos interativos (Modal de detalhes, Escudo Anti-Spoiler em Reações por Episódio, Maratonômetro, Comunidade e troca de tema) com 0 erros de console e 0 falhas de rede.
  - Polimento aplicado após a inspeção:
    - Adicionado `color-scheme: light / dark` em `src/styles/tokens.css` para corrigir barras de rolagem claras no Modo Escuro.
    - Impedida quebra de linha indesejada em botões (`.btn`) e links de seção (`.section-link`, ex.: `+ Episódio 11`, `Ver todos`).
    - Ocultada a barra de rolagem horizontal das pílulas mobile (`.karu-mobile-pills`) e ajustado espaçamento para evitar corte visual.
    - Ampliada a largura mínima da grade de episódios no modal (`.episode-grid`) e removida repetição de rótulo (`Episódio 11 — Episódio 11`) no seletor de episódios.
    - Adicionado reset de scroll ao topo ao alternar abas em `src/App.tsx` e botão `Ocultar spoiler` também na `ComunidadeView.tsx` para consistência.
    - Normalizado o arquivo `public/brand/karu-logo-horizontal.png` para minúsculas (evitando 404 em servidores Linux case-sensitive).
- **Arquivos principais**:
  - `src/styles/tokens.css`, `src/styles/app.css`
  - `src/App.tsx`, `src/components/Sidebar.tsx`, `src/components/DramaDetailModal.tsx`, `src/components/ComunidadeView.tsx`
  - `public/brand/karu-logo-horizontal.png`
- **Validação**: Inspeção no navegador concluída sem erros + `npm run build` (`tsc && vite build`) concluído com sucesso (`✓ built in 10.67s`).

### 2026-12-27 — Aplicação de UX Writing, Copywriting e UX/UI no ERS e na aplicação web
- **O que mudou**: ERS atualizado para v1.1.0 e criação do MVP Web completo em React + TypeScript + Vite.
- **Arquivos principais**: `docs/ERS.md`, `src/`, `public/brand/`.

## Decisões Técnicas e Pontos de Atenção
- **Plataforma alvo:** Exclusivamente Web responsiva (Desktop e Mobile browser).
- **TMDB opcional no front:** Configure `VITE_TMDB_ACCESS_TOKEN` em `.env` para busca ao vivo no TMDB; sem a chave, o catálogo curado local opera normalmente. Em produção, migrar chamadas TMDB para backend/proxy seguro.
- **UX Writing:** Botões e labels em sentence case, verbo + objeto, sem complementos entre parênteses (`RN-008`).
- **Case-sensitivity no Git (Windows → Linux):** O índice Git ainda rastreia `public/brand/karu-logo-horizontaL.png` com `L` maiúsculo; antes de publicar em ambiente Linux, normalizar o nome no índice (`git mv` em duas etapas) para evitar 404 em produção.

## Próximos Passos / Pendências
- [x] Atualizar o `docs/ERS.md` com UX Writing, Copywriting e UX/UI.
- [x] Construir e validar o build da aplicação web MVP em React + TypeScript + Vite.
- [x] Rodar `npm run dev` e inspecionar visualmente no navegador (Desktop e Mobile, Modo Claro e Escuro).
- [x] Inicializar o repositório Git (`f5511d7`).
- [ ] Commitar as alterações recentes (polimento de UX/UI + novos assets de marca) e configurar CI/CD (ex.: Vercel).
- [ ] Integrar backend real (ex.: Supabase Auth + Postgres + proxy seguro para TMDB).
