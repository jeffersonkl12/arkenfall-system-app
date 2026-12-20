# Regras do projeto

Documento obrigatório para qualquer agente ou desenvolvedor antes de escrever código.
Este projeto é um **template** copiado para outros projetos: tudo o que entra aqui é herdado por eles.

## 0. Regras inegociáveis

1. **Simplicidade e legibilidade vêm primeiro.** Em conflito entre regras, vence o código mais fácil de entender e manter.
2. **Reutilize antes de criar** (código do projeto, libs instaladas, componentes, tokens).
3. **Código em inglês, conversa em português (pt-BR).** Arquivos, pastas, variáveis, tipos, funções, comentários, commits e mensagens de erro técnicas são em inglês.
4. **TypeScript de verdade.** Sem `any`.
5. **Componentes só renderizam.** Lógica fica em composables e services.
6. **Antes de implementar, leia [`LESSONS.md`](./LESSONS.md).** Ao resolver um problema relevante, registre lá.
7. **A tarefa só termina com `bun run lint` e `bun run build` passando.**

## 1. Stack

| Área | Tecnologia |
| --- | --- |
| Framework | Vue 3 (`<script setup lang="ts">`, Composition API) |
| Linguagem | TypeScript (`strict`) |
| Build | Vite |
| Pacotes | **Bun** (`bun add`, `bun run`, `bunx`). Não use npm, yarn ou pnpm |
| Lint e formatação | Biome (seção 14). Não adicione ESLint ou Prettier |
| HTTP | Axios, via a instância de `@boot/http.boot` |
| Scroll suave | Lenis (`lenis/vue`) |
| Estilo | Tailwind CSS v4 (sem `tailwind.config.js`; tokens em `src/style.css`) |
| Componentes base | shadcn-vue (estilo `new-york`) sobre Reka UI |
| Estado global | Pinia |
| Utilitários | VueUse |
| Ícones | `@lucide/vue` |
| Formulários | vee-validate + componentes `Field` |
| Toast | `vue-sonner` |
| Gráficos / código / carrossel / datas | Unovis, Shiki, Embla, `@internationalized/date` |

A fonte da verdade é o `package.json`. `vue-router` **ainda não está instalado**: ao precisar de rotas, instale-o em vez de criar roteamento próprio.

## 2. Princípios de código

### Código limpo

- Nomes que dizem a intenção: `activeUsers`, não `data2`.
- Funções pequenas, com uma única tarefa.
- Retorno antecipado em vez de `if` aninhado.
- Sem números ou strings mágicas: use `constants/`.
- Comentário explica o **porquê**, nunca repete o que o código faz.
- Sem código morto, comentado ou "para usar depois".

### Simples antes de esperto

- Não otimize sem problema medido. Ganho pequeno de performance não justifica código mais difícil.
- Não crie abstração, opção ou camada para um cenário hipotético.

```ts
// Bad: clever and hard to read
const total = items.reduce((a, { p, q, off }) => (off ? a : a + p * q), 0)

// Good
const availableItems = items.filter((item) => !item.isOutOfStock)
const total = availableItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
```

### Sem repetição

Se a mesma **regra** aparece de novo, extraia (função, composable ou componente). Trechos apenas parecidos, mas que mudam por motivos diferentes, não devem ser unificados à força.

### SOLID, aplicado a este projeto

| Princípio | Na prática |
| --- | --- |
| **S** — responsabilidade única | Componente renderiza, composable orquestra, service acessa dados |
| **O** — aberto/fechado | Estenda com props, slots e variantes em vez de acumular `if` |
| **L** — substituição | Quem implementa uma interface cumpre o contrato inteiro |
| **I** — segregação | Props e interfaces pequenas; não passe objetos gigantes para usar um campo |
| **D** — inversão de dependência | Abstraia por interface quando houver (ou for provável) mais de uma implementação |

SOLID serve à manutenção. **Não crie interface, classe ou fábrica só para "cumprir SOLID".** Função simples é a escolha padrão.

## 3. Antes de escrever código

Procure nesta ordem e pare no primeiro que resolver:

1. Já existe no projeto? (`composables/`, `utils/`, `services/`, `components/`)
2. Uma lib instalada resolve? Confira primeiro o **VueUse** (storage, eventos, debounce, media query, async state, clipboard etc.).
3. Combinar libs instaladas resolve?
4. Existe solução no ecossistema Vue/Vite? (plugin oficial ou consolidado)
5. Só então escreva código próprio.

Em dúvida sobre uma API, **consulte a documentação oficial**. Não invente.

## 4. TypeScript

- **`any` é proibido.**
- **`unknown` só na fronteira** (erro de `catch`, dado externo), seguido imediatamente de uma verificação de tipo. Nunca o propague pelo código.
- Não use `as`, `!`, `@ts-ignore` ou `@ts-expect-error` para silenciar erro. Corrija o tipo.
- Tipe props, emits, parâmetros e retornos de services. Deixe a inferência trabalhar no resto.
- `interface` para formato de objeto; `type` para uniões e composições.
- Importe tipos com `import type`.
- **`enum`, `namespace` e parameter properties não compilam** (`erasableSyntaxOnly`). Use união ou objeto `as const`:

```ts
export const USER_ROLE = { admin: 'admin', member: 'member' } as const
export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]
```

## 5. Estrutura de pastas

```
src/
├── assets/         # images, fonts
├── boot/           # global libs setup (section 11)
├── components/     # reusable components, grouped by domain
│   ├── ui/         # shadcn-vue base components
│   └── user/       # domain components
├── composables/    # UI logic orchestration
├── constants/      # fixed values
├── layout/         # page shells (header, sidebar, footer)
├── lib/            # shadcn-vue support (do not add domain code)
├── pages/          # screens: compose sections
├── router/         # routes
├── sections/       # page sections, grouped by page
├── services/       # API and business rules
├── stores/         # Pinia shared state
├── types/          # shared types (create when needed)
└── utils/          # pure, generic functions
```

`pages/` são as telas; `sections/` são os blocos que compõem cada tela.

- Cada pasta guarda um só tipo de responsabilidade.
- Crie subpasta por domínio quando houver arquivos de domínios diferentes misturados (`sections/user/`, `components/user/`).
- Evite aninhamento profundo: no máximo dois níveis abaixo da pasta principal.
- Não crie pasta vazia ou com um único arquivo sem expectativa real de crescer. Exceção: as pastas por domínio em `components/` e `sections/`.

## 6. Nomes e sufixos

Todo arquivo informa seu domínio pelo sufixo.

| Tipo | Arquivo | Exporta |
| --- | --- | --- |
| Página | `UserList.page.vue` | componente |
| Seção | `UserGrid.section.vue` | componente |
| Layout | `AppDefault.layout.vue` | componente |
| Componente | `UserCard.component.vue` | componente |
| Composable | `user-list.composable.ts` | `useUserList` |
| Service | `user.service.ts` | `fetchUsers`, ... |
| Store | `user.store.ts` | `useUserStore` |
| Tipos | `user.types.ts` | `User`, ... |
| Constantes | `user.constants.ts` | `USER_ROLE`, ... |
| Utils | `date.utils.ts` | `formatDate`, ... |
| Rotas | `user.routes.ts` | `userRoutes` |
| Boot | `pinia.boot.ts` | `bootPinia` |

- Arquivos `.vue`: `PascalCase.sufixo.vue`. Arquivos `.ts`: `kebab-case.sufixo.ts`.
- Em `.vue`, o nome antes do sufixo tem **duas palavras ou mais** (`UserList`, não `Users`), como recomenda o guia de estilo do Vue.
- Exceções: `index.ts`, `main.ts`, `App.vue`, `lib/utils.ts` e tudo em `components/ui/` (segue o padrão do shadcn-vue).

## 7. Imports e aliases

Use o alias da pasta. Sem caminhos para a pasta pai (`../`) e sem `@/`.

```ts
// Bad
import { fetchUsers } from '../../services/user.service'
import { fetchUsers } from '@/services/user.service'

// Good
import { fetchUsers } from '@services/user.service'
```

Configurados: `@assets`, `@boot`, `@components`, `@composables`, `@constants`, `@layout`, `@lib`, `@pages`, `@router`, `@sections`, `@services`, `@stores`, `@typings`, `@utils`.

- Tipos ficam em `src/types/` e são importados por `@typings`. `@types/...` é reservado pelo TypeScript e quebra o build (erro TS6137).
- Import `./` é aceitável entre arquivos da mesma pasta.
- Sempre com caminho do arquivo: `@boot/index`, não `@boot`.
- `@/` continua configurado porque o código gerado pelo shadcn-vue depende dele. Não o remova.

**Os aliases ficam só em `tsconfig.paths.json`.** TypeScript e Vite leem dali. Para criar um alias novo, adicione uma linha nesse arquivo:

```jsonc
"@directives/*": ["./src/directives/*"]
```

## 8. Camadas e responsabilidades

```
page → section → component
          ↓
      composable → service / store / utils
```

| Camada | Faz | Não faz |
| --- | --- | --- |
| **Component** | Recebe props, emite eventos, renderiza. Pode ter estado puramente visual (aberto/fechado) | Chamar API, service ou store; conter regra de negócio |
| **Section** (`sections/`) | Chama composables e liga os dados aos componentes | Implementar regra de negócio |
| **Page** | Monta o layout com seções | Ter lógica |
| **Composable** | Orquestra service + store + utils e expõe estado e ações para a UI | Manipular marcação; fazer requisição diretamente |
| **Service** | Acesso a API e regras de negócio em TypeScript puro | Importar Vue, store ou componente |
| **Store** | Guarda estado compartilhado entre telas | Guardar estado que só um lugar usa |
| **Utils** | Funções puras e genéricas | Conhecer o domínio ou ter efeito colateral |

### Exemplo completo

```ts
// src/services/user.service.ts
import { http } from '@boot/http.boot'
import type { User } from '@typings/user.types'

export async function fetchUsers(): Promise<User[]> {
  const { data } = await http.get<User[]>('/users')
  return data
}
```

```ts
// src/composables/user-list.composable.ts
import { fetchUsers } from '@services/user.service'
import type { User } from '@typings/user.types'
import { useAsyncState } from '@vueuse/core'

export function useUserList() {
  const initialUsers: User[] = []
  const { state: users, isLoading, error } = useAsyncState(fetchUsers, initialUsers)

  return { users, isLoading, error }
}
```

```vue
<!-- src/components/user/UserCard.component.vue: dumb component -->
<script setup lang="ts">
import { Button } from '@components/ui/button'
import { Card, CardFooter, CardHeader, CardTitle } from '@components/ui/card'
import type { User } from '@typings/user.types'

defineProps<{ user: User }>()
const emit = defineEmits<{ select: [userId: string] }>()
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>{{ user.name }}</CardTitle>
    </CardHeader>
    <CardFooter>
      <Button variant="outline" @click="emit('select', user.id)">View profile</Button>
    </CardFooter>
  </Card>
</template>
```

```vue
<!-- src/sections/user/UserGrid.section.vue: connects logic to UI -->
<script setup lang="ts">
import { Alert, AlertTitle } from '@components/ui/alert'
import { Skeleton } from '@components/ui/skeleton'
import UserCard from '@components/user/UserCard.component.vue'
import { useUserList } from '@composables/user-list.composable'

const { users, isLoading, error } = useUserList()

function openProfile(userId: string): void {
  window.location.assign(`/users/${userId}`) // replace with router.push once vue-router exists
}
</script>

<template>
  <Skeleton v-if="isLoading" class="h-32" />
  <Alert v-else-if="error" variant="destructive">
    <AlertTitle>Could not load users.</AlertTitle>
  </Alert>
  <section v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
    <UserCard v-for="user in users" :key="user.id" :user="user" @select="openProfile" />
  </section>
</template>
```

Toda tela que carrega dados trata os estados de **carregando**, **erro** e **vazio** (`Empty`).

## 9. Componentes

Ordem de decisão ao precisar de UI:

1. Já existe um componente no projeto? Reutilize, ajustando por prop, slot ou variante.
2. Existe no `components/ui/`? Componha com ele.
3. Existe no registry do shadcn-vue? `bunx --bun shadcn-vue@latest add <name>`.
4. Não existe: crie um componente de domínio **montado com os componentes base**.

Regras:

- **Nunca crie botão, input, select, modal etc. do zero.** Use o do shadcn-vue e personalize.
- Componha peças pequenas. Componente grande, com muitas props booleanas, deve ser dividido.
- Para um novo visual recorrente em um componente base, adicione uma **variante** (`cva`) em vez de repetir classes.
- Componente **base** novo segue o padrão shadcn-vue: `components/ui/<name>/` com `Name.vue` e `index.ts`, usando `cn()` e `cva`. Use a skill `shadcn-vue`.
- Evite alterar arquivos de `components/ui/` sem necessidade: `add --overwrite` apaga a mudança. Quando alterar, registre em `LESSONS.md`.
- Formulários: `FieldGroup` + `Field` com vee-validate. Não use o componente legado `Form`.

## 10. Estilo

### Tailwind sempre

- Componentes são estilizados **só com Tailwind**. Sem `<style>`, CSS ou SCSS em componente.
- CSS puro fica em `src/style.css`, apenas para tokens, temas e utilitários compartilhados.
- Classes condicionais com `cn()`. Espaçamento entre filhos com `gap-*` (não `space-x/y-*`). Largura igual à altura: `size-*`.

### Tokens, não valores soltos

- Antes de criar um token, veja se já existe.
- Cor, fonte, tamanho de texto, peso, raio e sombra **sempre** por token. Cores semânticas (`bg-primary`, `text-muted-foreground`), nunca `bg-blue-500` ou hex.

```html
<!-- Bad -->
<h2 class="text-[23px] text-[#333] rounded-[7px]">
<!-- Good -->
<h2 class="title-sm text-foreground rounded-md">
```

Cor nova é declarada em `:root`, em `.dark` e exposta no `@theme inline`.

### Tipografia

**Todo título, subtítulo e texto usa os componentes de `@components/ui/typography`.** Não monte tipografia com `text-*` e `font-*` soltos.

| Componente | `size` (padrão em negrito) | Tag padrão | Extra |
| --- | --- | --- | --- |
| `TypographyTitle` | `xl`, **`lg`**, `md`, `sm` | `h2` | |
| `TypographySubtitle` | `lg`, **`md`**, `sm` | `p` | cor secundária |
| `TypographyText` | `lg`, **`md`**, `sm`, `caption` | `p` | `tone`: **`default`**, `muted`, `destructive` |

```vue
<TypographyTitle as="h1" size="xl">Dashboard</TypographyTitle>
<TypographyText size="sm" tone="muted">Updated today</TypographyText>
```

- `size` é o visual; `as` é a semântica. Escolha a tag pela hierarquia da página (um único `h1`).
- Para aplicar o mesmo estilo em outro elemento, use o utilitário: `title-lg`, `subtitle-md`, `body-sm`, `caption`.
- Estilo novo: crie o `@utility` em `src/style.css` e a variante em `typography/index.ts`.

> **Não use o prefixo `text-` nesses nomes.** O `cn()` confunde `text-title-sm` com uma cor e o **remove em silêncio** ao combinar com `text-muted-foreground`.

### Unidades

- A fonte raiz é fluida (`src/style.css`): `1rem` vale 16px até 1280px de largura e chega a 20px em telas muito grandes. Tudo em `rem` escala junto. Não defina `font-size` em `html` ou `body` em outro lugar.
- Use a escala do Tailwind para espaçamento (`p-4` = `1rem`).
- Valor arbitrário só em espaçamento ou dimensão sem equivalente na escala, e **em `rem`**: `max-w-[45rem]`.
- **`px` não é usado**, exceto em breakpoint customizado. Os utilitários nativos de borda (`border`) são aceitos. O lint não detecta `px`: a responsabilidade é de quem escreve.

### Responsividade

- Todo componente nasce responsivo, em **mobile-first**: estilo base para telas pequenas, `sm:`, `md:`, `lg:`, `xl:` para as maiores.
- Prefira larguras fluidas (`w-full`, `max-w-*`, `flex`, `grid`) a larguras fixas.

## 11. Libs globais (`boot/`)

Toda lib que vale para o projeto inteiro tem um arquivo próprio em `src/boot/`. O `index.ts` define a ordem de inicialização e o `main.ts` apenas o chama.

| Arquivo | Lib | Observação |
| --- | --- | --- |
| `pinia.boot.ts` | Pinia | plugin Vue |
| `lenis.boot.ts` | Lenis | plugin Vue; `<VueLenis root>` fica em `App.vue` |
| `http.boot.ts` | Axios | exporta `http`; URL base em `VITE_API_BASE_URL` (veja `.env.example`) |

Para adicionar uma lib que é plugin Vue (ex.: router):

```ts
// src/boot/router.boot.ts
export function bootRouter(app: App): void {
  app.use(router)
}

// src/boot/index.ts: add it to the list, respecting dependencies
const bootSteps = [bootPinia, bootLenis, bootRouter]
```

- Não configure lib global em `main.ts`, componente ou composable.
- Lib que não é plugin Vue: o arquivo de boot cria e exporta a instância configurada; services a importam dali. Se a UI precisar dela, exponha com `app.provide` e uma `InjectionKey` tipada.
- Variável de ambiente nova: declare em `src/env.d.ts` e em `.env.example`. Nunca coloque segredo em variável `VITE_*`, pois ela vai para o navegador.
- Interceptors de autenticação e tratamento global de erro entram em `http.boot.ts`.

## 12. Padrões de projeto

Use quando resolverem um problema **real e atual**, ou um crescimento muito provável.

| Padrão | Use quando |
| --- | --- |
| **Facade** | Esconder uma lib ou fluxo complexo atrás de funções simples |
| **Adapter** | Converter o formato de uma API para o tipo do projeto |
| **Proxy** | Acrescentar cache, log ou autenticação sem mudar quem chama |
| **Strategy** | Um `if/switch` por tipo que cresce a cada nova opção |

```ts
// Strategy without classes: adding a method does not touch the caller
const shippingCost: Record<ShippingMethod, (weight: number) => number> = {
  standard: (weight) => weight * STANDARD_RATE,
  express: (weight) => weight * EXPRESS_RATE,
}
```

Na dúvida, não use o padrão.

## 13. Registro de problemas (`LESSONS.md`)

**Leia antes** de implementar algo relacionado. **Registre depois** de resolver um problema que:

- custou investigação, ou
- pode se repetir, ou
- veio de comportamento inesperado de lib, build ou configuração.

Não registre erro de digitação ou correção óbvia. Se não puder editar o arquivo, peça ao desenvolvedor que registre. Use o formato definido no próprio arquivo.

## 14. Biome

```bash
bun run lint       # check lint, formatting and import order
bun run lint:fix   # apply safe fixes
```

**O lint barra:** `any`, `!`, `@ts-ignore`, `enum`, `@/` e `../`, cor crua do Tailwind, valor arbitrário fora de espaçamento/layout, classes conflitantes e violações de camada (componente importando service ou store; service importando Vue; composable fazendo requisição).

**O lint não barra** (revise você mesmo): sufixo e pasta do arquivo, código em inglês, uso de `as` e `unknown`, `px`, responsividade e reuso.

- `components/ui/` e `lib/` ficam fora do Biome, para o código do shadcn-vue continuar comparável com o registry. Exceção: `components/ui/typography/`, que é código próprio. Ao criar um componente base, inclua a pasta dele em `files.includes` no `biome.json`.
- Não use `// biome-ignore` para passar no lint. Se uma exceção for legítima, explique o motivo no próprio comentário.

## 15. Checklist antes de entregar

- [ ] Procurei código, componente, token e lib existentes
- [ ] Código em inglês, com sufixo e pasta corretos
- [ ] Sem `any` e sem tipagem burlada
- [ ] Lógica fora dos componentes
- [ ] Só Tailwind e tokens; responsivo
- [ ] Imports por alias
- [ ] `bun run lint` e `bun run build` passam
- [ ] Problemas relevantes registrados em `LESSONS.md`
