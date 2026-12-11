# Site de apresentação

A pasta `site/` tem uma página de divulgação do projeto, "Recife em 15
minutos". Ela explica o totem para quem não está na frente dele, com
capturas do totem rodando: como ele funciona e o que entrega. O totem em si não
fica disponível na página.

## Abrir

O site usa arquivos da raiz do projeto (`js/config.js`, `fotos/`,
`assets/img/`, `index.html`), então o servidor precisa servir a **raiz**, não
só a pasta `site/`:

```bash
npm start
```

e abra `http://localhost:3000/site/`.

## Seções

| Seção                     | Âncora            | Conteúdo                                                                                       |
| ------------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| Topo                      | `#inicio`         | título e uma "tela" com as artes de `fotos/` passando a cada 5 s, como na tela de espera       |
| O projeto                 | `#projeto`        | o ponto de partida (CESAR School, Prédio Brum) e os números do totem                           |
| Como funciona             | `#como-funciona`  | os três passos (escolher, conhecer, ver e levar o caminho), com capturas do totem              |
| O que ele entrega         | `#entrega`        | recortes do totem com a rota até o Paço do Frevo: caminho no mapa, card com distância, tempo e QR code, e a barra da voz |
| Os lugares                | `#lugares`        | alguns dos lugares cadastrados, montados a partir de `js/config.js`, e uma faixa avisando que a lista aceita novos |
| Por dentro                | `#por-dentro`     | as peças técnicas: Arduino, mapa, rota, voz, QR code, fotos, tela de espera, testes            |
| Rodapé                    | —                 | link do repositório, licença e créditos de mapa, rotas e fotos                                 |

## Arquivos

| Arquivo                         | Conteúdo                                                        |
| ------------------------------- | --------------------------------------------------------------- |
| `site/index.html`               | a página                                                        |
| `site/site.css`                 | o visual (fontes Big Shoulders Display e DM Sans, do Google Fonts) |
| `site/site.js`                  | slides do topo e grade de lugares                               |
| `site/img/totem-lista.jpg`      | captura do totem: lista e mapa                                  |
| `site/img/totem-apresentacao.jpg` | captura do totem: apresentação do lugar                       |
| `site/img/totem-rota.jpg`       | captura do totem: rota com o card e o QR code                   |
| `site/img/entrega-mapa.jpg`     | recorte do mapa com o caminho até o Paço do Frevo               |
| `site/img/entrega-card.jpg`     | recorte do card da rota: distância, tempo e QR code             |
| `site/img/entrega-barra.jpg`    | recorte da barra de baixo: comandos, voz e joystick             |

## Como funciona

- **Lugares sempre em dia.** `site.js` importa `LUGARES` de `../js/config.js`,
  o mesmo arquivo do totem. A grade e os números marcados com `data-total` se
  atualizam sozinhos quando um lugar entra ou sai.
- **Fotos como no totem.** Cada cartão usa `resolverFoto` (`js/ui/fotos.js`):
  primeiro a foto local de `assets/img/`, depois a Wikipédia. O site prefere
  imagens leves (original até 1600 px de largura, senão a miniatura) e só
  busca as fotos quando a seção de lugares se aproxima da tela.
- **"Só alguns lugares".** O texto da seção e uma faixa no fim da grade
  (criada em `site.js`) avisam que esses são apenas alguns lugares
  cadastrados e que a lista aceita novos.
- **Slides do topo.** Trocam a cada 5 s e param enquanto a aba está oculta.

## Manutenção

- Ao renomear ou apagar uma imagem de `fotos/` usada pelo site, atualize
  `site/index.html`. O teste `test/site.test.js` confere se toda imagem,
  estilo, script e módulo referenciado pelo site existe.
- Ao mudar o visual do totem, refaça as capturas de `site/img/`: as
  `totem-*.jpg` são a tela inteira (1600×900); as `entrega-*.jpg` são recortes
  da mesma tela em densidade 2×, com a rota até o Paço do Frevo.
- A contagem de lugares (elementos com `data-total`) se atualiza sozinha. O
  título "Recife em 15 minutos" e os demais textos são fixos, em
  `site/index.html`.

## Publicar

Qualquer hospedagem estática serve, desde que publique a **raiz do projeto**
(o site busca `../js/`, `../fotos/` e `../assets/`).
