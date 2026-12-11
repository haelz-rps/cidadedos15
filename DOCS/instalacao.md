# Instalação

Este guia leva do código ao totem funcionando: primeiro no seu computador,
depois no computador que fica exposto ao público.

## Requisitos

### Para rodar a aplicação

- **Chrome ou Edge** no computador (versões recentes). Em outros navegadores o
  totem abre, mas sem joystick, porque a Web Serial API só existe no Chrome e
  no Edge. Dá para usar pelo teclado.
- **Um servidor estático.** Serve qualquer um: Node.js 20 ou mais novo
  (`npm start`), Python 3 ou a extensão Live Server do VS Code.
- **Internet**, para o mapa, a rota a pé e as fotos da Wikipédia. Sem rede, o
  totem funciona em modo reduzido (veja [Guia de uso](uso.md#sem-internet)).
- **Node.js 20 ou mais novo** também para rodar os testes.

### Para o joystick

- Arduino Uno ou compatível (clones com chip CH340 funcionam);
- joystick de chaves (tipo fliperama) e um botão;
- cabo USB **de dados** (alguns cabos só carregam);
- Arduino IDE 2 ou `arduino-cli`.

Material e fiação em [Arduino (joystick)](arduino.md).

## 1. Baixar o código

```bash
git clone https://github.com/haelz-rps/cidadedos15.git
cd cidadedos15
```

Não há `npm install`: o projeto não tem dependências.

## 2. Servir a aplicação

O projeto usa módulos ES, então **não funciona abrindo o `index.html` com dois
cliques**: o navegador bloqueia módulos carregados de `file://`. Rode um
servidor estático na raiz do projeto:

```bash
npm start                      # usa "npx serve ." (pede confirmação na primeira vez)
# ou
python3 -m http.server 3000    # no Windows: python -m http.server 3000
# ou
# extensão Live Server do VS Code: botão "Go Live"
```

O `serve` usa a porta 3000; se ela estiver ocupada, ele escolhe outra e mostra
qual no terminal.

## 3. Abrir no navegador

Abra `http://localhost:3000` no **Chrome ou Edge**.

O totem abre na tela de espera. Aperte uma tecla ou clique para ver o mapa;
use `↑ ↓` para escolher um lugar e `Enter` para ver o caminho.

> **Use `localhost`.** A Web Serial só funciona em páginas seguras: `localhost`
> ou `https://`. Aberto pelo IP da rede (ex.: `http://192.168.0.10:3000`), o
> totem funciona pelo teclado, mas o botão do joystick fica desativado com o
> texto "Joystick: use Chrome/Edge".

O site de apresentação fica em `http://localhost:3000/site/` (veja
[Site de apresentação](site.md)).

## 4. Gravar o Arduino

Resumo (o passo a passo completo está em [Arduino (joystick)](arduino.md)):

1. Monte a fiação: chave de cima no pino 2, chave de baixo no pino 3, botão no
   pino 8, comuns no GND.
2. Copie `arduino/v1_totem.ino` para uma pasta chamada `v1_totem` (a IDE exige
   que a pasta tenha o nome do sketch).
3. Na Arduino IDE, escolha a placa **Arduino Uno** e a porta, e clique em
   **Carregar**.
4. **Feche o Monitor Serial** da IDE: a porta só pode ter um dono, e o site não
   conecta se ela estiver aberta.

## 5. Conectar o joystick

**Só na primeira vez:** clique em **Conectar joystick**, na barra inferior, e
escolha a porta da placa. O navegador guarda essa permissão para o site.

Daí em diante a conexão é **automática**:

- ao abrir a página, o site acha a placa e conecta sozinho;
- se o cabo sair e voltar, ele reconecta quando a placa for plugada de novo;
- com várias portas autorizadas, prefere a de uma placa Arduino (inclusive
  clones CH340, FTDI e CP210x).

A barra inferior mostra **Joystick conectado** quando deu certo. Os glifos
`↑ ↓ ●` da barra piscam a cada comando que chega.

> Não segure o joystick nem o botão no momento em que o site conecta: ao abrir
> a porta, o Arduino Uno reinicia e lê a posição de repouso das chaves.

## 6. Preparar o computador do totem

### Tela cheia

Para testar, `F11` deixa o navegador em tela cheia. No totem, prefira o modo
quiosque, que esconde barras e atalhos:

```bash
# Windows (Chrome)
"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk http://localhost:3000
# macOS (Chrome)
open -a "Google Chrome" --args --kiosk http://localhost:3000
```

No Edge, use `msedge --kiosk http://localhost:3000 --edge-kiosk-type=fullscreen`.
Feche o navegador por completo antes (todas as janelas): se ele já estiver
aberto, o comando abre uma janela comum, sem o modo quiosque.

### Conectar o joystick sem nenhum clique

O navegador não deixa um site abrir uma porta serial sem autorização. Num
totem, dá para autorizar o endereço do site uma vez, pela política
`SerialAllowAllPortsForUrls`; aí nem o primeiro clique é necessário.

**Windows**, num PowerShell **como administrador** (troque a porta, se for
outra):

```powershell
# Chrome
New-Item -Path "HKLM:\SOFTWARE\Policies\Google\Chrome\SerialAllowAllPortsForUrls" -Force
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Google\Chrome\SerialAllowAllPortsForUrls" -Name "1" -Value "http://localhost:3000"
# Edge
New-Item -Path "HKLM:\SOFTWARE\Policies\Microsoft\Edge\SerialAllowAllPortsForUrls" -Force
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Edge\SerialAllowAllPortsForUrls" -Name "1" -Value "http://localhost:3000"
```

**Linux (Chrome)**, crie `/etc/opt/chrome/policies/managed/totem.json`:

```json
{ "SerialAllowAllPortsForUrls": ["http://localhost:3000"] }
```

Reinicie o navegador e confira em `chrome://policy` (ou `edge://policy`).

O endereço da política precisa ser **exatamente** o que o navegador abre,
porta incluída.

### Voz

O Chrome só libera o áudio depois de um clique ou uma tecla na página. Quando o
joystick é conectado pelo botão, esse clique já conta. Com a política acima
não há clique, então a voz só começa depois do primeiro clique ou tecla:
ao ligar o totem, dê um clique na tela.

### Antes de abrir ao público

- [ ] servidor rodando e página aberta em `http://localhost:<porta>`;
- [ ] **Joystick conectado** na barra inferior; cima, baixo e botão respondem;
- [ ] mapa carregado (sem aviso de erro no canto inferior direito);
- [ ] o marcador verde do totem está no prédio certo (se não, arraste-o; veja
      [Guia de uso](uso.md#posição-do-totem));
- [ ] uma rota abre, desenha a linha azul e a voz fala;
- [ ] o QR code abre o caminho no celular;
- [ ] o volume do computador está ligado.
