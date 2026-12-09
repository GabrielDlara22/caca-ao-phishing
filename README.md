# 🎣 Caça ao Phishing

**Você cairia nesse golpe?** Uma caixa de entrada simulada, estilo Outlook, com 12 e-mails: metade é phishing, metade é legítima. Para descobrir quais são quais, você investiga como faria no dia a dia:
- clica no remetente para ver o endereço de verdade e o "responder para";
- passa o mouse nos links para ver para onde levam, sem clicar;
- desconfia de anexos e do aviso [EXTERNO].

Depois decide: **reportar** ou **é legítimo**. A cada resposta, o jogo destaca no texto os trechos suspeitos e explica as pistas.

![Inspecionando um e-mail](docs/tela.jpg)

> **Zero dependências.** Todas as empresas e marcas do jogo são fictícias. Ótimo para treinamento de conscientização da equipe.

## O que tem

- **24 e-mails realistas** (13 golpes e 11 legítimos), sorteados a cada rodada. Os golpes cobrem:
  - domínio parecido (`empresaexemp1o`)
  - subdomínio enganoso (`empresaexemplo.com.br.atualiza-dados.com`)
  - "responder para" diferente do remetente
  - fraude do CEO com cartão-presente
  - fraude de boleto ("mudamos de banco")
  - anexo `.pdf.html`, `.htm`, `.zip` e `.docm` com macro
  - remetente falsificado com aviso [EXTERNO]
  - QR code (quishing)
  - taxa de entrega, prêmio falso e caixa cheia
- **E também e-mails legítimos que parecem assustadores**: alerta de compra do banco, aviso de manutenção da TI, nota fiscal de fornecedor. Afinal, reportar tudo também não ajuda.
- **Clicar é perigoso**: clicar num link ou abrir um anexo de golpe custa pontos, e o jogo explica o que teria acontecido.
- **Pontuação** com bônus de sequência, golpes que passaram, falsos alarmes e cliques perigosos.
- **Ranking**: 🐟 Isca fácil → 🤨 Desconfiado → 🎣 Caçador de phishing → 🛡️ Firewall humano.
- **Certificado imprimível** com o nome do participante.
- **Dicas** para revisar: domínio real, passar o mouse, urgência, senha, anexos perigosos, "mudamos de banco"...

![Correção com as pistas](docs/correcao.jpg)

## Como rodar

Use direto pelo GitHub Pages ou, no seu computador (Node 18+):

```bash
npm start      # abre em http://localhost:5173
npm test       # roda os testes
```

## Por dentro

```
src/core/emails.js  os e-mails (texto com [links](url) e ==pistas==) e o cálculo do domínio real
src/core/game.js    sorteio da rodada, decisões, cliques perigosos, pontuação, ranking e dicas
src/ui/app.js       caixa de entrada, leitura com inspeção, correção e certificado
```

Os testes conferem:
- o banco de e-mails: toda fraude tem pistas, os e-mails internos legítimos usam o domínio certo e os links legítimos são https
- o domínio real ignora subdomínios enganosos
- as rodadas saem equilibradas e são reproduzíveis
- a pontuação

Para colocar e-mails da sua empresa, edite `src/core/emails.js`.

## Licença

[MIT](LICENSE)
