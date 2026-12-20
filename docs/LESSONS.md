# Lições aprendidas

Problemas relevantes já encontrados e como foram resolvidos. Leia antes de implementar algo relacionado.

Formato de cada entrada (mais recente no topo):

```md
## Título curto do problema

- **Status:** Resolvido | Pendente
- **Descrição:** o que aconteceu e por quê.
- **Resolução:** o que fazer.
```

---

## Campo da ficha editável na UI, mas sem coluna no banco

- **Status:** Resolvido
- **Descrição:** "Equipado" (armas) não era salvo: a tela editava `equippedWeapons`, mas a tabela `characters` não tinha coluna e o service recriava espaços vazios a cada leitura. Sem erro, só perda silenciosa de dados.
- **Resolução:** ao criar um campo editável, confirme que ele existe em `supabase/migrations`, em `database.types.ts` e nos dois sentidos do service (`toCharacter` e `toCharacterRow`). Armas ficam em `equipped_weapons jsonb`, validado em `toEquippedWeapons`. A migration precisa ser aplicada no Supabase.
## Biome rejeita line endings do template no Windows

- **Status:** Resolvido
- **Descrição:** o template usa arquivos CRLF, mas o formatter do Biome assumia LF e fazia o `bun run lint` falhar mesmo sem mudanças semânticas.
- **Resolução:** definir `"lineEnding": "crlf"` em `biome.json` para manter a convenção existente do repositório. Arquivos criados ou regravados por ferramentas (`bun add` no `package.json`, geradores de tipos, agentes) voltam com LF e quebram o lint de novo: rode `bunx biome check --write <arquivo>` só nos arquivos afetados, em vez de `lint:fix` no projeto todo.

## Biome não reinclui pasta depois de ignorar o diretório pai

- **Status:** Resolvido
- **Descrição:** `"!src/components/ui"` seguido de `"src/components/ui/typography/**"` continuava ignorando a subpasta, sem aviso.
- **Resolução:** usar `"!src/components/ui/*"` e depois `"src/components/ui/<name>"`. Conferir se a contagem de arquivos do `bun run lint` aumentou.

## Lenis rola a página atrás de modais

- **Status:** Resolvido
- **Descrição:** o Reka UI trava o scroll com `overflow: hidden` no `body`, mas o Lenis ignora a trava e rola o fundo com o dialog aberto.
- **Resolução:** opção `prevent` em `src/boot/lenis.boot.ts`. Não remova; `allowNestedScroll` mantém o scroll interno dos overlays.

## Biome marca como não usado o que só aparece no `<template>`

- **Status:** Resolvido
- **Descrição:** sem suporte completo a Vue, um autofix pode apagar imports de componentes.
- **Resolução:** manter `html.experimentalFullSupportEnabled: true` no `biome.json`. Por ser experimental, revise o diff depois de `lint:fix`.

## Override do Biome substitui as opções de `noRestrictedImports`

- **Status:** Resolvido
- **Descrição:** o bloco de cada camada em `overrides` não herda os padrões globais (`@/` e `../`).
- **Resolução:** ao criar ou alterar um override, repetir os padrões globais dentro dele.

## Build falha em `CarouselContent.vue` (TS6133)

- **Status:** Resolvido
- **Descrição:** o arquivo do registry do shadcn-vue usa `ref="carouselRef"` e o `vue-tsc`, com `noUnusedLocals`, acusa `carouselRef` como não usado, o que quebra o `bun run build`.
- **Resolução:** trocar por uma função de ref. `shadcn-vue add --overwrite` desfaz a correção: reaplicar nesse caso.

```vue
<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'

const { carouselRef, orientation } = useCarousel()

function setCarouselRef(element: Element | ComponentPublicInstance | null): void {
  carouselRef.value = element instanceof HTMLElement ? element : undefined
}
</script>

<template>
  <div :ref="setCarouselRef">
</template>
```

## CSS de demonstração do Vite conflita com o tema

- **Status:** Resolvido
- **Descrição:** os estilos do starter venciam as classes do Tailwind, centralizavam o texto, misturavam tema claro e escuro e impediam a fonte Inter de ser aplicada.
- **Resolução:** `src/style.css` mantém só tokens, base e tipografia. O modo escuro depende da classe `.dark` no `html`; não siga `prefers-color-scheme` em CSS solto.

## `cn()` remove tokens de tipografia com prefixo `text-`

- **Status:** Resolvido (regra de nomenclatura)
- **Descrição:** `cn('text-title-sm', 'text-muted-foreground')` retorna só `text-muted-foreground`, porque o nome customizado é tratado como cor.
- **Resolução:** criar com `@utility` e sem o prefixo (`title-sm`, `body-sm`).

## Alias `@types` quebra o build (TS6137)

- **Status:** Resolvido (regra de nomenclatura)
- **Descrição:** o TypeScript reserva `@types/...` para pacotes de declaração.
- **Resolução:** usar o alias `@typings` para `src/types/`.

## `shadcn-vue add --all` não instala todas as dependências

- **Status:** Resolvido
- **Descrição:** `chart` e `calendar` importam pacotes que o CLI não adicionou ao `package.json`.
- **Resolução:** `bun add @unovis/vue @unovis/ts @internationalized/date`. Depois de adicionar componentes, rodar `bun run build`.

## Tailwind e alias `@` ausentes no Vite

- **Status:** Resolvido
- **Descrição:** o `vite.config.ts` não tinha o plugin `@tailwindcss/vite` nem o alias `@`; os componentes não eram estilizados nem resolvidos.
- **Resolução:** registrar `tailwindcss()` em `plugins`. Os aliases ficam em `tsconfig.paths.json`, lidos pelo Vite com `resolve.tsconfigPaths: true`; não os duplique em `resolve.alias`.
