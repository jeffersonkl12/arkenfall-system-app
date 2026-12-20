# Dados do sistema

O banco precisa somente guardar os dados usados atualmente pelo sistema:

1. sessões;
2. lugares;
3. NPCs;
4. fichas de personagens.

Não é necessário criar agora usuários, campanhas, facções, tramas, descobertas, histórico detalhado ou outras estruturas.

## Sessões

Cada sessão precisa guardar:

- título;
- descrição;
- situação: `active` ou `completed`;
- data de criação e atualização.

Regras:

- deve existir no máximo uma sessão ativa;
- ao criar uma nova sessão, a sessão ativa anterior passa para concluída;
- sessões concluídas continuam disponíveis na lista;
- editar uma sessão altera somente os dados dela;
- excluir uma sessão remove apenas a sessão.

## Lugares

Cada lugar precisa guardar:

- nome;
- região;
- descrição;
- situação: `Unvisited`, `In progress` ou `Explored`;
- URL da imagem, quando existir;
- data de criação e atualização.

Regras:

- um lugar pode ser criado, editado e excluído;
- o nome não precisa ser único, mas cada lugar precisa ter um identificador próprio;
- a busca deve conseguir procurar por nome e região.

## NPCs

Cada NPC precisa guardar:

- nome;
- função ou papel;
- local onde está;
- situação: `Ally`, `Neutral` ou `Threat`;
- resumo;
- URL da imagem, quando existir;
- data de criação e atualização.

Por enquanto, o local pode ser salvo como texto, porque a tela atual trabalha assim. Não é necessário relacionar o NPC a um registro de lugar ainda.

Regras:

- um NPC pode ser criado e consultado;
- cada NPC precisa ter um identificador próprio;
- o nome não deve ser usado como identificador;
- a busca deve conseguir procurar por nome, local e situação.

## Fichas de personagens

Cada ficha precisa guardar:

### Identidade

- nome do personagem;
- nome do jogador;
- povo;
- pátria;
- idade;
- herança;
- URL da imagem.

### Dados da ficha

- olhos;
- cabelo;
- ofício familiar;
- crença;
- anotações;
- traços;
- armas dominadas;
- proficiências com armas leves, pesadas e à distância;
- vestimenta;
- armadura;
- experiência total;
- experiência gasta;
- pontos de vida atuais;
- pontos de vida máximos.

### Inventário

O inventário pertence à ficha. Cada item precisa guardar:

- nome;
- espaços ocupados;
- durabilidade atual.

Não é necessário criar catálogo global de itens. Cada personagem pode ter seus próprios itens.

Regras:

- uma ficha pode ter vários itens;
- a soma dos espaços dos itens não pode passar de 18;
- a durabilidade deve ficar entre 1 e 6;
- os pontos de vida atuais não podem ser menores que zero nem maiores que os pontos máximos;
- a experiência restante é calculada pelo sistema: total menos gasto;
- os traços e os itens devem poder ser adicionados, editados e removidos sem alterar as outras fichas.

## Relação simples

```text
Sessões

Lugares

NPCs

Fichas
  └── Itens do inventário
```

No estado atual, essas quatro áreas podem ser independentes. A única relação necessária é entre uma ficha e seus itens de inventário.

## Buscas necessárias

O sistema precisa conseguir:

- listar, criar, editar e excluir sessões;
- listar, criar, editar e excluir lugares;
- listar e criar NPCs;
- listar e criar fichas;
- abrir uma ficha específica com seus dados, traços, armas e inventário;
- salvar alterações feitas em uma ficha;
- buscar lugares e NPCs por texto;
- identificar a sessão ativa sem depender de dados fixos no frontend.

O Supabase entra somente como o local onde esses dados serão persistidos. A estrutura deve permanecer simples e seguir exatamente essas quatro áreas.
