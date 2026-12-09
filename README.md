# Totem Recife Antigo

Totem interativo para o Recife Antigo (projeto CESAR School). A pessoa usa um
joystick físico (eixo Y + botão) para escolher um de 5 lugares do bairro, ver a
rota a pé animada num mapa 3D e levar o caminho no celular por QR code.

## Como rodar

O projeto não tem build, mas usa módulos ES — **não funciona abrindo o
`index.html` com dois cliques** (o navegador bloqueia módulos em `file://`).
Rode um servidor estático qualquer:

```bash
npm start            # usa npx serve (pede confirmação na primeira vez)
# ou: python3 -m http.server 3333
# ou: extensão Live Server do VS Code
```

Abra `http://localhost:3000` (ou a porta que o servidor indicar) no
**Chrome ou Edge** — o joystick usa a Web Serial API, que só existe neles.

Internet é necessária para o mapa (tiles OpenFreeMap), a rota a pé (OSRM
público) e as fotos da Wikipédia. Sem rede, o app avisa e segue com distâncias
em linha reta.

## Joystick (Arduino)

1. Grave `arduino/joystick.ino` na placa (o sketch envia `J,y,0,b` a
   **115200 baud** apenas quando algo muda).
2. Feche o Monitor Serial do Arduino IDE (a porta só pode ter um dono).
3. Clique em **Conectar joystick** na barra inferior e escolha a porta.

Mapeamento: cima/baixo trocam o lugar (segurando, repete), o botão mostra a
rota e, apertado de novo, volta. Para depurar sem a placa, o teclado espelha
tudo: `↑ ↓` trocam, `Enter` seleciona/volta, `Esc` volta, `+ −` dão zoom.
Também dá para digitar `PREV`, `NEXT` ou `SELECT` no monitor serial de outro
sketch.

## Voz (narração do caminho)

Ao abrir a rota, o totem fala o trajeto em português: distância, tempo e as
curvas ("Vire à direita na Rua do Bom Jesus e siga por 130 metros"). As
manobras vêm do OSRM (`steps=true`) e o texto é montado em
`js/audio/narracao.js`. A fala usa a Web Speech API (`js/audio/voz.js`), que
escolhe primeiro uma voz neural pt-BR: **Google português do Brasil** no
Chrome ou **Microsoft Francisca Online (Natural)** no Edge.

- **Silenciar**: botão 🔊/🔇 na barra inferior ou tecla `M`. A escolha fica
  salva no navegador.
- **Trocar a voz**: seletor 🗣️ na barra inferior, com as vozes em português
  do computador, marcadas como mulher ou homem e IA (neural). No Edge aparecem
  Francisca e Thalita (mulher) e Antonio (homem); no Chrome, a voz do Google
  (mulher); no Windows, Maria (mulher) e Daniel (homem). Ao trocar, a voz se
  apresenta uma vez, e a escolha fica salva.
- A narração é dita **2 vezes** e para. Também para quando a pessoa troca de
  lugar ou volta.
- O Chrome só libera o áudio depois de um clique ou tecla na página. No
  totem, o clique em **Conectar joystick** já conta.

## Trocar fotos e lugares

- **Fotos**: coloque `assets/img/<id>.jpg` (ex.: `assets/img/marco-zero.jpg`).
  Arquivo local tem prioridade; sem ele, o app busca na Wikipédia; se nada
  existir, o card mostra a letra do lugar. Veja `assets/img/README.md`.
- **Lugares**: edite `js/config.js` (nome, nota, coordenadas e títulos da
  Wikipédia). A lista aceita qualquer quantidade de lugares.
- **Posição do totem**: arraste o marcador verde no mapa; fica salva no
  navegador (localStorage).

## Testes

```bash
npm test             # node --test: lógica pura (geo, parser serial, estado…)
```

## Estrutura

```
index.html            marcação; css/styles.css  visual (tokens em :root)
js/config.js          lugares, totem e constantes
js/estado.js          máquina de estados (visão geral ⇄ rota)
js/mapa/              mapa, estilo ilustrado, marcadores, rota/animação
js/ui/                painel, card de rota + QR, fotos, feedback
js/controles/         parser serial, repetição do joystick, teclado, Web Serial
js/util/              geo, links, armazenamento
vendor/qrcode.js      qrcode-generator 1.4.4 (MIT)
arduino/joystick.ino  sketch do joystick
docs/                 design, plano e o protótipo antigo (docs/legado/)
```
