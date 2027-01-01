# Especificação de Requisitos de Software (ERS) — Karu

| Metadado | Valor |
| :--- | :--- |
| **Projeto** | Karu — Seu clube dorameiro |
| **Versão do Documento** | 1.1.0 |
| **Data** | 2026-12-26 |
| **Padrão de Referência** | IEEE Std 830-1998 / ISO/IEC/IEEE 29148 |
| **Escopo** | MVP Completo — Comunidade Web (Desktop e Mobile Browser) |
| **Status** | Especificação Enriquecida com UX Writing, Copywriting e UX/UI |

---

## Sumário

1. [Introdução](#1-introdução)
2. [Descrição Geral do Produto](#2-descrição-geral-do-produto)
3. [Requisitos Funcionais (RF)](#3-requisitos-funcionais-rf)
4. [Regras de Negócio (RN)](#4-regras-de-negócio-rn)
5. [Requisitos de Interface Externa e Direção de UX/UI](#5-requisitos-de-interface-externa-e-direção-de-uxui)
6. [Especificação de UX Writing e Copywriting](#6-especificação-de-ux-writing-e-copywriting)
7. [Requisitos Não Funcionais (RNF)](#7-requisitos-não-funcionais-rnf)
8. [Modelo Conceitual de Dados](#8-modelo-conceitual-de-dados)
9. [Fluxos Principais e Estados](#9-fluxos-principais-e-estados)
10. [Matriz de Rastreabilidade (Pilares × Requisitos)](#10-matriz-de-rastreabilidade-pilares--requisitos)
11. [Fora de Escopo do MVP](#11-fora-de-escopo-do-mvp)

---

## 1. Introdução

### 1.1 Propósito
Este documento estabelece a Especificação de Requisitos de Software (ERS) do **Karu**, definindo de forma clara, verificável e rastreável o comportamento funcional, as regras de negócio, a direção de UX/UI, os padrões de UX Writing e Copywriting, as interfaces externas e os atributos de qualidade esperados para o lançamento do MVP Web. Ele serve como contrato técnico entre produto, design, conteúdo e engenharia.

### 1.2 Escopo do Produto
O **Karu** (*"Seu clube dorameiro"*) é uma aplicação web responsiva (desktop e mobile browser), social e curatorial voltada a fãs de doramas e séries asiáticas. A plataforma permite:
- Descobrir e explorar títulos asiáticos alimentados pela API do **TMDB (The Movie Database)** enriquecidos com **curadoria e taxonomia própria do Karu** (tags de origem e selos curativos).
- Organizar títulos em listas de acompanhamento (*Minha Lista*) e coleções temáticas personalizadas.
- Registrar progresso episódio a episódio com visualização no **Maratonômetro** e geração de cards compartilháveis (*"Maratonei!"*).
- Publicar avaliações, resenhas e **reações por episódio com proteção ativa de spoilers**.
- Interagir em uma comunidade com feed social, ranking *"Em alta na comunidade"*, selos curativos e sistema de conquistas.

> **Importante:** O Karu **não** é uma plataforma de streaming nem hospeda vídeos protegidos por direitos autorais; trata-se de um catálogo social, organizador de progresso e comunidade de curadoria.

### 1.3 Definições, Acrônimos e Abreviações

| Termo / Sigla | Definição |
| :--- | :--- |
| **ERS** | Especificação de Requisitos de Software. |
| **MVP** | *Minimum Viable Product* — primeira versão completa focada em comunidade. |
| **TMDB** | *The Movie Database* — API externa utilizada como base de metadados de séries, temporadas, episódios, pôsteres e elenco. |
| **Tags de Origem** | Classificação regional própria do Karu: **K-Drama** (Coreia do Sul), **C-Drama** (China), **J-Drama** (Japão) e **T-Drama** (Tailândia / Taiwan). |
| **Maratonômetro** | Painel e indicador percentual de progresso de episódios assistidos pelo usuário, com níveis motivacionais e card compartilhável. |
| **Selo Curativo** | Etiqueta visual atribuída pela comunidade a um dorama para expressar sua *vibe* (*Conforto*, *OST impecável*, *Plot twist*, *Ressaca dorameira*). |
| **Badge / Conquista** | Insígnia desbloqueável no perfil do usuário conforme marcos de uso e engajamento (*Maratonista*, *Favorito*, *Social*, *Conquista*). |
| **Escudo Anti-Spoiler** | Mecanismo que oculta automaticamente textos de resenhas ou reações de episódios marcados como spoiler ou cujo episódio ainda não foi marcado como assistido pelo leitor. |
| **LGPD** | Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018). |

### 1.4 Referências
- `Guia de Identidade Visual Karu.png` — Manual visual da marca Karu (paleta, tipografia, ícones, selos, Maratonômetro, modo claro/escuro e mockups desktop/mobile).
- Documentação oficial da API v3 do TMDB (`https://developer.themoviedb.org/reference`).
- Padrão IEEE Std 830-1998 e ISO/IEC/IEEE 29148:2018.
- Diretrizes de Acessibilidade WCAG 2.1 Nível AA.

---

## 2. Descrição Geral do Produto

### 2.1 Perspectiva do Produto
O Karu é um sistema web independente (*standalone*) composto por:
1. **Aplicação Web Responsiva** (Desktop e Mobile Browser) com suporte nativo a **Modo Claro** (`#FAF9FD`) e **Modo Escuro** (`#110F1A`).
2. **Backend / API Karu**, responsável por autenticação, listas, progresso de episódios, Maratonômetro, avaliações, reações anti-spoiler, feed social, notificações, conquistas e curadoria.
3. **Camada de Integração e Cache TMDB**, que sincroniza e armazena em cache metadados de séries asiáticas, temporadas, episódios e imagens, mesclando-os com tags de origem e destaques curados pela equipe do Karu.

```mermaid
flowchart LR
    User["Usuário Web (Desktop / Mobile)"] --> WebApp["Karu Web App"]
    Admin["Curador / Moderador"] --> WebApp
    WebApp --> API["Karu Backend API"]
    API --> DB[("Banco de Dados Principal")]
    API --> Cache[("Cache de Metadados")]
    API --> TMDB["TMDB API v3"]
    API --> Storage["Armazenamento de Mídia / Cards"]
```

### 2.2 Perfis de Usuário (Personas e Papéis)

| Papel | Descrição | Principais Objetivos |
| :--- | :--- | :--- |
| **Visitante** | Usuário não autenticado navegando na web. | Explorar catálogo, visualizar páginas de doramas, ler resenhas públicas sem spoilers e criar conta. |
| **Membro (Dorameiro)** | Usuário autenticado padrão. | Gerenciar listas, marcar episódios, acompanhar o Maratonômetro, publicar avaliações/reações, atribuir selos, seguir amigos e interagir no feed. |
| **Curador / Moderador** | Usuário com permissões administrativas. | Gerenciar títulos em destaque, ajustar tags de origem e curadoria sobre dados do TMDB, moderar denúncias de spoilers e conteúdo impróprio. |

### 2.3 Ambiente Operacional
- **Plataforma alvo:** Exclusivamente **Web**, compatível com navegadores modernos em **Desktop** (largura ≥ 1024px) e **Mobile** (largura a partir de 360px).
- **Navegadores suportados:** Últimas 2 versões estáveis de Google Chrome, Mozilla Firefox, Apple Safari (macOS/iOS) e Microsoft Edge.
- **Dispositivos:** Sem exigência de aplicativo nativo nem instalação obrigatória via PWA no MVP.

### 2.4 Restrições e Premissas
- **Dependência de API externa:** Os metadados base dependem da API do TMDB, exigindo atribuição visível da fonte (*"Dados fornecidos por TMDB"*) e camada de cache para resiliência.
- **Direitos autorais:** O Karu não exibe vídeos hospedados localmente nem links não oficiais; pode exibir apenas metadados autorizados e provedores oficiais informados pelo TMDB (*Watch Providers*).
- **Idioma inicial:** Português do Brasil (`pt-BR`), com fallback para inglês (`en-US`) ou título original quando sinopses em `pt-BR` não estiverem disponíveis no TMDB.

---

## 3. Requisitos Funcionais (RF)

### 3.1 Autenticação, Onboarding e Perfil

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-001** | O sistema deve permitir cadastro de novos membros via e-mail e senha ou login social com Google. | Essencial |
| **RF-002** | O sistema deve validar a unicidade de e-mail e nome de usuário (`@handle`) no cadastro e na edição de perfil. | Essencial |
| **RF-003** | O sistema deve oferecer recuperação de senha por e-mail com link temporário de uso único. | Essencial |
| **RF-004** | No primeiro acesso, o sistema deve permitir escolher tags de origem preferidas (K-Drama, C-Drama, J-Drama, T-Drama) e títulos iniciais para personalizar a tela inicial. | Importante |
| **RF-005** | O usuário deve poder editar seu perfil público: nome de exibição, `@handle`, avatar, bio curta, origens favoritas e até 4 doramas favoritos fixados. | Essencial |
| **RF-006** | O perfil público deve exibir: estatísticas do Maratonômetro, listas públicas, avaliações recentes, conquistas desbloqueadas e contagem de seguidores/seguindo. | Essencial |
| **RF-007** | O usuário deve poder alternar entre **Modo Claro** e **Modo Escuro** e persistir essa preferência em sua conta e no navegador. | Essencial |

### 3.2 Catálogo, Busca e Curadoria (TMDB + Karu)

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-008** | O sistema deve importar e exibir metadados de séries asiáticas a partir da API do TMDB (título em português e original, sinopse, pôster, imagem de capa, ano, status de exibição, gêneros, elenco principal, temporadas/episódios e provedores de streaming no Brasil). | Essencial |
| **RF-009** | O sistema deve classificar cada título com ao menos uma **Tag de Origem** do Karu (`K-Drama`, `C-Drama`, `J-Drama`, `T-Drama`), derivada do país de origem no TMDB e ajustável pela curadoria. | Essencial |
| **RF-010** | A página inicial (*Início*) deve apresentar banner de destaque, seção **"Em alta na comunidade"**, continuação rápida de doramas em andamento e prateleiras por Tag de Origem. | Essencial |
| **RF-011** | O sistema deve disponibilizar busca global acessível no topo da interface (*"Buscar doramas, séries ou pessoas"*) com busca por título em português, original/romanizado e perfis. | Essencial |
| **RF-012** | A seção **Explorar** deve oferecer filtros combináveis por Tag de Origem, gênero, ano, status, selos curativos mais votados e ordenação. | Essencial |
| **RF-013** | A página de detalhes de um dorama deve exibir metadados completos, nota média da comunidade, selos curativos, controle rápido da *Minha Lista*, lista de episódios por temporada, aba de Avaliações e aba de Reações por Episódio. | Essencial |

### 3.3 Organização de Listas (*Minha Lista*)

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-014** | O usuário deve poder adicionar qualquer dorama à **Minha Lista** com um dos status padrão: **Assistindo**, **Quero assistir**, **Concluído**, **Pausado** ou **Abandonado**. | Essencial |
| **RF-015** | O usuário deve poder filtrar, buscar e ordenar sua *Minha Lista* por status, Tag de Origem, nota pessoal, data de atualização ou progresso percentual. | Essencial |
| **RF-016** | O usuário deve poder criar **listas temáticas personalizadas** com título, descrição, ordem dos itens e visibilidade (**Pública** ou **Privada**). | Importante |
| **RF-017** | Outros usuários devem poder visualizar, curtir e salvar listas temáticas públicas na comunidade. | Desejável |

### 3.4 Controle de Episódios e Maratonômetro

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-018** | O usuário deve poder marcar e desmarcar individualmente cada episódio como assistido, além de possuir atalho para *"Marcar até este episódio"* e *"Concluir dorama"*. | Essencial |
| **RF-019** | O sistema deve calcular automaticamente o progresso de cada dorama (ex.: `10 de 16 episódios — 62%`) e atualizar o status na *Minha Lista* conforme a RN-003. | Essencial |
| **RF-020** | A tela **Maratonômetro** deve consolidar: percentual geral de episódios assistidos, total de episódios assistidos, doramas concluídos, tempo estimado assistido e distribuição por Tag de Origem. | Essencial |
| **RF-021** | O Maratonômetro deve exibir indicador gráfico circular com nível motivacional dinâmico baseado no progresso (ex.: *"Você já é um maratonista"*). | Essencial |
| **RF-022** | O sistema deve gerar um **card visual compartilhável ("Maratonei!")** em formato vertical 9:16 com progresso percentual, episódios assistidos, marco conquistado e assinatura `#Karu`, permitindo baixar a imagem ou copiar o link. | Essencial |

### 3.5 Avaliações, Resenhas e Selos Curativos

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-023** | O usuário autenticado deve poder atribuir nota de **0,5 a 5,0** (em incrementos de 0,5) a um dorama e escrever uma resenha opcional. | Essencial |
| **RF-024** | Ao avaliar um dorama, o usuário deve poder selecionar um ou mais **Selos Curativos**: *Conforto*, *OST impecável*, *Plot twist* e *Ressaca dorameira*. | Essencial |
| **RF-025** | O autor de uma resenha deve poder sinalizar se o texto contém spoilers, ativando a ocultação visual automática. | Essencial |
| **RF-026** | O usuário deve poder editar ou excluir suas próprias avaliações e resenhas a qualquer momento, recalculando a média e a contagem de selos. | Essencial |

### 3.6 Reações por Episódio com Proteção de Spoiler

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-027** | Cada episódio deve possuir um mural de **Reações por Episódio** permitindo publicar comentário curto, escolher reação rápida e registrar nota opcional do episódio. | Essencial |
| **RF-028** | O sistema deve aplicar **Proteção Anti-Spoiler automática**: se o usuário ainda **não** marcou aquele episódio como assistido (ou for visitante), o texto da reação deve aparecer borrado/oculto com aviso claro e botão `Revelar spoiler`. | Essencial |
| **RF-029** | O usuário deve poder marcar qualquer reação ou comentário como *"Contém spoiler"*; notificações e prévias de respostas nunca devem exibir texto marcado como spoiler. | Essencial |
| **RF-030** | Outros usuários devem poder curtir e responder reações de episódio preservando a proteção de spoiler. | Essencial |

### 3.7 Comunidade, Feed Social e Interações

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-031** | O usuário deve poder seguir e deixar de seguir outros membros da comunidade. | Essencial |
| **RF-032** | A tela **Comunidade** deve apresentar feed social com abas **Seguindo** e **Explorar comunidade**, exibindo doramas concluídos, avaliações, selos atribuídos, listas públicas e marcos do Maratonômetro. | Essencial |
| **RF-033** | Os membros devem poder curtir e comentar itens do feed e copiar o link de resenhas, listas e perfis públicos. | Essencial |
| **RF-034** | O usuário deve poder denunciar resenhas, reações, comentários ou perfis por **spoiler sem aviso**, assédio, spam ou conteúdo impróprio. | Essencial |
| **RF-035** | O usuário deve poder bloquear outros usuários, ocultando mutuamente interações e publicações. | Importante |

### 3.8 Gamificação — Selos e Conquistas

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-036** | O sistema deve conceder automaticamente **Conquistas** ao atingir marcos definidos (*Maratonista*, *Favorito*, *Social*, *Conquista*), exibindo aviso no app e registrando a data de desbloqueio. | Importante |
| **RF-037** | O usuário deve poder visualizar conquistas desbloqueadas e bloqueadas com barra de progresso atual no perfil e no Maratonômetro. | Importante |

### 3.9 Notificações

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-038** | A central de **Notificações** deve ser acessível na navegação principal com indicador numérico de itens não lidos. | Essencial |
| **RF-039** | O usuário deve receber notificações quando: alguém começar a segui-lo, curtir ou comentar sua resenha/reação, responder seu comentário, desbloquear conquista ou quando um dorama em *Assistindo* receber novo episódio. | Essencial |
| **RF-040** | O usuário deve poder marcar notificações individuais ou todas como lidas e configurar preferências por tipo de aviso. | Importante |

### 3.10 Curadoria e Moderação Administrativa

| ID | Requisito | Prioridade |
| :--- | :--- | :--- |
| **RF-041** | Curadores devem possuir painel web para promover títulos no destaque e *"Em alta"*, ajustar Tags de Origem sobre dados do TMDB e ocultar títulos fora do escopo asiático. | Essencial |
| **RF-042** | Moderadores devem possuir fila de denúncias para aplicar marcação forçada de spoiler, remover conteúdo impróprio, advertir autores ou suspender contas reincidentes. | Essencial |

---

## 4. Regras de Negócio (RN)

| ID | Regra de Negócio |
| :--- | :--- |
| **RN-001 — Escopo do Catálogo Asiático** | Apenas séries originárias de regiões asiáticas suportadas (`KR` → K-Drama, `CN`/`HK` → C-Drama, `JP` → J-Drama, `TH`/`TW` → T-Drama) aparecem por padrão na busca e no catálogo. Títulos limítrofes podem ser incluídos manualmente pela curadoria. |
| **RN-002 — Nota Única por Usuário e Título** | Cada usuário mantém uma avaliação principal ativa por dorama (editável a qualquer momento). Reações por episódio permitem uma reação principal por episódio por usuário, com respostas ilimitadas. |
| **RN-003 — Transição Automática na Lista** | Marcar o 1º episódio de um dorama fora da lista ou em *Quero assistir* altera o status automaticamente para **Assistindo**. Marcar o último episódio de uma série finalizada muda o status para **Concluído** e oferece atalho para avaliar e gerar o card *"Maratonei!"*. |
| **RN-004 — Cálculo do Maratonômetro** | O percentual geral considera `(episódios marcados como assistidos / total de episódios dos títulos com status Assistindo, Pausado ou Concluído) × 100`. Títulos em *Quero assistir* ou *Abandonado* ficam fora do denominador. |
| **RN-005 — Proteção Anti-Spoiler por Padrão** | Texto marcado como spoiler — ou reação de episódio com número maior que o último episódio assistido pelo leitor — nunca aparece em texto claro no feed, nas notificações ou na página do dorama sem clique explícito em `Revelar spoiler`. |
| **RN-006 — Ranking "Em Alta na Comunidade"** | Combina atividade dos últimos 7 dias com pesos configuráveis (marcações de episódio, adições à lista, avaliações e reações), permitindo fixação editorial pela curadoria. |
| **RN-007 — Resiliência de Metadados TMDB** | Metadados do TMDB ficam em cache local (24h para séries em exibição, 7 dias para finalizadas). Em caso de indisponibilidade do TMDB, o sistema opera com o cache local sem interromper listas ou comunidade. |
| **RN-008 — Diretriz de UX Writing em Controles** | Botões, CTAs, abas e rótulos de campos usam **sentence case**, verbo específico + objeto e **nunca incluem complementos entre parênteses** (ex.: usar `Baixar card` em vez de `Baixar card (.png)`). Informações auxiliares só entram quando indispensáveis, via tooltip ou linha curta de apoio abaixo do controle. |

---

## 5. Requisitos de Interface Externa e Direção de UX/UI

### 5.1 Direção Estética (Teste do Brief Trocado)
A interface do Karu nasce da cultura afetiva dos clubes de doramas: acolhedora como um caderno de figurinhas e vibrante como a estreia de um episódio novo. Nenhuma escolha visual é genérica:
- **Paleta Fixa da Marca (Tokens):**
  - `--karu-raspberry: #FF2E74` — Primária. CTAs principais, estado ativo de navegação, tag `K-Drama`.
  - `--karu-violet: #6C47FF` — Secundária. Gradientes do hero e do card *Maratonei!*, ações sociais, tag `C-Drama`.
  - `--karu-gold: #FFB800` — Destaque. Estrelas de avaliação, brilhos (*sparkles*), conquistas, tag `J-Drama`.
  - `--karu-lilac: #A78BFA` — Acento derivado para tag `T-Drama` e estados suaves.
  - `--karu-bg-light: #FAF9FD` — Base do Modo Claro (superfície lavanda-gelo sutil, nunca cinza frio corporativo).
  - `--karu-bg-dark: #110F1A` — Base do Modo Escuro (noite profunda com leve matiz violeta, ideal para maratonar de madrugada).
- **Tipografia com Personalidade:**
  - Família principal: **Plus Jakarta Sans** em dois papéis claros:
    - *Display & Marca:* `800` (*ExtraBold*), `letter-spacing: -0.03em` para títulos de tela, números do Maratonômetro e cabeçalhos de destaque.
    - *Interface & Leitura:* `400` (*Regular*), `500` (*Medium*) e `600` (*SemiBold*), altura de linha confortável (`1.55`) para resenhas e comentários.
- **Assinatura Visual (Onde a Ousadia Mora):**
  - A personalidade marcante concentra-se em **três artefatos exclusivos do assunto**:
    1. **Anel do Maratonômetro** com gradiente Framboesa → Roxo → Dourado e card vertical compartilhável *"Maratonei!"*.
    2. **Selos Curativos em estética de sticker** (*Conforto*, *OST impecável*, *Plot twist*, *Ressaca dorameira*) com borda viva e contagem de votos da comunidade.
    3. **Escudo Anti-Spoiler** com desfoque tátil, aviso direto e revelação individual por clique.
  - Todo o restante da interface (listas, formulários, busca, leitura de resenhas) mantém **disciplina visual**: superfícies limpas, espaçamento generoso e zero decoração gratuita.
- **Movimento Intencional:**
  - Transições suaves apenas onde comunicam mudança de estado (preenchimento do anel do Maratonômetro, revelação de spoiler, marcação de episódio e hover de pôsteres). Respeito obrigatório a `prefers-reduced-motion: reduce`.

### 5.2 Wireframe Estrutural (Desktop e Mobile)

```text
DESKTOP (>= 1024px)
+-------------------+----------------------------------------------------+
| [logo] karu       | [ Buscar doramas, séries ou pessoas... ] [Tema][🔔] |
|-------------------|----------------------------------------------------|
| > Início          | +------------------------------------------------+ |
|   Minha Lista     | | HERO: Seu clube dorameiro                      | |
|   Comunidade      | | [Começar minha lista]  [Ver Maratonômetro]     | |
|   Maratonômetro   | +------------------------------------------------+ |
|   Explorar        |                                                    |
|   Notificações    | Em alta na comunidade                  Ver todos → |
|                   | [Poster] [Poster] [Poster] [Poster] [Poster]       |
|-------------------|                                                    |
| [Avatar] @handle  | Continuar assistindo                               |
| 42% Maratonista   | [Card Ep 10/16 +1 ep]   [Card Ep 4/12 +1 ep]       |
+-------------------+----------------------------------------------------+

MOBILE (< 1024px)
+----------------------------------+
| [logo] karu          [🔍] [Tema] |
| [Início][Minha Lista][Comunidade]|
+----------------------------------+
| [Hero compacto / Destaque]       |
|                                  |
| Em alta na comunidade            |
| [Poster] [Poster] [Poster] →     |
|                                  |
| Continuar assistindo             |
| [Card Ep 10/16        +1 ep]     |
+----------------------------------+
| Início | Lista | Maratona | 🔔   |
+----------------------------------+
```

### 5.3 Interfaces de Software e APIs Externas
- **TMDB API v3 (REST/HTTPS):** Endpoints `/search/tv`, `/discover/tv`, `/tv/{id}`, `/tv/{id}/season/{season_number}`, `/tv/{id}/credits` e `/tv/{id}/watch/providers`. Token mantido exclusivamente em variável de ambiente segura.
- **Autenticação Social:** OAuth 2.0 / OpenID Connect (Google).
- **Compartilhamento Social:** Metatags Open Graph (`og:title`, `og:description`, `og:image`) e exportação do card *"Maratonei!"* em PNG 9:16.

---

## 6. Especificação de UX Writing e Copywriting

### 6.1 Diagnóstico de Voz da Marca
O Karu parte de uma **voz real definida no Guia de Identidade Visual** (*"Seu clube dorameiro"*, *"Doramas. Juntos. Sempre"*). O texto do produto deve preservar essa identidade: calorosa, próxima, apaixonada por histórias asiáticas e direta — sem jargão corporativo e sem fórmulas artificiais.

### 6.2 Matriz de Voz e Tom

| Contexto / Estado Emocional | Tom Aplicado | Regra Prática | Exemplo Certo | Exemplo Evitado |
| :--- | :--- | :--- | :--- | :--- |
| **Descoberta / Home** | Convidativo e específico | Mostrar benefício concreto sem exageros ou promessas vazias | *"Organize seus doramas, marque episódios e converse sem levar spoiler."* | *"Desbloqueie o poder definitivo da sua experiência dorameira!"* |
| **Ação de Rotina** | Direto e eficiente | Verbo ativo + objeto, 2 a 4 palavras, sentence case | *"Salvar na lista"* / *"Marcar episódio"* | *"Enviar"* / *"Clique aqui para adicionar"* |
| **Maratona / Conquista** | Celebrativo na medida certa | Proporcional ao marco, sem excesso de exclamações | *"Mais um dorama concluído. Seu Maratonômetro subiu para 68%."* | *"UAU!!! Parabéns incríveis, você arrasou demais!!!"* |
| **Proteção Anti-Spoiler** | Protetor e transparente | Explicar por que está oculto e dar controle explícito | *"Spoiler do episódio 12 oculto. Você ainda não marcou este episódio."* + `Revelar spoiler` | *"Conteúdo bloqueado pelo sistema."* |
| **Estado Vazio** | Acolhedor e acionável | Explicar o vazio em 1 frase e oferecer o próximo passo | *"Sua lista ainda está vazia. Escolha um dorama em alta para começar."* + `Explorar doramas` | *"Nenhum registro encontrado na base."* |
| **Erro de Sistema / Validação** | Empático e objetivo | `[O que falhou]. [Causa]. [Como resolver].` Sem culpar quem usa | *"Não foi possível salvar a resenha. Sua conexão caiu. Tente novamente."* | *"Erro 500: operação inválida."* |
| **Confirmação Destrutiva** | Sério e transparente | Deixar consequência clara e opção segura de voltar | *"Excluir resenha? O texto e os selos deste dorama serão removidos."* | *"Tem certeza?"* |

### 6.3 Diretrizes de Copywriting (Zero AI Tells e Claims Honestos)
1. **Sem fórmulas repetitivas:** Proibido usar contrastes artificiais (*"Não é apenas um app, é um clube"*), listas de negação (*"Sem planilhas, sem spoilers, sem complicação"*) e clichês de marketing (*"revolucione"*, *"desbloqueie"*, *"eleve ao próximo nível"*).
2. **Benefício concreto e visual:** Cada seção da Home comunica uma cena real do público dorameiro (lembrar em qual episódio parou, fugir de spoilers no feed, achar um drama de conforto para o fim de semana).
3. **Claims verificáveis:** Nunca exibir números inventados de usuários, avaliações ou títulos. Qualquer métrica na interface deve refletir dados reais da conta ou do catálogo carregado.
4. **Exclamações racionadas:** Evitar exclamações em textos de interface; manter apenas na assinatura editorial do card *"Maratonei!"*.

### 6.4 Catálogo de Microcopy de Referência (MVP)

| Elemento | Copy Oficial (Sentence Case, Sem Parênteses) | Regra de Comprimento / Acessibilidade |
| :--- | :--- | :--- |
| **Eyebrow do Hero** | `Clube social para fãs de doramas e séries asiáticas` | 3–8 palavras, define categoria e público |
| **Headline do Hero** | `Acompanhe seus doramas e converse sobre cada episódio sem spoiler` | Clara, concreta, específica ao Karu |
| **Subheadline do Hero** | `Organize sua lista, acompanhe seu Maratonômetro e descubra o que a comunidade está assistindo agora.` | 1 frase direta (≤ 20 palavras) |
| **CTA Primário da Home** | `Explorar doramas` | Verbo + objeto, 2 palavras |
| **CTA Secundário da Home** | `Abrir Maratonômetro` | Verbo + objeto, 2 palavras |
| **Busca Global** | `Buscar doramas, séries ou pessoas` | Label acessível + placeholder claro |
| **Botão de Marcar Episódio** | `Marcar como assistido` / `Assistido` | Estado alternado com `aria-pressed` |
| **Botão de Revelar Spoiler** | `Revelar spoiler` | Anuncia revelação via região acessível |
| **Botão de Exportar Card** | `Baixar card` | Sem `(.png)` entre parênteses (RN-008) |
| **Toast — Adicionado à lista** | `Adicionado à Minha Lista` | Passado, curto, alinhado ao botão |
| **Toast — Resenha publicada** | `Resenha publicada` | Passado, confirma a ação exata |
| **Toast — Link copiado** | `Link copiado` | Conciso e direto |
| **Erro de Validação (Resenha)** | `Escolha uma nota antes de publicar a resenha.` | Orientado à correção imediata |
| **Estado Vazio (Busca)** | `Nenhum dorama encontrado para este termo. Tente outro título ou limpe os filtros.` | Convite claro com botão `Limpar filtros` |

### 6.5 Padrões de Acessibilidade Textual
- **Comprimento de leitura:** Frases de interface entre 8 e 14 palavras (máximo 20 palavras); largura de linha entre 45 e 65 caracteres em textos de resenhas.
- **Independência de cor:** Status, tags de origem, notas e alertas de erro sempre combinam cor + ícone + rótulo textual.
- **Leitores de tela:** Todos os botões de ícone (alternar tema, notificações, fechar modal, curtir) devem ter `aria-label` descritivo em português.

---

## 7. Requisitos Não Funcionais (RNF)

### 7.1 Desempenho e Escalabilidade
- **RNF-001 (Carregamento):** *Largest Contentful Paint (LCP)* ≤ 2,5s em conexões 4G móveis simuladas.
- **RNF-002 (Latência de API):** 95% das leituras em cache em até 300ms; escritas em até 500ms.
- **RNF-003 (Otimização de Mídia):** Imagens responsivas com *lazy loading* e formatos modernos (WebP/AVIF).

### 7.2 Segurança e Privacidade
- **RNF-004 (Transporte e Credenciais):** Tráfego integralmente em HTTPS (TLS 1.2+) e senhas com hash Argon2id ou bcrypt.
- **RNF-005 (LGPD):** Transparência de termos, exportação de dados pessoais e exclusão definitiva de conta sob demanda.
- **RNF-006 (Segurança Web):** Proteção contra XSS (sanitização de resenhas/comentários), CSRF, SQL Injection e RBAC em rotas administrativas.
- **RNF-007 (Rate Limiting):** Limitação de taxa em autenticação, publicações e denúncias.

### 7.3 Usabilidade e Acessibilidade
- **RNF-008 (WCAG 2.1 AA):** Contraste mínimo de 4,5:1 para texto normal e 3:1 para elementos gráficos no Modo Claro e no Modo Escuro; navegação integral por teclado com anel de foco visível.
- **RNF-009 (Responsividade):** Layout fluido de 360px até 1920px+ sem rolagem horizontal indesejada.

### 7.4 Confiabilidade e Manutenibilidade
- **RNF-010 (Disponibilidade):** Meta de 99,5% mensal.
- **RNF-011 (Observabilidade):** Logs estruturados de erro e monitoramento da sincronização TMDB.
- **RNF-012 (Backup):** Backup diário automatizado com retenção mínima de 14 dias.

---

## 8. Modelo Conceitual de Dados

```mermaid
erDiagram
    USER ||--o{ USER_TITLE : "acompanha"
    USER ||--o{ EPISODE_PROGRESS : "assiste"
    USER ||--o{ REVIEW : "escreve"
    USER ||--o{ EPISODE_REACTION : "reage"
    USER ||--o{ CUSTOM_LIST : "cria"
    USER ||--o{ USER_BADGE : "desbloqueia"
    USER ||--o{ FOLLOW : "segue"
    USER ||--o{ NOTIFICATION : "recebe"

    TITLE ||--o{ SEASON : "possui"
    SEASON ||--o{ EPISODE : "contem"
    TITLE ||--o{ USER_TITLE : "esta em"
    TITLE ||--o{ REVIEW : "recebe"
    TITLE ||--o{ TITLE_SEAL_VOTE : "recebe selo"
    EPISODE ||--o{ EPISODE_PROGRESS : "marcado em"
    EPISODE ||--o{ EPISODE_REACTION : "recebe"

    CUSTOM_LIST ||--o{ CUSTOM_LIST_ITEM : "contem"
    TITLE ||--o{ CUSTOM_LIST_ITEM : "referenciado em"

    SEAL ||--o{ TITLE_SEAL_VOTE : "classifica"
    BADGE ||--o{ USER_BADGE : "concede"

    USER {
        uuid id PK
        string handle UK
        string email UK
        string display_name
        string avatar_url
        string bio
        string theme_preference
        string role
        timestamp created_at
    }

    TITLE {
        uuid id PK
        int tmdb_id UK
        string title_pt
        string original_title
        string origin_tag
        string poster_url
        string backdrop_url
        int total_episodes
        string status
        boolean is_featured
        timestamp tmdb_synced_at
    }

    USER_TITLE {
        uuid id PK
        uuid user_id FK
        uuid title_id FK
        string list_status
        timestamp updated_at
    }

    REVIEW {
        uuid id PK
        uuid user_id FK
        uuid title_id FK
        decimal rating
        text body
        boolean has_spoiler
        timestamp created_at
    }

    EPISODE_REACTION {
        uuid id PK
        uuid user_id FK
        uuid episode_id FK
        text body
        string reaction_emoji
        boolean has_spoiler
        timestamp created_at
    }
```

---

## 9. Fluxos Principais e Estados

### 9.1 Ciclo de Vida de um Dorama na *Minha Lista*

```mermaid
stateDiagram-v2
    [*] --> QueroAssistir: Adicionar à lista
    [*] --> Assistindo: Marcar 1º episódio
    QueroAssistir --> Assistindo: Marcar 1º episódio
    Assistindo --> Pausado: Pausar
    Pausado --> Assistindo: Retomar episódio
    Assistindo --> Abandonado: Abandonar
    Abandonado --> Assistindo: Retomar
    Assistindo --> Concluido: Marcar último episódio
    Concluido --> Assistindo: Reassistir / novos episódios
```

### 9.2 Fluxo do Escudo Anti-Spoiler nas Reações por Episódio

```mermaid
flowchart TD
    A["Usuário abre aba de Reações do Episódio N"] --> B{"Usuário autenticado?"}
    B -- Não --> C["Exibir reações borradas com aviso de spoiler"]
    B -- Sim --> D{"Episódio N marcado como assistido?"}
    D -- Não --> C
    D -- Sim --> E{"Reação marcada manualmente como spoiler?"}
    E -- Sim --> C
    E -- Não --> F["Exibir reação em texto claro"]
    C --> G{"Usuário clica em Revelar spoiler?"}
    G -- Sim --> F
```

---

## 10. Matriz de Rastreabilidade (Pilares × Requisitos)

| Pilar da Marca Karu | Requisitos Funcionais | Regras de Negócio | Diretrizes de Conteúdo e UI |
| :--- | :--- | :--- | :--- |
| **Catálogo & Curadoria Asiática** | RF-008 a RF-013, RF-041 | RN-001, RN-006, RN-007 | Seções 5.1, 5.2, 6.4 |
| **Organização de Listas** | RF-014 a RF-017 | RN-003, RN-008 | Seções 6.2, 6.4 |
| **Maratonômetro & Compartilhamento** | RF-018 a RF-022 | RN-003, RN-004, RN-008 | Seções 5.1, 6.2, 6.4 |
| **Avaliações, Resenhas e Selos** | RF-023 a RF-026 | RN-002, RN-008 | Seções 5.1, 6.2, 6.4 |
| **Reações por Episódio Anti-Spoiler** | RF-027 a RF-030 | RN-002, RN-005 | Seções 5.1, 6.2, 6.5 |
| **Comunidade, Conquistas e Segurança** | RF-001 a RF-007, RF-031 a RF-040, RF-042 | RN-006, RN-008 | Seções 6.2, 6.3, 6.5 |

---

## 11. Fora de Escopo do MVP

- Aplicativos móveis nativos (iOS / Android) ou empacotamento em lojas.
- Hospedagem ou reprodução de vídeos/streaming dentro do Karu.
- Planos pagos, assinaturas VIP ou monetização via anúncios.
- Chat privado em tempo real ou salas de *watch party* sincronizadas.
- Recomendações por modelos proprietários de Inteligência Artificial.
- Importação automática de histórico de plataformas externas.
