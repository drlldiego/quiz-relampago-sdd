# Quiz Relâmpago Constitution

## Core Principles

### I. Simplicidade sem Build

- A aplicação MUST ser escrita em HTML, CSS e JavaScript nativos (ES modules), executáveis
  diretamente no browser sem passo de compilação, transpilação ou bundling.
- É PROIBIDO introduzir frameworks de UI (React, Vue, etc.), pré-processadores (Sass, TypeScript)
  ou ferramentas de build (Vite, Webpack, etc.) no código entregue.
- Dependências de runtime de terceiros MUST ser evitadas; qualquer exceção exige justificação
  escrita no `plan.md` (problema, alternativa nativa considerada, custo).
- Entre duas soluções válidas, MUST escolher-se a com menos ficheiros, menos abstrações e menos
  código (YAGNI).

**Racional**: sem build não há toolchain para manter, o código servido é o código escrito e
qualquer pessoa consegue abrir, ler e depurar o projeto.

### II. Estática e Pronta para Netlify

- A aplicação MUST funcionar como site 100% estático: sem servidor aplicacional, sem base de
  dados e sem funções serverless.
- O deploy MUST consistir em publicar a pasta do site tal como está no repositório (publish
  directory), sem comando de build.
- Estado persistente (p. ex. pontuações, preferências) MUST ficar no cliente (`localStorage`);
  dados de conteúdo (perguntas) MUST ser ficheiros estáticos (JSON ou módulos JS).
- Todos os caminhos de recursos MUST ser relativos ou de raiz, funcionando tanto em Netlify como
  num servidor estático local.

**Racional**: alojamento gratuito, deploy trivial e zero superfície de ataque do lado servidor.

### III. Responsiva (Mobile-First)

- O layout MUST ser desenhado primeiro para ecrãs a partir de 320px de largura e escalar para
  tablet e desktop com media queries ou layouts fluidos (flexbox/grid).
- MUST incluir `<meta name="viewport" content="width=device-width, initial-scale=1">` e não
  pode existir scroll horizontal em nenhuma largura entre 320px e 1920px.
- Alvos de toque MUST ter no mínimo 44×44 px CSS.
- O texto MUST usar unidades relativas (`rem`/`em`) e permanecer legível com zoom a 200%.

**Racional**: um quiz rápido é jogado sobretudo no telemóvel; mobile-first evita retrofit.

### IV. Acessível por Omissão

- A aplicação MUST cumprir WCAG 2.2 nível AA.
- MUST usar HTML semântico (`button`, `main`, `fieldset`/`legend`, etc.) em vez de `div`s
  clicáveis; ARIA apenas quando não existir elemento nativo equivalente.
- Todo o fluxo do quiz MUST ser operável apenas com teclado, com foco visível e ordem de foco
  lógica; mudanças de ecrã MUST mover o foco para o conteúdo novo.
- Feedback dinâmico (certo/errado, tempo restante, pontuação) MUST ser anunciado a leitores de
  ecrã (p. ex. `aria-live`) e nunca depender apenas de cor.
- Contraste MUST ser ≥ 4.5:1 para texto normal e ≥ 3:1 para texto grande e componentes de UI.
- Animações MUST respeitar `prefers-reduced-motion`; temporizadores MUST permitir ser
  desativados ou estendidos quando isso não invalidar a mecânica (WCAG 2.2.1), ou a limitação
  MUST ser documentada na spec.

**Racional**: acessibilidade incorporada desde o início custa pouco; acrescentada no fim custa
muito.

## Restrições Técnicas

- Stack: HTML5, CSS3 (custom properties permitidas), JavaScript ES2020+ em ES modules nativos.
- Compatibilidade: as duas últimas versões estáveis de Chrome, Firefox, Safari e Edge, incluindo
  Safari iOS e Chrome Android.
- Estrutura: ponto de entrada `index.html` na raiz da pasta publicada; CSS e JS em ficheiros
  separados (sem estilos/scripts inline extensos).
- Lógica de domínio (pontuação, sequência de perguntas, temporizador) MUST estar em módulos sem
  acesso ao DOM, para poder ser testada isoladamente.
- Desempenho: peso total da página inicial (HTML+CSS+JS, sem imagens) SHOULD ficar abaixo de
  100 KB não comprimido.
- Segurança: conteúdo dinâmico MUST ser inserido com `textContent` ou criação de nós, nunca com
  `innerHTML` a partir de dados.

## Fluxo de Desenvolvimento e Quality Gates

- Cada funcionalidade segue o fluxo Spec Kit: `specify` → (`clarify`) → `plan` → `tasks` →
  `implement`. O `plan.md` MUST incluir uma verificação explícita de conformidade com esta
  constituição.
- Testes da lógica de domínio SHOULD usar o runner nativo do Node (`node --test`), sem
  dependências npm; ferramentas de desenvolvimento nunca podem tornar-se requisito de deploy.
- Antes de concluir uma funcionalidade MUST verificar-se:
  - funcionamento servindo a pasta com um servidor estático local (sem build);
  - layout a 320px, 768px e 1280px sem scroll horizontal;
  - fluxo completo apenas com teclado;
  - ausência de erros na consola e de violações críticas num verificador de acessibilidade
    (p. ex. Lighthouse ou axe).

## Governance

- Esta constituição prevalece sobre outras práticas e preferências do projeto. Violações
  detetadas em `plan.md`, `tasks.md` ou código MUST ser corrigidas ou justificadas na secção de
  complexidade do plano.
- Emendas são feitas via `/speckit-constitution`, com descrição da alteração, motivo e impacto
  nos artefactos existentes.
- Versionamento semântico:
  - MAJOR: remoção ou redefinição incompatível de um princípio;
  - MINOR: novo princípio/secção ou expansão material de regras;
  - PATCH: clarificações e correções de redação.
- Revisão de conformidade: `/speckit-analyze` e a revisão de cada alteração MUST confirmar o
  cumprimento dos princípios I–IV.

**Version**: 1.0.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
