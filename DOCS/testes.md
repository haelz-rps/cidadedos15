# Testes

Os testes automáticos rodam no Node.js, sem navegador e sem a placa, com o
executor nativo `node:test`. Não há dependências para instalar.

## Rodar

```bash
npm test                                   # todos os arquivos de test/
node --test test/estado.test.js            # um arquivo só
node --test --test-name-pattern="anti-repique"   # só os testes com esse nome
```

Requisito: Node.js 20 ou mais novo.

São 45 testes, que levam cerca de 9 s. Quase todo esse tempo é dos testes de
voz, que esperam as pausas reais entre as repetições da narração.

## O que cada arquivo cobre

| Arquivo                     | Cobre                                                                                                                         |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `test/estado.test.js`       | máquina de estados: começo na visão geral, lista circular, abrir e fechar a rota, trocar de lugar com a rota aberta, inatividade, clique direto, comando desconhecido |
| `test/controles.test.js`    | linhas `J,y,0,b` do Arduino (inclusive com `\r`), palavras de depuração, ruído ignorado; repetição ao segurar, borda de subida do botão, anti-repique |
| `test/serial.test.js`       | escolha da porta serial: placa Arduino e clones primeiro, depois qualquer USB, depois a primeira                              |
| `test/narracao.test.js`     | distâncias e minutos por extenso, pontos cardeais, preposição da via, frases de manobra, fusão de passos curtos, narração sem roteamento, extração dos passos do OSRM, preferência de voz neural |
| `test/voz.test.js`          | gênero e rótulo das vozes, só vozes em português, voz preferida, narração dita exatamente 2 vezes, parar, silenciar, voz salva |
| `test/config.test.js`       | dados de `js/config.js`: campos preenchidos, ids e nomes únicos, lugares dentro do Recife Antigo, sem pinos sobrepostos, até 26 lugares, fotos locais com nome válido, imagens da tela de espera existentes, tempos coerentes |
| `test/site.test.js`         | site de apresentação: toda imagem, estilo, script e módulo referenciado em `site/index.html`, `site/site.css` e `site/site.js` existe |

## Por que dá para testar sem navegador

A lógica fica em módulos que não tocam no DOM, no mapa nem na rede
(`estado.js`, `parser.js`, `joystick.js`, `narracao.js`, `geo.js`…). Onde o
código precisa do navegador, a dependência é injetada ou simulada:

- **Relógio:** `criarJoystick` recebe o tempo como parâmetro
  (`processar(ev, t)`, `tique(t)`), então o teste controla o tempo sem esperar.
- **Sintetizador de voz:** `test/voz.test.js` cria um `speechSynthesis` e um
  `SpeechSynthesisUtterance` falsos em `globalThis`, que registram o que foi
  falado e "terminam" cada fala no microtask seguinte.
- **localStorage:** simulado com um objeto simples; `lerJSON` e `gravarJSON`
  também aceitam um `storage` como parâmetro.
- **Portas seriais:** objetos com um `getInfo()` falso.
- **Fotos:** `resolverFoto(lugar, deps)` aceita `tentarImagem` e
  `buscarWikipedia` substitutos.

## Escrever um teste

Crie `test/<assunto>.test.js`; o `npm test` acha o arquivo sozinho.

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarDistancia } from '../js/util/geo.js';

test('distâncias curtas arredondam para dezenas de metros', () => {
  assert.equal(formatarDistancia(123), '120 m');
  assert.equal(formatarDistancia(1500), '1,5 km');
});
```

Dicas:

- Escreva o nome do teste como uma frase sobre o comportamento, em português.
- Ao mudar o protocolo serial, a máquina de estados ou o formato de
  `js/config.js`, atualize o teste correspondente na mesma mudança.
- Se um módulo novo precisar do navegador, separe a parte pura numa função
  exportada e teste essa parte.

## Roteiro de teste manual

Os testes automáticos não cobrem o mapa, a Web Serial nem a fala de verdade.
Antes de uma apresentação, confira no Chrome ou no Edge:

1. **Tela de espera:** a página abre nela; as imagens trocam a cada 8 s; a
   primeira tecla só tira a tela de espera.
2. **Teclado:** `↑ ↓` trocam o lugar e a câmera voa; `Enter` mostra a
   apresentação, depois o card, a linha e o bonequinho; `Enter` de novo volta;
   `Esc` enquadra o bairro inteiro; `+ −` dão zoom; `M` silencia.
3. **Voz:** a narração é dita duas vezes e para; trocar de lugar a interrompe;
   o seletor troca a voz e ela se apresenta.
4. **QR code:** abre no celular o Google Maps com o caminho a pé até o lugar.
5. **Joystick:** conecta sozinho ao recarregar a página; segurar repete; o
   botão seleciona e volta; puxar e replugar o cabo reconecta.
6. **Sem internet:** com a rede desligada e a página recarregada, aparece o
   aviso do mapa e a lista, o card, o QR code e o joystick continuam
   funcionando.
7. **Inatividade:** depois de 90 s a rota fecha; depois de 2 min volta a tela
   de espera.
