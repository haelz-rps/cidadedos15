
const bool BOTAO_COM_RESISTOR_PULLDOWN = true;

const int PINO_CIMA  = 2;
const int PINO_BAIXO = 3;
const int PINO_BOTAO = 8;
const int PINO_LED   = 11;

int ultimoY = 0;
int ultimoB = 0;

bool ledAceso = false;
bool botaoAnterior = false;
unsigned long tUltimoClique = 0;

bool botaoApertado() {
  if (BOTAO_COM_RESISTOR_PULLDOWN) return digitalRead(PINO_BOTAO) == HIGH;
  return digitalRead(PINO_BOTAO) == LOW;
}

void setup() {
  pinMode(PINO_CIMA, INPUT_PULLUP);
  pinMode(PINO_BAIXO, INPUT_PULLUP);
  pinMode(PINO_BOTAO, BOTAO_COM_RESISTOR_PULLDOWN ? INPUT : INPUT_PULLUP);
  pinMode(PINO_LED, OUTPUT);
  digitalWrite(PINO_LED, LOW);
  Serial.begin(115200);

  botaoAnterior = botaoApertado(); 
}

void loop() {
  // Joystick
  int y = 0;
  if (digitalRead(PINO_CIMA) == LOW)  y = 1;
  if (digitalRead(PINO_BAIXO) == LOW) y = -1;


  bool botao = botaoApertado();
  if (botao && !botaoAnterior && millis() - tUltimoClique > 200) {
    ledAceso = !ledAceso;
    digitalWrite(PINO_LED, ledAceso ? HIGH : LOW);
    tUltimoClique = millis();
  }
  botaoAnterior = botao;
  int b = botao ? 1 : 0;

  // Envia para o site quando algo muda: J,y,0,b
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
