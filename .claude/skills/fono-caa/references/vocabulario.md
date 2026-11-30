# Montando vocabulário no Prosinha

Leia ao criar ou ampliar pranchas, a faixa núcleo ou frases prontas.

## Núcleo (alta frequência)

Candidatas, agrupadas pela classe usada no app (`pos`). Não é uma lista fechada: escolha conforme o espaço e o perfil, priorizando o que serve a várias funções comunicativas.

| Classe (`pos`) | Palavras |
|---|---|
| pessoa | eu, você, ele, ela, a gente, meu/minha |
| verbo | querer, ir, ter, gostar, fazer, ver, comer, beber, brincar, ajudar, parar, abrir, pegar, dar, olhar, poder, estar, ser |
| negacao | não, nada, não quero, não gosto |
| descritivo | mais, grande, pequeno, bom, ruim, legal, quente, frio, rápido, devagar, outro, diferente |
| social | sim, oi, tchau, por favor, obrigado/obrigada, desculpa, olha! |
| pergunta | o quê?, onde?, quem?, quando?, por quê?, qual? |
| tempo | agora, depois, de novo, acabou, já, ainda |
| (sem classe específica hoje) | isso, aqui, ali, também, com, para, de, em |

Preposições, artigos e conjunções ("de", "com", "para", "o/a", "e", "mas", "porque") usam a classe `ligacao` e ficam na prancha "Palavras de ligação".

Verbos levam `verb` (infinitivo) para a concordância e as formas da palavra funcionarem; confira se o verbo é irregular e, se for, inclua em `IRREGULARES` (`src/morfologia.ts`).

## Assunto (por tema)

Para crianças e adultos, com ênfase conforme o perfil:

- **Corpo e saúde:** dor, cabeça, barriga, dente, ouvido, remédio, médico, machucou, enjoo, coceira. Frases de dor e urgência devem estar a no máximo dois toques.
- **Rotina:** acordar, escovar os dentes, tomar banho, vestir, escola/trabalho, almoço, dormir.
- **Escola (crianças):** professora, colega, lápis, caderno, recreio, ler, escrever, desenhar.
- **Brincar (crianças):** bola, boneca, carrinho, bloco, quebra-cabeça, desenho, música, celular, tablet.
- **Adultos:** trabalho, dinheiro, ônibus, mercado, farmácia, banco, consulta, telefone, notícia, futebol.
- **Sentimentos:** feliz, triste, bravo, com medo, nervoso, cansado, entediado, animado, envergonhado.

## Frases prontas: critérios

- Urgência e bem-estar primeiro: dor, banheiro, ajuda, para, não gosto, quero sair.
- Respeitar o gênero do usuário ("cansado/cansada").
- Curtas e naturais ("me ajuda", não "eu gostaria de solicitar ajuda").
- Frases prontas aceleram, mas não substituem a construção palavra por palavra: não deixe a prancha de frases crescer a ponto de virar o caminho principal.

## Checagem antes de adicionar

1. A palavra já existe em outro lugar? (`npm run check:pics` e a busca do app ajudam.)
2. Onde ela entra sem mover nenhuma célula existente?
3. Qual `pos` (cor)?
4. O pictograma do ARASAAC foi conferido pela imagem, não só pela palavra-chave?
5. O texto falado está em português do Brasil e com a concordância certa?
