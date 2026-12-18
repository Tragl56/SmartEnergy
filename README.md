# SmartEnergy — monitoramento com Arduino e painel meteorológico

Protótipo em equipe que explora leituras de temperatura, umidade e movimento com Arduino, DHT22 e PIR. Um LED representa o acionamento de um equipamento; o projeto não controla um ar-condicionado real.

O repositório contém um protótipo com duas fontes de dados:

- **Arduino/Wokwi:** lê os sensores, calcula médias das até dez últimas leituras válidas e envia telemetria JSON pela serial. O PIR inicia uma janela ativa de 250 segundos; a média de temperatura liga o LED a partir de 24 °C e o desliga a 23 °C ou menos.
- **Node-RED:** recebe a telemetria do Arduino por uma porta serial configurada e exibe leituras internas e estado do protótipo. Também pode consultar a OpenWeather para exibir dados externos separadamente. Os botões visuais são simulações e não controlam o LED.

## Circuito e funcionamento

| Componente | Ligação |
|---|---|
| DHT22 | dados no pino 2; alimentação e terra conforme `Wokwi/diagram.json` |
| PIR | saída no pino 3; alimentação e terra |
| LED | ânodo no pino 4 e cátodo ao GND por resistor de 1 kΩ |

Quando há movimento com o sistema inativo, uma nova janela começa e as leituras anteriores são descartadas. O DHT22 é lido a cada dois segundos durante a janela; a média inicial usa apenas amostras válidas já obtidas. A faixa entre 23 °C e 24 °C mantém o estado anterior do LED, evitando alternâncias frequentes. Na expiração da janela ou em falha de leitura, o LED é desligado. Uma detecção presente após o fim da janela pode iniciar outra janela. O tempo não é reiniciado por movimento enquanto a janela está ativa.

## Executar a simulação Arduino

Abra [`Wokwi/sketch.ino`](Wokwi/sketch.ino), [`Wokwi/diagram.json`](Wokwi/diagram.json) e [`Wokwi/libraries.txt`](Wokwi/libraries.txt) em um projeto Arduino Uno no Wokwi, ou consulte o endereço original em [`Wokwi/wokwi-project.txt`](Wokwi/wokwi-project.txt). Ajuste os sensores simulados e observe o monitor serial em 9600 baud.

Para compilar com PlatformIO:

```sh
pio run
```

A configuração em [`platformio.ini`](platformio.ini) instala a biblioteca DHT necessária. A compilação verifica o firmware; ela não substitui o teste do circuito em um simulador ou dispositivo físico.

## Executar o painel Node-RED

1. Instale Node-RED e, no diretório de usuário do Node-RED, instale `node-red-dashboard` (dashboard clássico) e `node-red-node-serialport`. Reinicie o Node-RED.
2. Importe [`Node-red.json`](Node-red.json). Abra o nó **Arduino (configure a porta)** e selecione a porta serial do Arduino conectado (por exemplo, `COM3` no Windows), a 9600 baud, 8 bits, sem paridade, 1 stop bit, com mensagens separadas por quebra de linha. Faça deploy e abra `/ui` no endereço do Node-RED. Feche outros programas que estejam usando a mesma porta, como o monitor serial.
3. Para a consulta opcional à OpenWeather, configure no processo que inicia o Node-RED `OPENWEATHER_API_KEY` com uma chave própria e, opcionalmente, `OPENWEATHER_CITY` (padrão `Sao Paulo`). Não publique chaves em arquivos, capturas ou logs. Acione o nó de entrada manual para consultar o clima.

O fluxo envia o nome da cidade e a chave à OpenWeather. A chave que já constava de versões antigas do repositório deve ser revogada e substituída pelo titular; apagá-la dos arquivos atuais não a remove do histórico Git.

O Arduino envia uma linha como `{"active":true,"motion":true,"led":false,"temperature":22.5,"humidity":55.0}`. Valores `null` indicam ausência de leitura válida; nesse caso os indicadores numéricos conservam o último valor e o estado mostra um aviso. As mensagens são enviadas a cada dois segundos e nas mudanças de janela. Se a porta desconectar, os valores podem continuar visíveis: confira o estado do nó serial antes de interpretar o painel. O monitor serial do Wokwi mostra essas mensagens, mas não cria automaticamente uma porta serial local para o Node-RED; uma ponte serial compatível deve ser configurada separadamente, ou pode-se usar um Arduino físico.

Para testar a validação do fluxo sem sensores, execute `node --test tests/flow.test.cjs`. A integração entre o nó serial, a validação e os indicadores também foi testada no Node-RED com uma porta serial simulada; isso não substitui a verificação com o Arduino conectado.

## Limitações e próximos passos

- Este é um protótipo educacional. O LED é uma simulação e não há integração com rede elétrica nem controle real de climatização.
- Validar a integração serial de ponta a ponta com hardware ou uma ponte compatível com o simulador; ela ainda não foi verificada em dispositivo físico.
- Calibração do sensor, recuperação de falhas, filtragem de ruído e consumo energético ainda exigem validação em hardware real.

## Equipe

Arthur Koga · Gabriel Benjamim · Henry Ribeiro · Murilo José · Luiz Felipe dos Santos
