# template-frontend-v1

Template de frontend para ser copiado como base de outros projetos: tudo o que entra aqui é herdado por eles.

**Stack:** Vue 3, TypeScript, Vite, Tailwind CSS v4, shadcn-vue, Pinia, VueUse, Axios, Lenis, Biome. Gerenciador de pacotes: **Bun**.

```bash
bun run dev        # development server
bun run lint       # Biome check
bun run lint:fix   # Biome safe fixes
bun run build      # type check and production build
```

## Regras do projeto: `docs/RULER.md`

O `docs/RULER.md` é o **guia e a fonte da verdade** deste projeto. Siga-o em qualquer tarefa.

- Ele precisa estar no seu contexto **antes** de analisar, planejar ou escrever código.
- A importação abaixo o carrega automaticamente. Se o conteúdo **não** estiver no seu contexto, leia o arquivo. Se já estiver, não leia de novo.

@docs/RULER.md

### Em caso de conflito

- Entre o `RULER.md` e suas preferências, vence o `RULER.md`.
- Se um pedido contrariar o `RULER.md`, avise o desenvolvedor e pergunte antes de seguir.
- Se o `RULER.md` estiver desatualizado em relação ao código, aponte a divergência. Não a ignore e não altere as regras sem autorização.

## Problemas conhecidos: `docs/LESSONS.md`

- **Antes** de implementar ou depurar uma parte do projeto, leia em `docs/LESSONS.md` as entradas relacionadas a ela.
- **Depois** de resolver um problema relevante, registre-o no formato definido no próprio arquivo. Critérios na seção 13 do `RULER.md`.
- Problema encontrado e não resolvido também é registrado, com status `Pendente`.
- Ao resolver um `Pendente` ou perceber uma entrada desatualizada, atualize-a em vez de criar outra.
