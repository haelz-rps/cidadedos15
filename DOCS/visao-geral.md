# Visão geral

## O que é

O totem fica na CESAR School, no Prédio Brum (Av. Cais do Apolo, 77), no
Recife Antigo. Num mapa 3D ilustrado, ele mostra o caminho a pé até 15 lugares
do bairro (museus, igrejas, praças e ruas, do Forte do Brum ao Marco Zero).

Quem usa o totem tem só um joystick com três comandos: **cima**, **baixo** e
um **botão**. Não precisa de toque, mouse nem teclado.

Por dentro, o totem é uma página web aberta no Chrome ou no Edge. Um Arduino
lê o joystick e manda cada mudança pelo cabo USB; o navegador recebe esses
dados pela Web Serial API.

## A experiência, passo a passo

1. **Tela de espera.** O totem abre com as artes do projeto (pasta `fotos/`)
   passando sozinhas. O primeiro comando só tira a tela de espera.
2. **Escolher o lugar.** À esquerda fica a lista dos lugares, com foto,
   endereço e distância; à direita, o mapa 3D, com um pino por lugar. Cima e
   baixo percorrem a lista (segurando, ela anda sozinha) e a câmera voa até o
   lugar escolhido.
3. **Conhecer o lugar.** Ao apertar o botão, a câmera se aproxima e dá uma
   volta lenta em torno do lugar (3,5 s), com uma faixa mostrando a foto, o
   nome e o endereço. Enquanto isso, o caminho já está sendo calculado.
4. **Ver, ouvir e levar o caminho.** O mapa enquadra a rota a pé, a linha azul
   se desenha e um bonequinho faz o trajeto. Um card mostra a distância, o
   tempo a pé e um QR code que abre o mesmo caminho no Google Maps do celular.
   Uma voz em português narra as curvas, duas vezes.
5. **Voltar.** O botão, apertado de novo, fecha a rota. Cima ou baixo fecham a
   rota e já trocam de lugar.

Quando ninguém mexe, o totem se arruma sozinho: depois de 90 s fecha a rota e
volta a mostrar o bairro inteiro; depois de 2 min volta à tela de espera.

As telas e os controles estão descritos em detalhe no [Guia de uso](uso.md).

## Como as peças se conectam

```mermaid
flowchart LR
  subgraph Hardware
    J["Joystick<br/>cima · baixo · botão"] --> A["Arduino Uno<br/>v1_totem.ino"]
  end
  A -- "USB serial, 115200 baud<br/>linhas J,y,0,b" --> S
  subgraph Navegador["Navegador (Chrome ou Edge)"]
    S["controles/serial.js<br/>Web Serial"] --> P["parser.js e joystick.js"]
    T["controles/teclado.js"] -- comandos --> M
    P -- "PREV · NEXT · SELECT" --> M["main.js<br/>emitir(cmd)"]
    M <--> E["estado.js<br/>máquina de estados"]
    M --> UI["ui/<br/>lista, card, QR,<br/>apresentação, tela de espera"]
    M --> MAP["mapa/<br/>MapLibre, câmera,<br/>marcadores, rota"]
    M --> V["audio/<br/>narração e voz"]
  end
  MAP -.-> OFM[("OpenFreeMap")]
  MAP -.-> OSRM[("OSRM")]
  UI -.-> WP[("Wikipédia")]
  M -.-> NOM[("Nominatim")]
```

1. O Arduino lê as chaves do joystick e, **só quando algo muda**, manda uma
   linha como `J,1,0,0` (cima acionado) ou `J,0,0,1` (botão apertado).
2. `serial.js` recebe as linhas; `parser.js` interpreta; `joystick.js`
   transforma em comandos (`PREV`, `NEXT`, `SELECT`), repete enquanto o
   joystick fica inclinado e ignora a vibração do botão.
3. O teclado gera os mesmos comandos, para testar sem a placa.
4. `main.js` passa cada comando à máquina de estados (`estado.js`), que
   responde com uma lista de **efeitos** (selecionar um lugar, abrir a rota,
   fechar a rota, mostrar o bairro inteiro).
5. `main.js` executa os efeitos na lista, no mapa, no card e na voz.

O código está explicado em [Aplicação web (JavaScript)](aplicacao-web.md) e o
firmware em [Arduino (joystick)](arduino.md).

## Tecnologias

| Parte           | Tecnologia                                                                  |
| --------------- | --------------------------------------------------------------------------- |
| Joystick        | Arduino Uno (ou compatível), sketch em C++ do Arduino                       |
| Comunicação     | USB serial a 115200 baud, lida pela Web Serial API do navegador             |
| Interface       | HTML, CSS e JavaScript com módulos ES; sem framework e sem etapa de build   |
| Mapa            | MapLibre GL JS 4.7.1, estilo Liberty do OpenFreeMap, prédios em 3D          |
| Rota a pé       | OSRM, pelo servidor público `routing.openstreetmap.de`                      |
| Voz             | Web Speech API (`speechSynthesis`), de preferência com voz neural pt-BR     |
| QR code         | qrcode-generator 1.4.4 (MIT), copiado em `vendor/qrcode.js`                 |
| Testes          | `node:test`, o executor de testes do próprio Node.js                       |

## Serviços externos

O totem precisa de internet, mas foi feito para continuar útil quando um
serviço falha.

| Serviço                        | Para quê                                                  | Se falhar                                                                                   |
| ------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `unpkg.com`                    | baixa a biblioteca MapLibre GL                            | sem mapa; a lista, o card, o QR, a voz e o joystick seguem funcionando, com um aviso na tela |
| `tiles.openfreemap.org`        | estilo e tiles do mapa                                    | idem                                                                                        |
| `routing.openstreetmap.de`     | rota a pé e as curvas narradas pela voz                   | linha reta até o lugar, com aviso; a voz diz só a distância em linha reta                   |
| `nominatim.openstreetmap.org`  | acha a posição do totem pelo endereço, na primeira vez    | fica a posição estimada em `js/config.js`                                                   |
| `pt.wikipedia.org`             | foto dos lugares que não têm arquivo local                | o card e o pino mostram a letra do lugar                                                    |
| Google Maps                    | destino do QR code, aberto no celular de quem lê          | nada muda no totem: o QR é gerado localmente                                                |

## Princípios do projeto

- **Sem build e sem dependências npm.** O totem é um conjunto de arquivos
  estáticos. Qualquer servidor estático serve; não há `npm install`.
- **Funciona pela metade em vez de parar.** Sem mapa, sem rota online, sem
  foto ou sem voz, o resto continua. Erros na serial não derrubam a página, e
  a placa reconecta sozinha quando o cabo volta.
- **Lógica separada da tela.** A máquina de estados, o parser da serial, a
  repetição do joystick, a narração, a escolha da voz e as contas de distância
  não tocam no DOM. Por isso rodam e são testados no Node, sem navegador.
- **Um só lugar para os dados.** `js/config.js` alimenta o totem, os testes e
  o site de apresentação.
- **Código em português.** Nomes de funções, variáveis e comentários seguem o
  idioma do projeto.
