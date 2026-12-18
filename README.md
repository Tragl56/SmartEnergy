# SmartEnergy — monitoramento com Arduino e painel meteorológico

Protótipo em equipe que explora leituras de temperatura, umidade e movimento com Arduino, DHT22 e PIR. Um LED representa o acionamento de um equipamento; o projeto não controla um ar-condicionado real.

O repositório contém **duas demonstrações independentes**:

- **Arduino/Wokwi:** lê os sensores simulados, calcula médias das até dez últimas leituras válidas e envia mensagens ao monitor serial. O PIR inicia uma janela ativa de 250 segundos; uma média de temperatura igual ou superior a 24 °C acende o LED.
- **Node-RED:** consulta o tempo atual da cidade configurada na API OpenWeather e apresenta temperatura e umidade externas em indicadores. O fluxo atual **não recebe dados do Arduino** e seus controles visuais não comandam o LED ou um equipamento físico.

## Circuito e funcionamento

| Componente | Ligação |
|---|---|
| DHT22 | dados no pino 2; alimentação e terra conforme `Wokwi/diagram.json` |
| PIR | saída no pino 3; alimentação e terra |
| LED | ânodo no pino 4 e cátodo ao GND por resistor de 1 kΩ |

Quando há movimento com o sistema inativo, uma nova janela começa e as leituras anteriores são descartadas. O DHT22 é lido a cada dois segundos durante a janela; a média inicial usa apenas amostras válidas já obtidas. Na expiração da janela ou em falha de leitura, o LED é desligado. Uma detecção presente após o fim da janela pode iniciar outra janela. O tempo não é reiniciado por movimento enquanto a janela está ativa.

## Executar a simulação Arduino

Abra [`Wokwi/sketch.ino`](Wokwi/sketch.ino), [`Wokwi/diagram.json`](Wokwi/diagram.json) e [`Wokwi/libraries.txt`](Wokwi/libraries.txt) em um projeto Arduino Uno no Wokwi, ou consulte o endereço original em [`Wokwi/wokwi-project.txt`](Wokwi/wokwi-project.txt). Ajuste os sensores simulados e observe o monitor serial em 9600 baud.

Para compilar com PlatformIO:

```sh
pio run
```

A configuração em [`platformio.ini`](platformio.ini) instala a biblioteca DHT necessária. A compilação verifica o firmware; ela não substitui o teste do circuito em um simulador ou dispositivo físico.

## Executar o painel Node-RED

1. Instale Node-RED e o pacote `node-red-dashboard` compatível com o fluxo (dashboard clássico).
2. Configure as variáveis de ambiente **no processo que inicia o Node-RED**: `OPENWEATHER_API_KEY` com uma chave própria e, opcionalmente, `OPENWEATHER_CITY` (padrão `Sao Paulo`). Não publique chaves em arquivos, capturas ou logs.
3. Importe [`Node-red.json`](Node-red.json), faça deploy e acione o nó de entrada manual. O fluxo valida a resposta antes de atualizar os indicadores.

O fluxo envia o nome da cidade e a chave à OpenWeather. O painel usa dados externos, não os sensores DHT22/PIR. A chave que já constava de versões antigas do repositório deve ser revogada e substituída pelo titular; apagá-la dos arquivos atuais não a remove do histórico Git.

## Limitações e próximos passos

- Este é um protótipo educacional. O LED é uma simulação e não há integração com rede elétrica nem controle real de climatização.
- Implementar e testar a integração serial ou outra ponte entre Arduino e Node-RED é um trabalho futuro.
- Calibração do sensor, recuperação de falhas, filtragem de ruído e consumo energético ainda exigem validação em hardware real.

## Equipe

Arthur Koga · Gabriel Benjamim · Henry Ribeiro · Murilo José · Luiz Felipe dos Santos
