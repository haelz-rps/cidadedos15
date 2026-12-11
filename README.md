# Recife em 15 minutos · Totem Recife Antigo

Totem interativo do Recife Antigo, projeto da CESAR School. Com um joystick
ligado a um Arduino, a pessoa escolhe um dos 15 lugares do bairro, vê o
caminho a pé animado num mapa 3D, ouve as instruções em português e leva a
rota no celular por QR code.

![Tela do totem: o caminho a pé até o Marco Zero no mapa 3D e o card com distância, tempo e QR code](site/img/totem-rota.jpg)

## O que o totem faz

- **Lista e mapa 3D** com 15 lugares do Recife Antigo, com foto, endereço e
  distância a pé a partir da CESAR School (Prédio Brum).
- **Joystick físico** com três comandos (cima, baixo e botão), lido por um
  Arduino e conectado ao navegador pela Web Serial, com conexão e reconexão
  automáticas.
- **Apresentação do lugar:** a câmera dá uma volta em 3D em torno do lugar
  escolhido.
- **Rota a pé** calculada pelo OSRM, desenhada no mapa com um bonequinho
  fazendo o trajeto.
- **Narração por voz** em português, com escolha de voz e botão de silenciar.
- **QR code** que abre o mesmo caminho no Google Maps do celular.
- **Tela de espera** com as artes do projeto quando ninguém está usando.
- **Funciona pela metade em vez de parar:** sem mapa ou sem rota online, a
  lista, o card, o QR code e o joystick continuam funcionando.

## Início rápido

Requisitos: Chrome ou Edge e um servidor estático (Node.js 20+ ou Python 3).
Não há `npm install` nem build.

```bash
git clone https://github.com/haelz-rps/cidadedos15.git
cd cidadedos15
npm start            # ou: python3 -m http.server 3000
```

Abra `http://localhost:3000` no **Chrome ou Edge**. Sem a placa, o teclado
faz as vezes do joystick: `↑ ↓` escolhem o lugar, `Enter` mostra o caminho e
volta, `Esc` volta, `+ −` dão zoom e `M` liga ou silencia a voz.

Com o joystick:

1. Grave `arduino/v1_totem.ino` num Arduino Uno (chave de cima no pino 2, de
   baixo no pino 3, botão no pino 8, comuns no GND).
2. Feche o Monitor Serial da Arduino IDE.
3. Na primeira vez, clique em **Conectar joystick** e escolha a porta. Depois
   disso, a conexão é automática.

O passo a passo completo está em [Instalação](DOCS/instalacao.md).

```bash
npm test             # testes automáticos (Node.js, sem navegador)
```

## Documentação

A documentação completa fica na pasta [`DOCS/`](DOCS/README.md):

| Documento                                              | Conteúdo                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [Visão geral](DOCS/visao-geral.md)                     | o que é, a experiência passo a passo, arquitetura, tecnologias e serviços      |
| [Instalação](DOCS/instalacao.md)                       | requisitos, servidor, gravação do Arduino, conexão e preparo do totem          |
| [Guia de uso](DOCS/uso.md)                             | telas, controles, voz, posição do totem, tempos e uso sem internet             |
| [Arduino (joystick)](DOCS/arduino.md)                  | material, fiação, sketches v0 e v1, gravação e protocolo serial                |
| [Aplicação web (JavaScript)](DOCS/aplicacao-web.md)    | módulos, fluxo de comandos, máquina de estados, mapa, voz e como estender      |
| [Configuração e personalização](DOCS/configuracao.md)  | `js/config.js`, novos lugares, fotos, tela de espera, tempos e visual          |
| [Testes](DOCS/testes.md)                               | testes automáticos e roteiro de teste manual                                   |
| [Site de apresentação](DOCS/site.md)                   | a página "Recife em 15 minutos" em `site/`                                     |
| [Solução de problemas](DOCS/problemas.md)              | sintomas comuns e o que fazer                                                  |

## Estrutura

```
index.html            página do totem
css/styles.css        visual do totem (variáveis em :root)
js/main.js            integração: estado, mapa, UI, controles e voz
js/config.js          lugares, posição do totem, tempos e imagens
js/estado.js          máquina de estados (visão geral ⇄ rota)
js/controles/         Web Serial, parser das linhas do Arduino, joystick, teclado
js/mapa/              mapa, estilo 3D, marcadores, rota e animação
js/ui/                lista, card da rota com QR, apresentação, tela de espera, fotos
js/audio/             narração do caminho e voz
js/util/              distâncias, links e armazenamento
arduino/              sketches do joystick (v1_totem.ino é o padrão)
assets/img/           fotos dos lugares (<id>.jpg) e seus créditos
fotos/                artes da tela de espera
site/                 site de apresentação do projeto
test/                 testes automáticos (npm test)
vendor/qrcode.js      qrcode-generator 1.4.4 (MIT)
DOCS/                 documentação
```

## Tecnologias

HTML, CSS e JavaScript (módulos ES) sem framework · MapLibre GL JS com mapas
do OpenFreeMap · roteamento OSRM · Web Serial API · Web Speech API ·
qrcode-generator · Arduino · `node:test`.

## Licença e créditos

Código sob a licença [GPL-3.0](LICENSE).

Mapa: OpenFreeMap · © OpenMapTiles · dados © colaboradores do OpenStreetMap.
Rotas: OSRM. Fotos dos lugares: arquivos do projeto (fontes e licenças em
[`assets/img/README.md`](assets/img/README.md)) e Wikipédia / Wikimedia
Commons. QR code: qrcode-generator (MIT).
