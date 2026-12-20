# template-frontend-v1

Base para novos projetos de frontend, com componentes, estrutura de pastas, ferramentas e regras já configurados.

## Stack

Vue 3 · TypeScript · Vite · Tailwind CSS v4 · shadcn-vue (todos os componentes) · Pinia · VueUse · Axios · Lenis · Biome

## Requisitos

- [Bun](https://bun.sh)
- Node.js `^20.19.0` ou `>=22.12.0`

## Criar um projeto a partir do template

```bash
git clone <url-ou-caminho-do-template> my-project && cd my-project && rm -rf .git && git init
bun install
cp .env.example .env.local
bun run dev
```

Depois, ajuste:

- [ ] `name` em `package.json`
- [ ] `<title>`, `lang` e o favicon em `index.html` / `public/favicon.svg`
- [ ] Título e descrição em `CLAUDE.md` e neste `README.md`
- [ ] Cores e fontes em `src/style.css`
- [ ] A tela inicial em `src/pages/home/` e `src/sections/home/`
- [ ] Componentes e dependências que o projeto não vai usar (ex.: `chart`, `code-block`)

## Comandos

| Comando | O que faz |
| --- | --- |
| `bun run dev` | servidor de desenvolvimento |
| `bun run build` | checagem de tipos e build de produção |
| `bun run preview` | serve o build localmente |
| `bun run lint` | verifica lint, formatação e imports |
| `bun run lint:fix` | aplica as correções seguras |

## Estrutura

```
src/
├── assets/       # images, fonts
├── boot/         # global libs setup
├── components/   # reusable components (ui/ = base components)
├── composables/  # UI logic
├── constants/    # fixed values
├── layout/       # page shells
├── lib/          # shadcn-vue support
├── pages/        # screens
├── router/       # routes
├── sections/     # blocks that compose each screen
├── services/     # API and business rules
├── stores/       # Pinia state
└── utils/        # pure functions
```

Fluxo: `page → section → component`, com a lógica em `composable → service / store`.

Cada pasta tem seu alias (`@services`, `@components`, ...), definido em `tsconfig.paths.json`.

## Tipografia

```vue
<script setup lang="ts">
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
</script>

<template>
  <TypographyTitle as="h1" size="xl">Title</TypographyTitle>
  <TypographySubtitle size="lg">Subtitle</TypographySubtitle>
  <TypographyText size="sm" tone="muted">Text</TypographyText>
</template>
```

| Componente | Tamanhos | Utilitários equivalentes |
| --- | --- | --- |
| `TypographyTitle` | `xl` `lg` `md` `sm` | `title-*` |
| `TypographySubtitle` | `lg` `md` `sm` | `subtitle-*` |
| `TypographyText` | `lg` `md` `sm` `caption` | `body-*`, `caption` |

## Responsividade

A fonte raiz cresce com a tela, e tudo o que está em `rem` (texto, espaçamento, altura de botões) cresce junto:

| Largura | `1rem` |
| --- | --- |
| até 1280px | 16px |
| 1920px | 18px |
| 2560px ou mais | 20px |

A base não fica abaixo de 16px para evitar o zoom automático do iOS em inputs. Em telas pequenas, os títulos reduzem por breakpoint.

## Tema escuro

Os tokens escuros já existem e são ativados pela classe `dark` no `html`. O template não tem botão de troca; o `useDark` do VueUse resolve quando for necessário.

## Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `VITE_API_BASE_URL` | URL base do Axios |

Variáveis `VITE_*` vão para o navegador: nunca coloque segredo nelas.

## Componentes shadcn-vue

```bash
bunx --bun shadcn-vue@latest add <component>
```

Evite `--overwrite`: ele apaga alterações locais, como a correção do `carousel` descrita em `docs/LESSONS.md`.

## Documentação

- [`docs/RULER.md`](docs/RULER.md): regras e padrões do projeto
- [`docs/LESSONS.md`](docs/LESSONS.md): problemas conhecidos e soluções
- [`CLAUDE.md`](CLAUDE.md): instruções para agentes de IA
