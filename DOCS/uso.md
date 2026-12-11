# Guia de uso

Como o totem se comporta e como operá-lo: as telas, os controles, a voz, a
posição do totem e o que acontece sem internet.

## As telas

### Tela de espera

É a tela inicial. As imagens da pasta `fotos/` passam uma a uma a cada 8 s,
com esmaecimento cruzado e um zoom lento, e a dica "Mexa o joystick para
começar" aparece embaixo. A imagem aparece sempre inteira; quando a proporção
não bate com a tela (ex.: em retrato), uma versão desfocada dela preenche o
fundo.

O primeiro comando (joystick, tecla, clique ou toque) **só tira a tela de
espera**: não troca o lugar nem abre a rota.

### Lista e mapa

- **À esquerda**, o painel com a lista dos lugares. Cada item mostra a foto (ou
  a letra do lugar, de A a O), o nome, o endereço e a distância em linha reta
  com o tempo a pé estimado (ex.: "450 m · ~6 min a pé"). O lugar escolhido
  fica destacado.
- **No painel, abaixo do título**, o chip "Você está aqui: CESAR, Prédio Brum".
- **À direita**, o mapa 3D com um pino redondo (com foto) por lugar e o
  marcador verde do totem. Ao trocar de lugar, a câmera voa até ele.

### Apresentação do lugar

Ao apertar o botão num lugar, antes do caminho, a câmera se aproxima em 3D e
gira devagar em volta dele, por 3,5 s. Uma faixa mostra a foto, o nome e o
endereço, com uma barra de progresso. Enquanto isso, a rota já está sendo
calculada.

- O botão durante a apresentação pula direto para o caminho.
- Cima e baixo trocam de lugar normalmente.
- Com "reduzir movimento" ligado no sistema operacional, a câmera não gira.
- Sem o mapa carregado, a apresentação é pulada.

### Rota

Ao fim da apresentação:

1. o card da rota abre à direita, com a foto, o nome, o endereço, a
   **distância a pé**, o **tempo estimado** e o **QR code**;
2. a câmera recua para enquadrar o caminho;
3. a linha azul se desenha do totem até o lugar, com um bonequinho à frente;
4. ao chegar, o bonequinho continua passeando pela rota, em ciclos de 4 s;
5. a voz narra o caminho (veja [Voz](#voz)).

O card abre na hora, com uma estimativa em linha reta e o aviso "Calculando o
caminho certinho…". Quando o roteamento online responde, os números são
atualizados. Se ele não responder em 5 s, fica a linha reta, com o aviso "Sem
roteamento online — linha reta, só indica a direção."

O **QR code** abre no celular o Google Maps com o caminho a pé do totem até o
lugar.

## Controles

| Ação                              | Joystick                                  | Teclado              | Mouse ou toque                          |
| --------------------------------- | ----------------------------------------- | -------------------- | --------------------------------------- |
| Escolher o lugar                  | cima / baixo (segurando, repete)          | `↑` / `↓`            | clique no item da lista ou no pino      |
| Ver o caminho                     | botão                                     | `Enter`              | clique no item que já está selecionado  |
| Pular a apresentação              | botão                                     | `Enter`              | toque na faixa da apresentação (celular) |
| Voltar (fechar a rota)            | botão de novo                             | `Enter` ou `Esc`     | botão "← Voltar" do card (celular)     |
| Fechar a rota e trocar de lugar   | cima / baixo                              | `↑` / `↓`            | clique em outro item ou pino            |
| Mostrar o bairro inteiro          | —                                         | `Esc`                | —                                       |
| Zoom                              | —                                         | `+` / `−`            | roda do mouse ou pinça                  |
| Ligar ou silenciar a voz          | —                                         | `M`                  | botão 🔊/🔇 na barra inferior           |
| Tirar a tela de espera            | qualquer comando                          | qualquer tecla       | clique ou toque                         |

Detalhes do joystick:

- Inclinado e segurado, a primeira repetição vem depois de 450 ms e as
  seguintes a cada 300 ms.
- A lista é circular: depois do último lugar volta ao primeiro.
- Dois apertos do botão em menos de 200 ms contam como um (vibração da chave).

O teclado espelha o joystick para testar sem a placa. Depois de um clique num
botão da barra, o foco sai dele, para que `Enter` e as setas voltem a mexer na
lista; quem navega com `Tab` mantém o foco normal.

## No celular

Em telas de até 700 px de largura (celular em pé), o painel muda de lugar para
o mapa aparecer:

- **Em cima**, o título e o chip "Você está aqui", menores.
- **Embaixo**, os lugares numa faixa que desliza para os lados. Um toque escolhe
  o lugar e leva o mapa até ele; o botão "Ver o caminho →" (ou outro toque no
  mesmo item) abre a rota.
- **A apresentação** cobre a faixa enquanto a câmera gira; um toque nela pula
  direto para o caminho.
- **O card da rota** sobe por cima da faixa, sem a foto e sem o QR code. No lugar
  deles vêm os botões "← Voltar" e "Abrir no Google Maps".
- **A barra de baixo** mostra só a voz: o botão "Conectar joystick" some.
- **O totem não se arrasta**, para não sair do lugar quando a pessoa arrasta o
  mapa.

O mapa mede o espaço que o cabeçalho e a faixa ocupam (`js/mapa/mapa.js`) e
centraliza os voos e a rota na área livre. O limite de 700 px está em
`css/styles.css` e em `js/util/tela.js`; mude os dois juntos.

## Barra inferior

| Item                     | O que faz                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `↑ ↓` escolher o lugar   | legenda; o glifo pisca quando chega o comando correspondente                                    |
| `●` selecionar           | legenda; pisca a cada aperto do botão                                                           |
| 🗣️ seletor de voz        | escolhe a voz da narração (só aparece com duas ou mais vozes em português)                      |
| 🔊 Voz ligada / 🔇 Voz silenciada | liga ou silencia a narração (tecla `M`)                                                |
| Conectar joystick        | autoriza a porta da placa na primeira vez; mostra "Joystick conectado" quando está ligado       |

Os glifos que piscam ajudam a depurar: se o glifo pisca e a tela não muda, o
problema não está no Arduino.

## Voz

Ao abrir a rota, o totem fala o trajeto em português: o destino, a distância,
o tempo e as curvas. Por exemplo:

> Caminho até Marco Zero, Praça Rio Branco. São cerca de 550 metros, 8 minutos
> a pé. Comece caminhando para o sul na Avenida Cais do Apolo, por 120 metros.
> Vire à esquerda na Rua do Bom Jesus e siga por 130 metros. […] Você chegou em
> Marco Zero. Para levar o caminho no celular, use o código QR na tela.

- A narração é dita **2 vezes**, com uma pausa de 1,5 s, e para.
- Ela para também quando a pessoa troca de lugar, volta, ou quando a tela de
  espera aparece.
- São narradas no máximo 10 manobras; numa rota maior, a voz termina com
  "Depois, siga o caminho azul no mapa."
- Sem roteamento online, a voz diz só a distância em linha reta e avisa que a
  linha no mapa mostra a direção.

**Silenciar:** botão 🔊/🔇 ou tecla `M`. A escolha fica salva no navegador.

**Trocar a voz:** seletor 🗣️, com as vozes em português do computador,
marcadas como mulher ou homem e "IA" (neural). Ao trocar, a voz se apresenta
uma vez ("Olá! Eu sou a voz Francisca.") e a escolha fica salva.

Vozes que costumam existir:

| Navegador / sistema | Vozes                                                                 |
| ------------------- | --------------------------------------------------------------------- |
| Edge                | Francisca e Thalita (mulher, neurais), Antonio (homem, neural)        |
| Chrome              | Google português do Brasil (mulher, neural, online)                   |
| Windows (offline)   | Maria (mulher), Daniel (homem)                                        |

Sem escolha salva, o totem usa a voz mais bem pontuada: primeiro as neurais do
Edge (de preferência a Francisca), depois a do Google, depois as demais. Entre
vozes do mesmo tipo, pt-BR vem antes de Portugal.

> O Chrome só libera o áudio depois de um clique ou uma tecla na página. No
> totem, o clique em **Conectar joystick** já conta.

## Posição do totem

O ponto de partida das rotas é o marcador verde do totem.

1. Na primeira vez, o totem usa a posição estimada de `js/config.js`.
2. Com o mapa carregado, ele procura o endereço da CESAR School
   (`ENDERECO_TOTEM`) no Nominatim e, se achar, usa essa posição.
3. Se ainda não estiver no prédio certo, **arraste o marcador verde** até o
   lugar exato. Rotas, distâncias e QR code passam a usar a nova posição, e uma
   rota aberta é fechada (a origem mudou).

A posição fica salva no navegador (`localStorage`). Passe o mouse sobre o chip
"Você está aqui" para ver de onde ela veio: estimada, pelo endereço ou
ajustada por você.

Para voltar à posição estimada, apague a posição salva no console do navegador
(`F12`) e recarregue a página:

```js
localStorage.removeItem('totem-recife-antigo');
```

## Tempos automáticos

| Sem interação por | O totem                                                                 |
| ----------------- | ----------------------------------------------------------------------- |
| 90 s              | fecha a rota aberta e enquadra o bairro inteiro                         |
| 2 min             | para a voz e mostra a tela de espera                                    |

Qualquer comando do joystick, tecla, clique, toque ou rolagem no mapa reinicia
a contagem. Os tempos ficam em `TEMPOS`, em `js/config.js` (veja
[Configuração](configuracao.md#tempos)).

## Sem internet

| Falhou                       | O que acontece                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| mapa (biblioteca ou tiles)   | aviso no canto inferior direito; lista, distâncias, card, QR code, voz e joystick seguem funcionando |
| roteamento (OSRM)            | linha reta até o lugar, com aviso no card; a voz avisa que não conseguiu calcular as ruas          |
| Wikipédia                    | lugares sem foto local mostram a letra                                                             |
| Nominatim                    | fica a posição estimada (ou a última salva)                                                        |

As fotos locais (`assets/img/`), a tela de espera (`fotos/`), o QR code e o
joystick não dependem de rede. A voz depende do sistema: vozes "online" (como a
do Google e as "Natural" do Edge) precisam de internet; as vozes instaladas no
Windows, não.

## Acessibilidade

- Uma região de status invisível (`aria-live`) anuncia o que acontece para
  leitores de tela: o lugar escolhido, "Calculando o caminho…", a chegada.
- Com "reduzir movimento" ligado no sistema, a câmera não gira na apresentação
  e a rota aparece de uma vez, sem animação.
- Toda a navegação funciona pelo teclado.
