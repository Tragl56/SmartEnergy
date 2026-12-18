#include <DHT.h>

const int PIR_PIN = 3, LED_PIN = 4;
DHT dht(2, DHT22);
const unsigned long activeTime = 250000, readInterval = 2000;
const float turnOnTemp = 24.0, turnOffTemp = 23.0;
const int numReadings = 10;
float temperatures[numReadings] = {}, humidities[numReadings] = {};
float tempTotal = 0, humTotal = 0, tempAverage = 0, humAverage = 0;
int readIndex = 0, readingCount = 0;
bool active = false, ledOn = false, validReading = false;
unsigned long startTime = 0, lastReadTime = 0;

// Uma linha JSON completa por mensagem; valores nulos indicam leitura indisponível.
void publishState(bool motion) {
  Serial.print(F("{\"active\":")); Serial.print(active ? F("true") : F("false"));
  Serial.print(F(",\"motion\":")); Serial.print(motion ? F("true") : F("false"));
  Serial.print(F(",\"led\":")); Serial.print(ledOn ? F("true") : F("false"));
  Serial.print(F(",\"temperature\":"));
  if (validReading) Serial.print(tempAverage, 2); else Serial.print(F("null"));
  Serial.print(F(",\"humidity\":"));
  if (validReading) Serial.print(humAverage, 2); else Serial.print(F("null"));
  Serial.println(F("}"));
}

void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
}

void loop() {
  unsigned long now = millis();
  bool motion = digitalRead(PIR_PIN) == HIGH;
  if (motion && !active) {
    active = true; startTime = now; validReading = false;
    readIndex = 0; readingCount = 0; tempTotal = 0; humTotal = 0;
    for (int i = 0; i < numReadings; i++) { temperatures[i] = 0; humidities[i] = 0; }
    publishState(motion);
  }
  if (active && now - startTime >= activeTime) {
    active = false; ledOn = false; validReading = false;
    digitalWrite(LED_PIN, LOW);
    publishState(motion);
  }
  if (now - lastReadTime >= readInterval) {
    lastReadTime = now;
    if (active) {
      float temperature = dht.readTemperature(), humidity = dht.readHumidity();
      validReading = !isnan(temperature) && !isnan(humidity);
      if (validReading) {
        tempTotal += temperature - temperatures[readIndex];
        humTotal += humidity - humidities[readIndex];
        temperatures[readIndex] = temperature; humidities[readIndex] = humidity;
        readIndex = (readIndex + 1) % numReadings;
        if (readingCount < numReadings) readingCount++;
        tempAverage = tempTotal / readingCount; humAverage = humTotal / readingCount;
        if (!ledOn && tempAverage >= turnOnTemp) ledOn = true;
        else if (ledOn && tempAverage <= turnOffTemp) ledOn = false;
      } else ledOn = false;
      digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
    }
    publishState(motion);
  }
}
