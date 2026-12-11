# Aplicação web (JavaScript)

O totem é uma página estática: `index.html`, `css/styles.css` e módulos ES em
`js/`. Não há framework, bundler nem dependências npm.

## Carregamento

`index.html` carrega, nesta ordem:

| Arquivo                                        | Tipo            | Expõe                                  |
| ---------------------------------------------- | --------------- | -------------------------------------- |
| `maplibre-gl.css` (unpkg, 4.7.1)               | estilo          | —                                      |
| `css/styles.css`                               | estilo          | —                                      |
| `vendor/qrcode.js` (qrcode-generator 1.4.4)    | script clássico | global `qrcode`                        |
| `maplibre-gl.js` (unpkg, 4.7.1)                | script clássico | global `maplibregl`                    |
| `js/main.js`                                   | módulo ES       | importa todos os outros módulos        |

Se o MapLibre não carregar (CDN fora do ar, sem internet), `maplibregl` não
existe, `main.js` não cria o mapa e todo o resto segue funcionando.

O HTML já traz os elementos fixos da tela: o painel (`#lista`), o card da rota
(`#cardRota`), a faixa da apresentação (`#apresentacao`), o aviso
(`#avisoApp`), a barra inferior (`footer.joy`), a tela de espera
(`#descanso`) e a região de status para leitores de tela (`#status`). Os
módulos de `js/ui/` preenchem esses elementos.

## Estrutura de `js/`

```
js/
├── main.js               integração: liga estado, mapa, UI, controles e voz
├── config.js             dados: lugares, posição do totem, tempos, imagens
├── estado.js             máquina de estados (visão ⇄ rota)
├── controles/
│   ├── serial.js         Web Serial: conexão, reconexão, leitura de linhas
│   ├── parser.js         interpreta uma linha do Arduino
│   ├── joystick.js       linhas → comandos (repetição, anti-repique)
│   └── teclado.js        teclas → comandos
├── mapa/
│   ├── mapa.js           cria o mapa e a câmera (voos e enquadramentos)
│   ├── estilo.js         acabamento do estilo: prédios 3D, cores, luz, céu
│   ├── marcadores.js     pinos dos lugares, totem arrastável, caminhante
│   └── rota.js           busca no OSRM, linha da rota e animação
├── ui/
│   ├── painel.js         lista de lugares, seleção, distâncias
│   ├── cardRota.js       card da rota com métricas e QR code
│   ├── apresentacao.js   faixa com foto e nome durante o giro da câmera
│   ├── descanso.js       tela de espera (papel de parede)
│   ├── fotos.js          foto do lugar: arquivo local → Wikipédia → letra
│   └── feedback.js       pisca o glifo da barra quando chega um comando
├── audio/
│   ├── narracao.js       monta o texto falado da rota
│   └── voz.js            fala com a Web Speech API, escolhe a voz, silencia
└── util/
    ├── geo.js            distância (haversine) e formatação
    ├── links.js          link do Google Maps para o QR code
    └── armazenamento.js  localStorage sem nunca lançar erro
```

Os módulos marcados como **puros** abaixo não tocam no DOM, no mapa nem na
rede: rodam no Node e são cobertos pelos testes.

| Módulo                   | Puro | Principais exportações                                                                  |
| ------------------------ | :--: | --------------------------------------------------------------------------------------- |
| `config.js`              | sim  | `LUGARES`, `TEMPOS`, `IMAGENS_DESCANSO`, `TOTEM_PADRAO`, `ENDERECO_TOTEM`, `CHAVE_TOTEM`, `TEXTO_ORIGEM` |
| `estado.js`              | sim  | `criarEstado(numLugares)`                                                               |
| `controles/parser.js`    | sim  | `interpretarLinha(linha)`                                                               |
| `controles/joystick.js`  | sim  | `criarJoystick({ atraso, intervalo, emitir, antiRepique })`                             |
| `controles/serial.js`    | não  | `instalarSerial({ botao, emitir, aoEstado })`, `escolherPorta(portas)` (pura)           |
| `controles/teclado.js`   | não  | `instalarTeclado(emitir, map)`                                                          |
| `mapa/mapa.js`           | não  | `criarMapa(id, centro)`, `criarCamera(map, lugares, obterTotem)`                        |
| `mapa/estilo.js`         | não  | `melhorarEstilo(map)`                                                                   |
| `mapa/marcadores.js`     | não  | `criarMarcadores(map, { lugares, totem, aoClicarLugar, aoArrastarTotem })`              |
| `mapa/rota.js`           | parte | `buscarRota`, `rotaFallback` (pura), `passosDaResposta` (pura), `prepararCamadas`, `definirRota`, `limparRota`, `animarRota` |
| `ui/painel.js`           | não  | `criarPainel({ lugares, totem, aoEscolher })`                                           |
| `ui/cardRota.js`         | não  | `criarCardRota()`                                                                       |
| `ui/apresentacao.js`     | não  | `criarApresentacao()`                                                                   |
| `ui/descanso.js`         | não  | `criarDescanso({ imagens, trocaMs, aoAcordar })`                                        |
| `ui/fotos.js`            | parte | `resolverFoto(lugar, deps)` (dependências injetáveis), `urlResumoWikipedia(titulo)`    |
| `ui/feedback.js`         | não  | `piscarGlifo(cmd)`                                                                      |
| `audio/narracao.js`      | sim  | `montarNarracao(lugar, rota)`, `frasePasso`, `falarDistancia`, `falarMinutos`, `emVia`, `expandir`, `cardeal` |
| `audio/voz.js`           | parte | `criarVoz({ aoMudar, aoListar })`; puras: `listarVozes`, `escolherVoz`, `notaDaVoz`, `rotuloDaVoz`, `generoDaVoz` |
| `util/geo.js`            | sim  | `distancia(a, b)`, `formatarDistancia(m)`, `estimarMinutos(m)`                          |
| `util/links.js`          | sim  | `linkRota(origem, destino)`                                                             |
| `util/armazenamento.js`  | sim  | `lerJSON(chave, storage)`, `gravarJSON(chave, valor, storage)`                          |

Convenções: pontos geográficos são objetos `{ lon, lat }`; listas de
coordenadas para o mapa seguem o GeoJSON (`[lon, lat]`). Distâncias em metros,
tempos em milissegundos (exceto `seg`, em segundos, nas rotas).

## Fluxo de um comando

Todo comando, venha do joystick ou do teclado, passa pela mesma função,
`emitir(cmd)`, em `main.js`.

```mermaid
sequenceDiagram
  participant A as Arduino
  participant S as serial.js
  participant P as parser.js
  participant J as joystick.js
  participant M as main.js (emitir)
  participant E as estado.js
  participant T as tela (painel, mapa, card, voz)
  A->>S: "J,-1,0,0\r\n"
  S->>P: interpretarLinha(linha)
  P-->>S: { tipo: 'joystick', y: -1, b: 0 }
  S->>J: processar(ev, agora)
  J->>M: emitir('NEXT')
  M->>E: aplicar('NEXT')
  E-->>M: [{ tipo: 'selecionar', indice: 1 }]
  M->>T: aplicarEfeitos(efeitos)
```

O que `emitir(cmd)` faz, nesta ordem:

1. Se a tela de espera está ativa, só a tira e para (o comando é descartado).
2. Registra o comando no console (`[Comando] NEXT`) e pisca o glifo da barra.
3. Reinicia os temporizadores de inatividade e de tela de espera.
4. Se é `SELECT` durante a apresentação, pula para o caminho e para.
5. Senão, `estado.aplicar(cmd)` devolve os efeitos e `aplicarEfeitos` os
   executa.

## Máquina de estados

`estado.js` guarda só duas coisas: o **modo** (`'visao'` ou `'rota'`) e a
**seleção** (índice do lugar). `aplicar(cmd)` muda o estado e devolve uma lista
de efeitos; não toca em nada da tela. Isso deixa a lógica testável e o
`main.js` como único lugar que mexe na interface.

```mermaid
stateDiagram-v2
  [*] --> visao
  visao --> visao: PREV ou NEXT → selecionar
  visao --> rota: SELECT → abrirRota
  visao --> visao: INATIVIDADE → visaoGeral
  rota --> visao: SELECT ou INATIVIDADE → fecharRota, visaoGeral
  rota --> visao: PREV ou NEXT → fecharRota, selecionar
```

| Modo    | Comando          | Efeitos                                   | Nova seleção         |
| ------- | ---------------- | ----------------------------------------- | -------------------- |
| `visao` | `NEXT` / `PREV`  | `selecionar(indice)`                      | ±1, circular         |
| `visao` | `SELECT`         | `abrirRota(indice)`                       | igual                |
| `visao` | `INATIVIDADE`    | `visaoGeral`                              | igual                |
| `rota`  | `SELECT`         | `fecharRota`, `visaoGeral`                | igual                |
| `rota`  | `INATIVIDADE`    | `fecharRota`, `visaoGeral`                | igual                |
| `rota`  | `NEXT` / `PREV`  | `fecharRota`, `selecionar(indice)`        | ±1, circular         |
| qualquer | outro           | nenhum                                    | igual                |

Além de `aplicar`, há `selecionar(indice)`, usado pelos cliques na lista e nos
pinos: fecha a rota, se estiver aberta, e seleciona o índice pedido.

`INATIVIDADE` é gerado pelo temporizador de 90 s e também pela tecla `Esc`.

### Efeitos

| Efeito        | O que `main.js` faz                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| `selecionar`  | para a voz, destaca o item na lista e o pino, apaga a rota e voa a câmera até o lugar                   |
| `abrirRota`   | apresentação, card, busca da rota, voz e animação (veja abaixo)                                         |
| `fecharRota`  | invalida a rota pendente, para a voz e a apresentação, fecha o card e apaga a linha                     |
| `visaoGeral`  | enquadra o totem e todos os lugares                                                                     |

## Abrir uma rota

`abrirRota(i)` em `main.js`:

1. Incrementa `pedido`, um contador que invalida respostas atrasadas: se a
   pessoa trocar de lugar enquanto a rota é calculada, a resposta antiga é
   descartada.
2. Calcula `rotaFallback` (linha reta, 1,17 m/s) e **já começa**
   `buscarRota` no OSRM, com limite de 5 s. Se falhar, vale a linha reta.
3. Se o mapa está pronto e `TEMPOS.apresentacaoMs > 0`, mostra a apresentação
   (`camera.apresentar` + faixa) e espera ela acabar ou ser pulada.
4. Abre o card com a estimativa e o QR code (que só depende dos dois pontos) e
   o aviso "Calculando o caminho certinho…".
5. Quando a rota chega, atualiza o card e começa a narração
   (`montarNarracao` → `voz.falar`).
6. Desenha a linha, enquadra a rota e, 700 ms depois, anima a revelação da
   linha com o caminhante (de 1,6 s a 3,2 s, conforme o tamanho). Depois, o
   caminhante segue passeando pela rota em ciclos de 4 s.

Sem mapa, os passos 3 e 6 são pulados: o card, o QR e a voz funcionam do mesmo
jeito.

## Mapa

- **Estilo:** Liberty, do OpenFreeMap (`https://tiles.openfreemap.org/styles/liberty`).
  `estilo.js` dá o acabamento: prédios 3D com cor por altura (ou cria a camada
  de prédios, se o estilo não tiver), água e vegetação em tons mais vivos, luz
  quente e céu com neblina no horizonte. Ele procura as camadas por tipo e por
  nome em vez de depender de IDs exatos, para sobreviver a mudanças do estilo.
- **Câmera inicial:** zoom 16, inclinação 58°, rumo −20°.
- **Padding:** `map.setPadding({ left: 362, bottom: 70, ... })` desloca o
  "centro" do mapa para a área livre à direita do painel e acima da barra.
  Todos os voos e enquadramentos respeitam esse padding.
- **Câmera** (`criarCamera`):

  | Função              | Uso                                                       |
  | ------------------- | --------------------------------------------------------- |
  | `visaoGeral(ms)`    | enquadra o totem e todos os lugares                       |
  | `voarPara(lugar)`   | voo até o lugar escolhido (zoom 17,1)                     |
  | `apresentar(lugar, ms)` | aproxima (zoom 17,8, inclinação 65°) e gira 50° em volta |
  | `pararApresentacao()` | interrompe o giro                                       |
  | `enquadrarRota(coords)` | enquadra a rota, deixando espaço para o card à direita |

  Um contador interno (`giro`) faz qualquer movimento novo cancelar o giro da
  apresentação.
- **Rota:** fonte GeoJSON `rota` com duas camadas de linha, `rota-contorno`
  (branca, 10 px) e `rota-linha` (azul `#1a73e8`, 6 px). A animação de
  revelação muda o `line-gradient` das duas camadas a cada quadro.
- **Marcadores:** pino circular por lugar (letra até a foto chegar), marcador
  do totem arrastável (salva a nova posição) e o caminhante.

## Roteamento

`buscarRota(origem, destino, timeoutMs)` chama o OSRM público:

```
https://routing.openstreetmap.de/routed-foot/route/v1/foot/<lon,lat>;<lon,lat>?overview=full&geometries=geojson&steps=true
```

e devolve (valores de exemplo):

```js
{
  coords: [[lon, lat], ...],  // geometria da rota
  dist: 548.3,                // metros
  seg: 469.1,                 // segundos
  estimada: false,            // true na linha reta (rotaFallback)
  passos: [                   // manobras, para a narração
    { tipo: 'depart', modificador: undefined, rua: 'Avenida Cais do Apolo', bearing: 180, dist: 120 },
    { tipo: 'turn', modificador: 'left', rua: 'Rua do Bom Jesus', bearing: 95, dist: 130 },
    ...
  ]
}
```

## Fotos

`resolverFoto(lugar)` tenta, em ordem:

1. o arquivo local `assets/img/<id>.jpg`;
2. cada título de `lugar.wiki` na API de resumo da Wikipédia em português
   (`/api/rest_v1/page/summary/<título>`), usando a imagem original se tiver
   até 4000 px de largura, senão a miniatura;
3. `null`: a lista, o pino e o card mostram a letra do lugar.

As dependências de rede (`tentarImagem`, `buscarWikipedia`) podem ser
injetadas; o site de apresentação usa isso para buscar imagens mais leves.

## Voz e narração

**Narração** (`audio/narracao.js`, pura): recebe o lugar e a rota e devolve uma
lista de frases curtas. Frases curtas evitam o corte de falas longas no Chrome
e deixam o `parar()` mais rápido.

- Distâncias por extenso ("120 metros", "1,2 quilômetros"), para o sintetizador
  não ler "m" como "eme".
- Abreviações expandidas ("Av." → "Avenida").
- Preposição certa para cada via: "na Rua…", "no Cais…", "em…".
- Passos com menos de 15 m são somados ao anterior (calçadas que o
  OpenStreetMap divide em pedaços).
- No máximo 10 manobras (`MAX_PASSOS`).

**Voz** (`audio/voz.js`):

- Lista só as vozes em português e as ordena por nota (`notaDaVoz`): pt-BR
  vale 10 e pt-PT 1; vozes neurais ("Natural", "Neural", "Online") somam 20; a
  do Google soma 15; a Francisca, mais 3.
- Fala em cadeia: uma frase por vez, a próxima só no `onend` da anterior. A
  narração inteira se repete `REPETICOES` (2) vezes, com 1,5 s de pausa. Isso
  evita a fila do navegador, que no Chrome às vezes repete falas antigas.
- Cada fala ganha um número (`falaAtual`); callbacks de falas canceladas veem
  que o número mudou e não continuam.
- O gênero não vem da API: é deduzido pelo nome da voz.

## Tela de espera

`ui/descanso.js` alterna duas camadas (`.slide`): enquanto uma aparece, a outra
carrega a próxima imagem, e a troca só acontece quando ela terminou de
carregar. Todas as imagens são pré-carregadas na abertura. Cada camada tem um
fundo desfocado (`.slide-fundo`) e a imagem inteira por cima (`.slide-img`).

`main.js` abre o totem com `descanso.iniciar()`. Com a tela de espera ativa, a
primeira tecla é interceptada na fase de captura e só acorda o totem; o
primeiro comando do joystick também.

## Conexão serial

`controles/serial.js`:

- Sem `navigator.serial` (Firefox, Safari, página fora de `localhost`/HTTPS), o
  botão fica desativado com o texto "Joystick: use Chrome/Edge".
- **Ao abrir a página**, `navigator.serial.getPorts()` lista as portas já
  autorizadas e `escolherPorta` prefere, nesta ordem: uma placa Arduino ou
  clone (fabricantes USB `0x2341`, `0x2a03`, `0x1a86`, `0x0403`, `0x10c4`),
  qualquer porta USB e, por último, a primeira porta.
- **Placa plugada** com a página aberta: o evento `connect` reconecta sozinho.
  A abertura automática tenta 3 vezes, com 1 s entre as tentativas, porque a
  placa recém-plugada demora a aceitar o `open()`.
- **Botão Conectar joystick:** `requestPort()` mostra a lista de portas (só
  necessário na primeira vez).
- A leitura junta os pedaços recebidos e separa por `\n`. Um erro ao tratar
  uma linha não interrompe a leitura.
- Em erro ou desconexão, a porta é fechada e o botão volta a "Conectar
  joystick", sem recarregar a página.
- `InvalidStateError` ao abrir significa porta ocupada (Monitor Serial da IDE
  ou outra aba): não adianta tentar de novo.

## Armazenamento

O totem guarda três valores no `localStorage`:

| Chave                  | Conteúdo                                                        |
| ---------------------- | --------------------------------------------------------------- |
| `totem-recife-antigo`  | posição do totem: `{ lon, lat, origem }`, com `origem` igual a `estimada`, `endereco` ou `ajustada` |
| `totem-voz-mudo`       | `true` se a voz foi silenciada                                  |
| `totem-voz-nome`       | nome da voz escolhida                                           |

`util/armazenamento.js` nunca lança erro: em quiosques restritos e janelas
anônimas, o simples acesso a `localStorage` pode lançar `SecurityError`; nesse
caso, a leitura devolve `null` e a gravação, `false`, e o totem segue sem
lembrar as escolhas.

## Robustez

| Situação                                 | Tratamento                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| MapLibre não carregou                    | `map` fica `null`; toda operação de mapa é condicionada a `mapaPronto`         |
| erro do mapa antes de carregar           | aviso na tela e na região de status, uma vez só                               |
| rota chega depois de a pessoa mudar de ideia | contador `pedido` descarta a resposta                                     |
| OSRM fora do ar ou lento (> 5 s)         | linha reta (`rotaFallback`) e aviso no card                                   |
| Nominatim fora do ar (> 6 s)             | fica a posição estimada                                                       |
| QR code falhou                           | o quadro fica vazio e o erro vai ao console (`[QR] erro ao gerar`)            |
| posição salva inválida                   | volta para `TOTEM_PADRAO`                                                     |

## Depuração

Abra o console do navegador (`F12`):

| Mensagem                               | Significa                                              |
| -------------------------------------- | ------------------------------------------------------ |
| `[Arduino] recebido: "J,1,0,0\r"`      | linha crua que chegou da placa                         |
| `[Comando] PREV`                       | comando que de fato chegou ao totem                    |
| `[Arduino] nenhuma porta autorizada ainda…` | falta clicar em Conectar joystick uma vez         |
| `[Arduino] placa plugada, conectando…` | evento `connect` recebido                              |
| `[Arduino] erro na serial: …`          | falha ao abrir ou ler a porta                          |

Se a linha chega mas o comando não, o formato está errado (veja o
[protocolo](arduino.md#protocolo-serial)). Se nada chega, o problema está na
placa, no cabo ou na porta.

## Como estender

### Um comando novo

Exemplo: um segundo botão que liga e silencia a voz.

1. **Arduino:** mande uma linha nova, por exemplo `VOZ`, quando o botão for
   apertado.
2. **`controles/parser.js`:** inclua `'VOZ'` no conjunto `COMANDOS`.
3. **`main.js`:** em `emitir`, trate o comando antes da máquina de estados
   (`if (cmd === 'VOZ') { voz.alternarMudo(); return; }`), ou, se ele mudar o
   modo ou a seleção, trate-o em `estado.js` e crie o efeito correspondente em
   `aplicarEfeitos`.
4. **`controles/teclado.js`:** associe uma tecla, para testar sem a placa.
5. **`index.html`:** se quiser, acrescente a legenda na barra inferior, com
   `data-glifo="VOZ"` para o glifo piscar.
6. **Testes:** cubra o parser e, se for o caso, a máquina de estados.

### Um lugar novo, outra foto, outros tempos

Não precisa mexer em código: veja [Configuração e personalização](configuracao.md).
