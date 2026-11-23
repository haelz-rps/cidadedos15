
const int PINO_CIMA  = 2;
const int PINO_BAIXO = 3;
const int PINO_BOTAO = 8;

int ultimoY = 0;
int ultimoB = 0;


bool botaoLido = false;
bool botaoEstavel = false;
unsigned long tMudou = 0;

void setup() {
  pinMode(PINO_CIMA, INPUT_PULLUP);
  pinMode(PINO_BAIXO, INPUT_PULLUP);
  pinMode(PINO_BOTAO, INPUT_PULLUP);
  Serial.begin(115200);


  botaoLido = (digitalRead(PINO_BOTAO) == LOW);
  botaoEstavel = botaoLido;
}

void loop() {

  int y = 0;
  if (digitalRead(PINO_CIMA) == LOW)  y = 1;
  if (digitalRead(PINO_BAIXO) == LOW) y = -1;


  bool leitura = (digitalRead(PINO_BOTAO) == LOW);
  if (leitura != botaoLido) {
    botaoLido = leitura;
    tMudou = millis();
  }
  if (millis() - tMudou > 30) {
    botaoEstavel = botaoLido;
  }

  int b = 0;
  if (botaoEstavel) b = 1;


  if (y != ultimoY || b != ultimoB) {
    Serial.print("J,");
    Serial.print(y);
    Serial.print(",0,");
    Serial.println(b);
    ultimoY = y;
    ultimoB = b;
  }

  delay(10);
}
