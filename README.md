# Totem Recife Antigo

Totem interativo para o Recife Antigo (projeto CESAR School). A pessoa usa um
joystick físico (eixo Y + botão) para escolher um dos 15 lugares do bairro, ver a
rota a pé animada num mapa 3D e levar o caminho no celular por QR code.

## Como rodar

O projeto não tem build, mas usa módulos ES — **não funciona abrindo o
`index.html` com dois cliques** (o navegador bloqueia módulos em `file://`).
Rode um servidor estático qualquer:

```bash
npm start            # usa npx serve (pede confirmação na primeira vez)
# ou: python -m http.server 3000   (no Linux/Mac: python3)
# ou: extensão Live Server do VS Code
```

Abra `http://localhost:3000` (ou a porta que o servidor indicar) no
**Chrome ou Edge** — o joystick usa a Web Serial API, que só existe neles.

Internet é necessária para o mapa (tiles OpenFreeMap), a rota a pé (OSRM
público) e as fotos da Wikipédia. Sem rede, o app avisa e segue com distâncias
em linha reta.

## Joystick (Arduino)

1. Grave `arduino/v1_totem.ino` na placa (o sketch envia `J,y,0,b` a
   **115200 baud** apenas quando algo muda).
2. Feche o Monitor Serial do Arduino IDE (a porta só pode ter um dono).
3. **Só na primeira vez**: clique em **Conectar joystick** na barra inferior
   e escolha a porta. O navegador guarda essa permissão para o site.

Depois disso a conexão é **automática**: ao abrir o site, ele acha a placa e
conecta sozinho; se o cabo sair e voltar, reconecta ao ser plugado de novo.
Com várias portas, prefere a de uma placa Arduino (inclusive clones CH340,
FTDI e CP210x).

### Totem sem nenhum clique (política do navegador)

O navegador não deixa um site abrir uma porta serial sem autorização. Num
totem, dá para autorizar o endereço do site uma vez, pela política
`SerialAllowAllPortsForUrls`; aí nem o primeiro clique é necessário. No
Windows, num PowerShell **como administrador** (troque a porta, se for outra):

```powershell
# Chrome
New-Item -Path "HKLM:\SOFTWARE\Policies\Google\Chrome\SerialAllowAllPortsForUrls" -Force
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Google\Chrome\SerialAllowAllPortsForUrls" -Name "1" -Value "http://localhost:3000"
# Edge
New-Item -Path "HKLM:\SOFTWARE\Policies\Microsoft\Edge\SerialAllowAllPortsForUrls" -Force
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Edge\SerialAllowAllPortsForUrls" -Name "1" -Value "http://localhost:3000"
```

Reinicie o navegador e confira em `chrome://policy` (ou `edge://policy`).

Mapeamento: cima/baixo trocam o lugar (segurando, repete), o botão mostra a
rota e, apertado de novo, volta. Para depurar sem a placa, o teclado espelha
tudo: `↑ ↓` trocam, `Enter` seleciona/volta, `Esc` volta, `+ −` dão zoom e
`M` liga/silencia a voz.
Também dá para digitar `PREV`, `NEXT` ou `SELECT` no monitor serial de outro
sketch.

## Apresentação do lugar

Ao apertar o botão num lugar, antes do caminho, a câmera se aproxima em 3D e
gira devagar em volta dele (3,5 s), com uma faixa mostrando a foto, o nome e a
nota. Enquanto isso, a rota já está sendo calculada; ao fim, a câmera recua
para enquadrar o caminho, o card com o QR abre e o boneco percorre a rota.

- O botão durante a apresentação pula direto para o caminho; cima/baixo
  trocam de lugar normalmente.
- Duração: `TEMPOS.apresentacaoMs` em `js/config.js` (`0` desliga).
- Com "reduzir movimento" ligado no sistema, a câmera não gira.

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

## Papel de parede (sem interação)

O site **abre nessa tela inicial**. Depois de **2 minutos** sem ninguém mexer (joystick, teclado, toque, clique ou
rolagem no mapa), o totem cobre o mapa com as artes **"Recife em 15 minutos"**
da pasta `fotos/` (uma por cor de fundo), que
passam uma a uma a cada 8 s, com esmaecimento cruzado e um zoom lento. A
imagem aparece sempre inteira; quando a proporção não bate com a tela (ex.: em
retrato), uma versão desfocada dela preenche o fundo.

- O primeiro comando só tira o papel de parede: não troca o lugar.
- **Trocar as imagens**: coloque os arquivos em `fotos/` e liste-os, na ordem,
  em `IMAGENS_DESCANSO` (`js/config.js`).
- **Tempos**: `TEMPOS.descansoMs` (espera) e `TEMPOS.descansoTrocaMs` (tempo
  de cada imagem), também em `js/config.js`.

## Trocar fotos e lugares

- **Fotos**: coloque `assets/img/<id>.jpg` (ex.: `assets/img/marco-zero.jpg`).
  Arquivo local tem prioridade; sem ele, o app busca na Wikipédia; se nada
  existir, o card mostra a letra do lugar. Veja `assets/img/README.md`.
- **Lugares**: edite `js/config.js` (nome, nota, coordenadas e títulos da
  Wikipédia). A lista aceita qualquer quantidade de lugares.
- **Posição do totem**: é **fixa** no CESAR School, Prédio Brum (Rua do
  Brum, 77): todas as rotas e distâncias partem dali. O marcador verde não
  pode ser arrastado. Se o totem mudar de prédio, troque `TOTEM` em
  `js/config.js`.

## Testes

```bash
npm test             # node --test: roda todos os arquivos test/*.test.js
```

Os testes rodam sem navegador e cobrem:

- **narração e voz**: frases, distâncias, nomes de ruas, escolha da voz,
  repetição em 2 vezes e silenciar (com um sintetizador falso);
- **máquina de estados**: lista ⇄ rota, voltar, inatividade, clique direto;
- **joystick**: linhas `J,y,0,b` do Arduino, repetição ao segurar,
  anti-repique do botão e escolha da porta serial;
- **dados de `js/config.js`**: lugares dentro do Recife Antigo, ids e nomes
  sem repetição, fotos locais com nome válido, imagens do papel de parede
  existentes e tempos coerentes. Se alguém digitar uma coordenada errada ou
  esquecer uma imagem, o teste acusa antes de chegar ao totem.

As coordenadas dos lugares foram conferidas no OpenStreetMap (o mesmo mapa do
totem). Ao adicionar um lugar, prefira um ponto na **entrada** dele: um ponto
no meio de um prédio pode cair num caminho interno e gerar uma rota com volta.

## Estrutura

```
index.html            marcação; css/styles.css  visual (tokens em :root)
js/config.js          lugares, totem e constantes
js/estado.js          máquina de estados (visão geral ⇄ rota)
js/mapa/              mapa, estilo ilustrado, marcadores, rota/animação
js/ui/                painel, card de rota + QR, fotos, feedback, papel de parede
fotos/                imagens do papel de parede
js/controles/         parser serial, repetição do joystick, teclado, Web Serial
js/audio/             narração do caminho (texto) e voz (fala, vozes, silenciar)
js/util/              geo, links, armazenamento
test/                 testes automáticos (npm test)
vendor/qrcode.js      qrcode-generator 1.4.4 (MIT)
arduino/v1_totem.ino  sketch do joystick
```
