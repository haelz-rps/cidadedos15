# Arduino (joystick)

O Arduino lê o joystick (cima e baixo) e o botão e manda cada mudança ao
navegador pelo cabo USB. Toda a lógica de navegação (repetição ao segurar,
o que o botão faz em cada tela) fica no site: o firmware só informa o estado
das chaves.

## Material

| Item                                   | Observação                                                                                         |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Arduino Uno (ou compatível)            | o projeto está configurado para `arduino:avr:uno`; clones com CH340, FTDI ou CP210x funcionam      |
| Joystick de chaves (tipo fliperama)    | usa as chaves de **cima** e **baixo**; as de esquerda e direita ficam livres                        |
| Botão (push button ou botão de fliperama) | um só, para selecionar e voltar                                                                 |
| Cabo USB de dados                      | alguns cabos só carregam e a placa não aparece no computador                                       |
| Jumpers                                | —                                                                                                  |
| Só na versão v0: resistor de 10 kΩ, LED e resistor de 220 Ω | pull-down do botão e LED indicador (valores usuais)                         |

O joystick precisa ser **digital** (chaves que abrem e fecham). Módulos
analógicos com potenciômetro (como o KY-023) não funcionam com estes sketches
sem mudanças: eles precisam de `analogRead` e de um limiar.

## Qual sketch usar

| Sketch                  | Botão                                                          | LED                                    | Use quando                                   |
| ----------------------- | -------------------------------------------------------------- | -------------------------------------- | -------------------------------------------- |
| `arduino/v1_totem.ino`  | entre o pino 8 e o GND, com o pull-up interno (sem resistor)   | não tem                                | **padrão**: fiação mais simples              |
| `arduino/v0_totem.ino`  | entre o 5V e o pino 8, com resistor de pull-down externo       | pino 11, acende/apaga a cada aperto    | a caixa já tem o botão com pull-down e o LED |

As duas versões mandam exatamente o mesmo protocolo ao site. A diferença é só
a fiação do botão e o LED.

## Fiação

### v1 (padrão)

Todas as entradas usam o resistor de pull-up interno da placa (`INPUT_PULLUP`):
não há resistores externos.

| Pino do Arduino | Liga em                            |
| --------------- | ---------------------------------- |
| 2               | chave de **cima** do joystick      |
| 3               | chave de **baixo** do joystick     |
| 8               | botão                              |
| GND             | o outro terminal de cada chave e do botão (comum) |

```
 Arduino Uno                  Joystick e botão
 ┌─────────┐
 │       2 ├──────────────── chave CIMA  ──┐
 │       3 ├──────────────── chave BAIXO ──┤
 │       8 ├──────────────── BOTÃO       ──┤
 │     GND ├───────────────────────────────┘  (comum)
 └─────────┘
```

**Chaves NA ou NF.** As microchaves de fliperama costumam ter três terminais:
COM (comum), NA (normalmente aberto) e NF (normalmente fechado). Ligue o COM no
GND e o NA **ou** o NF no pino: os dois funcionam, porque o sketch descobre o
nível de repouso de cada direção ao ligar (veja [Calibração](#calibração-do-repouso)).

O **botão** da v1 precisa ficar entre o pino 8 e o GND: apertado, o pino vai a
LOW.

### v0 (botão com pull-down e LED)

O joystick é ligado como na v1 (pinos 2 e 3). Muda o botão, e há um LED:

```
 5V ─── BOTÃO ───┬─── pino 8
                 └─── resistor 10 kΩ ─── GND          (pull-down)

 pino 11 ─── resistor 220 Ω ─── LED (+)   LED (−) ─── GND
```

Apertado, o pino 8 vai a HIGH. Se o seu botão estiver ligado no GND (sem
pull-down), troque `BOTAO_COM_RESISTOR_PULLDOWN` para `false` no topo do
sketch: aí o pino usa o pull-up interno e apertado vale LOW.

O LED troca de estado (acende/apaga) a cada aperto, com 200 ms de intervalo
mínimo. Ele serve só de retorno visual na caixa; o site não depende dele.

### Direção invertida

Numa alavanca de fliperama, empurrar para cima costuma acionar a chave do lado
de baixo (a alavanca gira no meio). Se a lista andar ao contrário, troque os
fios dos pinos 2 e 3, ou troque os valores de `PINO_CIMA` e `PINO_BAIXO` no
sketch.

## Gravar na placa

> **A pasta precisa ter o nome do sketch.** A Arduino IDE e o `arduino-cli`
> só abrem um `.ino` que esteja numa pasta com o mesmo nome
> (`v1_totem/v1_totem.ino`). No repositório, os dois sketches ficam juntos em
> `arduino/`; compilar direto dali dá o erro
> `main file missing from sketch`. Copie o sketch para uma pasta própria antes.

### Arduino IDE 2

1. Crie uma pasta `v1_totem` (fora do repositório) e copie
   `arduino/v1_totem.ino` para dentro dela. Outra forma: **Arquivo → Novo
   sketch**, cole o conteúdo do arquivo e salve como `v1_totem`.
2. Abra `v1_totem/v1_totem.ino` na IDE.
3. **Ferramentas → Placa → Arduino AVR Boards → Arduino Uno.**
4. **Ferramentas → Porta**: escolha a porta da placa (`COM3`, `COM4`… no
   Windows; `/dev/cu.usbmodem…` ou `/dev/cu.usbserial…` no macOS;
   `/dev/ttyACM0` ou `/dev/ttyUSB0` no Linux).
5. Clique em **Carregar** (seta para a direita).
6. Para conferir, abra o **Monitor Serial** a **115200 baud** e mexa o
   joystick: devem aparecer linhas como `J,1,0,0`. **Feche o Monitor Serial
   depois**, senão o site não consegue abrir a porta.

Se você abrir `arduino/v1_totem.ino` direto, a IDE oferece criar a pasta e
mover o arquivo. Isso funciona, mas muda o arquivo de lugar no repositório.

### arduino-cli

O `arduino-cli` também vem dentro da Arduino IDE 2. Troque `<PORTA>` pela
porta da placa:

```bash
arduino-cli core install arduino:avr                     # só na primeira vez
mkdir -p ~/v1_totem && cp arduino/v1_totem.ino ~/v1_totem/
arduino-cli board list                                   # mostra as portas
arduino-cli compile --fqbn arduino:avr:uno ~/v1_totem
arduino-cli upload  --fqbn arduino:avr:uno -p <PORTA> ~/v1_totem
arduino-cli monitor -p <PORTA> -c baudrate=115200        # Ctrl+C para sair
```

Compilados para o Uno, os dois sketches ocupam menos de 9% da memória de
programa (cerca de 2,7 KB).

### VS Code

O repositório traz a configuração da extensão Arduino do VS Code:

- `arduino/.vscode/arduino.json` escolhe a placa `arduino:avr:uno` e o sketch
  **`v0_totem.ino`**. Para gravar a v1, troque o campo `"sketch"` para
  `"v1_totem.ino"`.
- `.vscode/settings.json`, na raiz, aponta para o `arduino-cli` instalado em
  `C:\Program Files\Arduino CLI` (Windows). Ajuste o caminho na sua máquina.

## Protocolo serial

| Parâmetro      | Valor                                                       |
| -------------- | ----------------------------------------------------------- |
| Velocidade     | 115200 baud (8 bits, sem paridade, 1 stop bit)              |
| Formato        | uma linha de texto por mudança: `J,<y>,0,<b>` + `\r\n`      |
| `y`            | `1` = cima acionado, `-1` = baixo acionado, `0` = centro    |
| terceiro campo | reservado para o eixo X; hoje é sempre `0`                  |
| `b`            | `1` = botão apertado, `0` = solto                           |
| Quando envia   | **só quando `y` ou `b` muda**; nada é enviado em repouso    |

Exemplos:

| Linha       | Significado                                  |
| ----------- | -------------------------------------------- |
| `J,1,0,0`   | inclinou para cima                           |
| `J,0,0,0`   | voltou ao centro (e o botão está solto)      |
| `J,-1,0,0`  | inclinou para baixo                          |
| `J,0,0,1`   | apertou o botão                              |
| `J,0,0,0`   | soltou o botão                               |

Se cima e baixo estiverem acionados ao mesmo tempo, vale baixo (`-1`).

### Como o site interpreta

O firmware manda o estado cru das chaves; o site decide o que ele significa
(`js/controles/parser.js` e `js/controles/joystick.js`):

| Evento                                | Comando        |
| ------------------------------------- | -------------- |
| `y` passa a `1`                       | `PREV` (sobe na lista) |
| `y` passa a `-1`                      | `NEXT` (desce na lista) |
| `y` continua em `±1`                  | repete o comando: o primeiro depois de 450 ms, os seguintes a cada 300 ms |
| `y` volta a `0`                       | para a repetição |
| `b` vai de `0` a `1` (borda de subida) | `SELECT`, desde que tenham passado 200 ms do último |

Como a repetição é feita no site, o Arduino não precisa mandar nada enquanto o
joystick fica parado inclinado. Os tempos estão em `TEMPOS` (`js/config.js`).

O site também aceita linhas com as palavras `PREV`, `NEXT` e `SELECT`, em
qualquer caixa, uma por linha. Assim, outro sketch (por exemplo, com três
botões separados) pode controlar o totem sem mudar o site. Linhas fora desses
formatos são ignoradas.

## Como o firmware funciona

### Calibração do repouso

No `setup()`, depois de 50 ms para os pull-ups estabilizarem, o sketch lê o
nível de cada direção com o joystick parado e guarda esse nível como
**repouso**. No `loop()`, uma direção está acionada quando o pino está no nível
**oposto** ao de repouso. É por isso que chaves NA e NF funcionam sem mudar o
código.

Consequência: **não segure o joystick enquanto a placa liga.** O Arduino Uno
reinicia sempre que uma porta serial é aberta, ou seja, toda vez que o site
conecta. Se o joystick estiver inclinado nesse momento, a posição inclinada
vira o "repouso" e a lista anda sozinha até a placa reiniciar de novo. Para
corrigir, solte o joystick e replugue o cabo.

### Anti-repique do botão

Chaves mecânicas vibram por alguns milissegundos ao fechar. Há duas proteções:

- **v1:** a leitura do botão só vale depois de ficar estável por 30 ms;
- **site:** dois apertos em menos de 200 ms viram um só `SELECT`.

Na v0, o LED usa o mesmo intervalo de 200 ms para não piscar com a vibração.

### Laço principal

O `loop()` roda a cada 10 ms: lê as direções, lê o botão, e só se algo mudou
desde a última mensagem envia a linha `J,y,0,b` com `Serial.print` e
`Serial.println`.

## Adaptar o firmware

| Quero…                         | Onde mexer                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| usar outros pinos              | constantes `PINO_CIMA`, `PINO_BAIXO`, `PINO_BOTAO` (e `PINO_LED` na v0)                                         |
| inverter cima e baixo          | troque os valores de `PINO_CIMA` e `PINO_BAIXO`                                                                |
| usar outra placa               | qualquer placa com 3 entradas digitais e USB serial; mantenha 115200 baud e o formato da linha                 |
| mandar o eixo X                | o sketch e o site: hoje `parser.js` só aceita `0` no terceiro campo (`/^J,(-?1\|0),0,(0\|1)$/`)                |
| ligar mais botões              | mande palavras (`PREV`, `NEXT`, `SELECT`) ou crie um comando novo (veja [Aplicação web](aplicacao-web.md#como-estender)) |

Ao mudar o protocolo, atualize também os testes de `test/controles.test.js`.

## Testar sem o site

1. Grave o sketch e abra o Monitor Serial a 115200 baud.
2. Mexa o joystick e aperte o botão: cada mudança deve gerar uma linha
   (`J,1,0,0`, `J,0,0,0`, `J,0,0,1`…).
3. Parado, nada deve aparecer. Se aparecer `J,1,0,0` sem ninguém mexer, o
   joystick estava inclinado ao ligar, ou um fio está solto.
4. Feche o Monitor Serial antes de voltar ao site.

No site, as linhas recebidas aparecem no console do navegador (`F12`) como
`[Arduino] recebido: "J,1,0,0\r"`, e cada comando como `[Comando] PREV`.

Outros problemas: [Solução de problemas](problemas.md#joystick-e-arduino).
