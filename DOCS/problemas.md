# Solução de problemas

Sintomas comuns, a causa provável e o que fazer. Para investigar, o console do
navegador (`F12`) mostra as linhas que chegam da placa e os comandos que o
totem recebe (veja [Depuração](aplicacao-web.md#depuração)).

## Servidor e navegador

**A página fica em branco ou o console mostra erro de módulo ou de CORS.**
O `index.html` foi aberto com dois cliques (`file://`), e o navegador bloqueia
módulos ES assim. Sirva o projeto com `npm start` ou
`python3 -m http.server 3000` e abra `http://localhost:3000`.

**O `npm start` pergunta se pode instalar o `serve`.**
É o `npx` baixando o servidor na primeira vez. Responda `y`, ou use o Python.

**O totem abriu em outra porta.**
O `serve` escolhe outra porta quando a 3000 está ocupada. Funciona do mesmo
jeito, mas a política `SerialAllowAllPortsForUrls` precisa ter o endereço com
a porta certa.

**Mudei um arquivo e nada mudou na tela.**
Cache do navegador: recarregue com `Ctrl+Shift+R` (`Cmd+Shift+R` no macOS).

## Joystick e Arduino

**O botão diz "Joystick: use Chrome/Edge" e fica desativado.**
O navegador não oferece a Web Serial. Use Chrome ou Edge no computador e abra
por `http://localhost` (ou `https://`): pelo IP da rede a Web Serial não fica
disponível.

**"Não foi possível ler o joystick: Failed to open serial port…"**
Outra coisa está usando a porta: o Monitor Serial da Arduino IDE, outra aba ou
janela com o totem, ou outro programa. Feche-os e clique em **Conectar
joystick** de novo (ou replugue a placa).

**A placa não aparece na lista de portas.**
- Troque o cabo: alguns cabos USB só carregam e não transmitem dados.
- Clones com chip CH340 podem precisar do driver do fabricante (WCH) no
  Windows ou em versões antigas do macOS.
- No Linux, o usuário precisa ter acesso à porta serial (grupo `dialout`):
  `sudo usermod -aG dialout $USER` e entre de novo na sessão.

**"Conexão cancelada: nenhuma porta foi escolhida."**
A janela de portas foi fechada sem escolher nenhuma. Clique em **Conectar
joystick** de novo.

**"Joystick conectado", mas nada acontece.**
1. Veja no console se aparecem linhas `[Arduino] recebido: …` ao mexer o
   joystick.
2. Se não aparece nada: confira se o sketch foi gravado, a fiação e o cabo.
   Grave de novo e teste no Monitor Serial (veja
   [Testar sem o site](arduino.md#testar-sem-o-site)).
3. Se aparecem linhas, mas nunca `[Comando] …`: o formato está fora do
   protocolo (ex.: velocidade diferente de 115200 baud gera caracteres
   estranhos). Confira o [protocolo](arduino.md#protocolo-serial). Lembre que
   soltar o joystick ou o botão também gera uma linha, mas não um comando, e
   que o primeiro comando com a tela de espera ativa só a tira, sem registro
   no console.

**A lista anda sozinha, sem ninguém mexer.**
O joystick estava inclinado quando a placa ligou ou quando o site conectou (o
Arduino Uno reinicia ao abrir a porta), e a posição inclinada virou o
"repouso". Solte o joystick e replugue o cabo. Se continuar, há uma chave presa
ou com defeito: teste no Monitor Serial.

**A lista anda ao contrário.**
Troque os fios dos pinos 2 e 3, ou os valores de `PINO_CIMA` e `PINO_BAIXO` no
sketch.

**O botão não responde.**
A fiação e o sketch não combinam:
- `v1_totem.ino` espera o botão entre o pino 8 e o **GND** (apertado = LOW);
- `v0_totem.ino` espera o botão entre o **5V** e o pino 8, com resistor de
  pull-down (apertado = HIGH).

Grave o sketch que corresponde à fiação, ou, na v0, troque
`BOTAO_COM_RESISTOR_PULLDOWN` para `false`.

**O botão dispara sozinho ou de forma aleatória.**
O pino 8 está "flutuando": o sketch v0 (sem pull-up) com o botão ligado no GND
e sem resistor de pull-down. Use a v1, ou ponha o resistor de pull-down.

**A gravação falha com "main file missing from sketch".**
O `.ino` precisa estar numa pasta com o mesmo nome. Copie
`arduino/v1_totem.ino` para `v1_totem/v1_totem.ino` e grave dali (veja
[Gravar na placa](arduino.md#gravar-na-placa)).

**A gravação falha com porta ocupada ou acesso negado.**
O totem aberto no navegador conecta sozinho e fica com a porta. Feche a aba do
totem (e o Monitor Serial) antes de gravar.

## Mapa e rota

**Aviso "Não consegui carregar o mapa (…)".**
Sem internet, ou a rede bloqueia `unpkg.com` ou `tiles.openfreemap.org` (comum
em redes de instituições). A lista, o card, o QR code e o joystick continuam
funcionando. Confira a conexão e recarregue a página.

**O card avisa "Sem roteamento online — linha reta, só indica a direção."**
O servidor público de rotas (`routing.openstreetmap.de`) não respondeu em 5 s.
É um serviço gratuito, sem garantia de disponibilidade; tente de novo em
alguns minutos.

**A rota dá uma volta grande para chegar a um lugar próximo.**
A coordenada do lugar caiu dentro de um prédio ou num caminho interno. Mova o
ponto para a entrada, em `js/config.js` (veja
[Adicionar ou editar um lugar](configuracao.md#adicionar-ou-editar-um-lugar)).

**As rotas partem do lugar errado.**
A posição do totem está errada. Arraste o marcador verde até o prédio certo
(ela fica salva), ou apague a posição salva com
`localStorage.removeItem('totem-recife-antigo')` no console e recarregue.

**A câmera centraliza os lugares atrás do painel.**
A largura do painel mudou no CSS sem ajustar o padding do mapa em
`js/mapa/mapa.js` (veja [Visual](configuracao.md#visual)).

## Voz

**A voz não fala.**
- A voz está silenciada: o botão mostra 🔇. Aperte-o ou a tecla `M`.
- Ainda não houve clique nem tecla na página: o Chrome bloqueia o áudio até o
  primeiro gesto. Clique uma vez na tela.
- O volume do computador está baixo ou mudo.
- A voz escolhida é "online" (Google, ou "Natural" do Edge) e a internet caiu:
  escolha uma voz instalada no sistema, como Maria ou Daniel no Windows.

**O botão de voz não aparece.**
O navegador não tem síntese de voz (Web Speech API).

**O seletor de voz não aparece.**
Há menos de duas vozes em português no computador. No Windows, instale outras
em Configurações → Hora e idioma → Fala → Adicionar vozes. Use o Edge para ter
as vozes neurais (Francisca, Thalita, Antonio).

**As setas trocam a voz em vez do lugar.**
O foco ficou no seletor de voz (navegação com `Tab`). Aperte `Tab` até sair
dele, ou clique no mapa.

## Fotos e conteúdo

**A foto local de um lugar não aparece.**
O arquivo precisa se chamar exatamente `assets/img/<id>.jpg`, em minúsculas e
com extensão `.jpg`. Rode `npm test`: ele aponta o nome errado. Depois,
recarregue com `Ctrl+Shift+R`.

**A foto da Wikipédia é de outro lugar.**
O primeiro título de `wiki` que tem imagem vence. Reordene os títulos em
`js/config.js` ou ponha uma foto local, que tem prioridade.

**A tela de espera não mostra uma imagem.**
O caminho em `IMAGENS_DESCANSO` não bate com o arquivo em `fotos/`. Rode
`npm test`.

## Testes

**`npm test` falha num teste de `config.test.js`.**
A mensagem diz o lugar e o problema. Exemplo: "marco-zero está fora do bairro
… (lon e lat trocados?)" quase sempre é a longitude e a latitude invertidas.

**Os testes demoram uns 9 segundos.**
É normal: os testes de voz esperam as pausas reais entre as repetições.
