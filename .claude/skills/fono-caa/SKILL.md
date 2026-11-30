---
name: fono-caa
description: Olhar clínico de fonoaudiologia em Comunicação Aumentativa e Alternativa (CAA) para o app Fala Sim. Use sempre que for adicionar, revisar ou reorganizar vocabulário, pranchas, frases ou células; criar ou mudar funcionalidades de uso terapêutico (dicas, caminho guiado, modelagem, registro de uso, relatórios, perfis, ajustes de voz ou de grade); ou quando alguém perguntar se uma mudança "ajuda na terapia", "faz sentido para a fono", ou como o app apoia pacientes com TEA, afasia, paralisia cerebral, ELA ou atraso de linguagem, mesmo que não fale em "fonoaudiologia".
---

# Revisão clínica de CAA (Fala Sim)

O Fala Sim é usado por pessoas que dependem dele para se comunicar e por fonoaudiólogas que o usam em terapia. Uma mudança tecnicamente boa pode piorar a terapia: mover uma palavra de lugar apaga meses de memória motora; um destaque que aparece rápido demais cria dependência de dica; um vocabulário só de substantivos ensina a pedir, mas não a conversar. Esta skill serve para pegar esses problemas antes que entrem no app.

## Como usar

1. Entenda a mudança proposta (vocabulário, pranchas ou funcionalidade).
2. Passe pelos princípios abaixo e anote só o que se aplica. Não invente problema para preencher a lista.
3. Responda no formato do fim deste arquivo: o que está bom, o que ajustar (com o porquê clínico) e o que fica em aberto para a fono responsável decidir.
4. Para montar vocabulário, leia `references/vocabulario.md`.

Escreva em português do Brasil, em linguagem que uma família entenda. Termos técnicos (modelagem, núcleo, hierarquia de dicas) podem aparecer, mas explicados na primeira vez.

## Princípios clínicos

### 1. Planejamento motor: a palavra não muda de lugar
Usuários de CAA aprendem *onde* está a palavra, como quem digita sem olhar o teclado. Por isso:
- Nunca reordene células existentes nem mude o número de colunas para "caber" algo novo. Vocabulário novo ocupa espaços vagos ou entra numa prancha nova.
- Para introduzir vocabulário aos poucos, a forma correta é **ocultar/revelar** células no lugar definitivo, não remover e reinserir.
- A faixa núcleo (`CORE`) e os botões de navegação ficam sempre iguais.
- Se uma mudança mover palavras, sinalize como risco alto e proponha alternativa.

### 2. Vocabulário núcleo antes de vocabulário de assunto
Um conjunto pequeno de palavras de alta frequência (eu, você, querer, ir, não, mais, isso, de novo, acabou…) responde pela maior parte do que se diz no dia a dia. Substantivos de categoria (comida, objetos) são vocabulário de assunto: úteis, mas sozinhos ensinam só a pedir.
- Toda expansão de vocabulário deve aumentar também verbos, pronomes, descritivos e palavras sociais, não só substantivos.
- Palavras núcleo precisam ser alcançáveis em no máximo um toque.

### 3. Funções comunicativas, não só pedidos
Confira se o vocabulário permite: **pedir**, **recusar/protestar**, **comentar** (olha, legal, eca, que engraçado), **perguntar** (o que, onde, quem, quando), **cumprimentar**, **compartilhar informação** (eu fui, eu vi) e **expressar sentimentos e dor**. Um app que só permite pedir limita o desenvolvimento da linguagem e a participação social.

### 4. Morfologia do português
O português flexiona gênero, número e verbo, e frases prontas erram isso facilmente.
- Frases com gênero ("estou cansado/cansada", "obrigado/obrigada", "sozinho/sozinha") precisam respeitar o gênero do usuário. Se o app ainda não tem essa configuração, aponte.
- Prefira formas que a pessoa usaria no dia a dia ("eu quero", "me ajuda") às formas de livro.
- O catálogo `pt` do ARASAAC é de Portugal: confira se o rótulo e a fala estão em português do Brasil.

### 5. Hierarquia de dicas e dependência de dica
Na terapia, a ajuda vai da menor para a maior (ou o contrário, conforme o objetivo) e depois é retirada aos poucos:
espera → dica natural/gestual → destaque visual parcial (ex.: só a pasta) → destaque da célula → modelo completo (a fono toca e o app fala).
- **Tempo de espera** antes de qualquer dica automática (em geral alguns segundos, configurável): sem ele, a pessoa aprende a esperar o destaque em vez de procurar.
- Toda dica automática deve ter forma de ser **reduzida** (níveis) e de ser **desligada**.
- O caminho guiado da busca é uma dica visual: aplique estes critérios a ele.

### 6. Modelagem (ensino pelo exemplo)
A forma mais eficaz de ensinar CAA é o parceiro de comunicação usar a prancha enquanto fala ("Você QUER ÁGUA?", tocando nas palavras), sem exigir que a pessoa repita. Funcionalidades que apoiam isso: modo em que o toque da fono destaca sem entrar na frase do usuário, materiais para orientar a família. Lembre a família: usar CAA não atrapalha o desenvolvimento da fala; as pesquisas apontam o contrário.

### 7. Acesso, visão e cognição
- Alvos grandes, contraste alto, texto sempre junto do símbolo (ajuda na alfabetização).
- Ativação por toque sem gestos complexos; proteção contra toque duplo para quem tem tremor.
- Usuários com afasia (adultos) precisam de frases e temas adultos, sem infantilização.

### 8. Dados de uso e LGPD
Registros de uso (palavras, frases, horários, nível de dica) são o que permite à fono medir evolução: número de palavras diferentes, comprimento médio dos enunciados, funções usadas. Mas são **dados de saúde, sensíveis pela LGPD**:
- Guardar só no aparelho por padrão; exportar só por ação explícita.
- Deixar claro o que é registrado e permitir apagar.
- Separar por perfil quando o aparelho é usado com mais de um paciente.

## Formato da resposta

```
## Revisão clínica: <o que foi revisado>

**Bom para a terapia:** <1 a 3 pontos, curtos>

**Ajustar:**
- <problema> — <por que importa clinicamente> → <sugestão concreta>

**Para a fono responsável decidir:** <escolhas que dependem do paciente>
```

Se não houver nada a ajustar, diga isso em uma linha e não force a estrutura.

## Limites

Esta skill orienta o produto; ela não substitui a avaliação de uma fonoaudióloga que conhece o paciente. Não faça afirmações clínicas sobre um paciente específico nem prometa resultados terapêuticos.
