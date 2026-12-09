// Banco de e-mails do jogo. Todas as marcas e empresas são fictícias (a empresa do jogador é a Empresa Exemplo).
// Formato do corpo: [texto do link](url) vira link; ==trecho== marca uma pista (aparece destacada na correção).
// clues: explicações das pistas, na ordem em que aparecem.

export const DOMAIN = 'empresaexemplo.com.br';

export const EMAILS = [
  // ------------------------------------------------------------------ PHISHING
  {
    id: 'senha-expira', phish: true, from: { name: 'Suporte TI', addr: 'suporte@empresaexemp1o.com.br' }, external: true,
    subject: 'Sua senha expira HOJE', time: '08:12',
    body: 'Prezado colaborador,\n\nSua senha de rede ==expira hoje às 18h==. Para não perder o acesso ao e-mail e aos sistemas, confirme sua senha atual no link abaixo:\n\n[Manter minha senha atual](http://empresaexemp1o-login.com/reset)\n\nAtenciosamente,\nSuporte TI',
    clues: ['O domínio é "empresaexemp**1**o" (com o número 1 no lugar do L). Golpistas registram nomes quase iguais.', 'Urgência com prazo curto para você não pensar.', 'Nenhuma TI pede para você "confirmar a senha atual" por link. O link leva para fora da empresa.'],
  },
  {
    id: 'fatura-html', phish: true, from: { name: 'Financeiro', addr: 'cobranca@pagafacil-faturas.net' }, external: true,
    subject: 'Fatura em atraso - NF 88213', time: '08:31',
    attachments: [{ name: 'NF_88213.pdf.html', size: '4 KB', bad: true }],
    body: 'Olá,\n\nIdentificamos que a ==nota fiscal 88213 está em atraso==. Evite multa e protesto: confira o documento em anexo e regularize ==ainda hoje==.\n\nFinanceiro PagaFácil',
    clues: ['O anexo tem extensão dupla: "pdf.html". Na verdade é uma página web, que costuma abrir uma tela falsa de login.', 'Cobrança de uma empresa com que você nunca negociou, com ameaça de multa e protesto.'],
  },
  {
    id: 'ceo-giftcard', phish: true, from: { name: 'Gustavo Nunes', addr: 'gustavo.nunes.diretoria@gmail.com' }, external: true,
    subject: 'Preciso de um favor rápido', time: '09:02',
    body: 'Oi, tudo bem?\n\nEstou numa reunião e não posso atender. Preciso que você ==compre 5 cartões-presente de R$ 200== para uns clientes, é uma surpresa. ==Não comente com ninguém== por enquanto.\n\nMe manda os códigos por aqui assim que comprar. Depois eu te reembolso.\n\nGustavo\nEnviado do meu celular',
    clues: ['O "diretor" escreve de um Gmail pessoal, não do e-mail da empresa.', 'Cartão-presente é o pagamento preferido dos golpistas: não dá para rastrear nem estornar.', 'Pedido de segredo serve para impedir que você confirme com alguém.'],
  },
  {
    id: 'encomenda', phish: true, from: { name: 'EntregaJá', addr: 'rastreio@entregaja-br.top' }, external: true,
    subject: 'Sua encomenda está retida', time: '09:20',
    body: 'Sua encomenda BR88231 está ==retida no centro de distribuição== por falta de pagamento da taxa de reentrega (==R$ 4,90==).\n\n[Pagar taxa e liberar entrega](http://entregaja-br.top/pagar?id=88231)\n\nSem o pagamento em ==48 horas== o objeto será devolvido.',
    clues: ['Domínio estranho (.top) e diferente do site oficial da transportadora.', 'Valor pequeno para você pagar sem pensar; o objetivo é roubar os dados do cartão.', 'Prazo curto e ameaça de devolução.'],
  },
  {
    id: 'doc-compartilhado', phish: true, from: { name: 'NuvemDocs', addr: 'no-reply@nuvemdocs.secure-share.ru' }, external: true,
    subject: 'Um documento foi compartilhado com você', time: '09:47',
    body: '==Prezado usuário==,\n\nUm documento ("Reajuste salarial 2027.xlsx") foi compartilhado com você.\n\n[Abrir documento](http://nuvemdocs.secure-share.ru/login)\n\nVocê precisará ==entrar com seu e-mail e senha corporativos== para visualizar.',
    clues: ['Saudação genérica: não diz quem compartilhou nem usa o seu nome.', 'O domínio real é "secure-share.ru": "nuvemdocs" é só um subdomínio no começo para enganar.', 'Pedir a senha corporativa para ver um documento é o golpe clássico. O assunto "reajuste salarial" é isca.'],
  },
  {
    id: 'rh-banco', phish: true, from: { name: 'RH Empresa Exemplo', addr: 'rh@empresaexemplo.com.br.atualiza-dados.com' }, external: true,
    subject: 'Atualização cadastral obrigatória - folha de dezembro', time: '10:05',
    body: 'Colaborador(a),\n\nPara receber o salário e o 13º de dezembro, ==atualize seus dados bancários até hoje==.\n\n[Atualizar dados bancários](http://atualiza-dados.com/folha)\n\n==Quem não atualizar ficará sem o pagamento.==\n\nRecursos Humanos',
    clues: ['O endereço termina em "atualiza-dados.com": o "empresaexemplo.com.br" no começo é enfeite. O domínio verdadeiro é sempre o final.', 'Ameaça de ficar sem salário e prazo para hoje.', 'Dados bancários nunca se atualizam por link de e-mail: o RH usa o portal do colaborador.'],
  },
  {
    id: 'banco-login', phish: true, from: { name: 'Banco Horizonte', addr: 'seguranca@bancohorizonte.com' }, replyTo: 'atendimento.horizonte@outlook.com', external: true,
    subject: 'Alerta: acesso suspeito à sua conta', time: '10:22',
    body: 'Detectamos um ==acesso suspeito== à sua conta a partir de um dispositivo desconhecido.\n\nSe não foi você, ==confirme sua identidade imediatamente== para evitar o bloqueio:\n\n[Confirmar identidade](http://bancohorizonte.seguranca-acesso.com/validar)\n\nBanco Horizonte',
    clues: ['O "responder para" é um Outlook pessoal, diferente do remetente.', 'O link vai para "seguranca-acesso.com", não para o site do banco.', 'Bancos de verdade não pedem para "confirmar identidade" por link; orientam ligar para o número do cartão.'],
  },
  {
    id: 'voucher', phish: true, from: { name: 'Benefícios Colaborador', addr: 'premios@beneficios-colaborador.com' }, external: true,
    subject: '🎉 Você ganhou um voucher de R$ 500!', time: '10:40',
    body: 'Parabéns! Você foi ==sorteado(a)== na campanha de fim de ano e ganhou um ==voucher de R$ 500==.\n\nPara resgatar, informe ==CPF, e-mail e senha corporativa==:\n\n[Resgatar meu prêmio](http://beneficios-colaborador.com/resgate)',
    clues: ['Prêmio de um sorteio do qual você nunca participou.', 'Bom demais para ser verdade.', 'Nenhum benefício de verdade pede a sua senha.'],
  },
  {
    id: 'cota', phish: true, from: { name: 'Administrador do Sistema', addr: 'admin@mail-quota-service.com' }, external: true,
    subject: 'Sua caixa de correio atingiu 99% do limite', time: '11:03',
    body: '==Caro usuário==,\n\nSua caixa de correio está cheia e você ==deixará de receber mensagens em 2 horas==.\n\n[Aumentar cota gratuitamente](http://mail-quota-service.com/upgrade)\n\nEquipe de Administração',
    clues: ['Remetente genérico de fora da empresa ("mail-quota-service.com").', 'Saudação genérica e prazo curtíssimo.', 'A TI de verdade avisa sobre cota de outro jeito, e nunca com link para "aumentar cota".'],
  },
  {
    id: 'boleto-novo', phish: true, from: { name: 'Papelaria Central', addr: 'financeiro@papelariacentral.com.br' }, replyTo: 'financeiro.papelariacentral@protonmail.com', external: true,
    subject: 'RE: Boleto atualizado - contrato 2027', time: '11:18',
    attachments: [{ name: 'boleto_atualizado.zip', size: '212 KB', bad: true }],
    body: 'Bom dia!\n\nInformamos que ==mudamos de banco==. Por favor, ==desconsidere o boleto anterior== e pague o novo, em anexo.\n\nO pagamento precisa ser feito ==ainda hoje== para não interromper o fornecimento.\n\nAtt,\nFinanceiro Papelaria Central',
    clues: ['O fornecedor é real, mas o "responder para" é um e-mail pessoal: a conta dele pode ter sido invadida (fraude de boleto/BEC).', '"Mudamos de banco, pague o novo boleto" é o golpe mais caro do mundo corporativo: confirme sempre por telefone, com o contato que você já tem.', 'Boleto não vem dentro de .zip.'],
  },
  {
    id: 'voicemail', phish: true, from: { name: 'Teams Voicemail', addr: 'voicemail@teams-notify.co' }, external: true,
    subject: 'Mensagem de voz recebida (00:42)', time: '11:35',
    attachments: [{ name: 'Audio_0042.htm', size: '6 KB', bad: true }],
    body: 'Você recebeu uma nova mensagem de voz.\n\nDuração: 00:42\nDe: +55 11 9****-2231\n\n==Abra o anexo para ouvir.==',
    clues: ['Mensagem de voz não vem em arquivo ".htm": isso é uma página web que vai pedir sua senha.', 'O domínio "teams-notify.co" não é da Microsoft nem da empresa.'],
  },
  {
    id: 'macro', phish: true, from: { name: 'Diretoria', addr: 'diretoria@empresaexemplo.com.br' }, external: true, spoof: true,
    subject: 'Pauta da reunião do conselho - CONFIDENCIAL', time: '12:10',
    attachments: [{ name: 'Pauta_Conselho.docm', size: '88 KB', bad: true }],
    body: 'Segue a pauta da reunião do conselho.\n\nAo abrir, clique em ==«Habilitar conteúdo»== para ver a formatação correta.\n\nDocumento ==confidencial==, não encaminhe.',
    clues: ['O e-mail diz ser da Diretoria, mas veio com o aviso [EXTERNO]: alguém falsificou o remetente.', 'Arquivo ".docm" tem macros; "habilitar conteúdo" é o que instala o vírus.', '"Confidencial, não encaminhe" serve para você não mostrar a ninguém.'],
  },
  {
    id: 'qrcode', phish: true, from: { name: 'Segurança TI', addr: 'seguranca@empresa-exemplo.com.br' }, external: true, qr: true,
    subject: 'Ação obrigatória: reative a autenticação em dois fatores', time: '12:44',
    body: 'Por uma atualização de segurança, todos os colaboradores devem ==reativar a autenticação em dois fatores até sexta==.\n\n==Escaneie o QR code abaixo com o celular== e entre com seu e-mail e senha.\n\n[QR]\n\nSegurança da Informação',
    clues: ['O domínio tem um hífen ("empresa-exemplo") que o verdadeiro não tem.', 'QR code em e-mail é usado para fugir dos filtros de link e levar você para o celular, onde é mais difícil ver o endereço ("quishing").'],
  },

  // ------------------------------------------------------------------ LEGÍTIMOS
  {
    id: 'manutencao', phish: false, from: { name: 'TI Empresa Exemplo', addr: 'ti@empresaexemplo.com.br' },
    subject: 'Manutenção programada do e-mail - sábado, 22h', time: '08:05',
    body: 'Olá, pessoal!\n\nNo sábado, das 22h à meia-noite, o e-mail ficará instável por uma manutenção programada. Você não precisa fazer nada.\n\nMais detalhes na intranet: [Avisos da TI](https://intranet.empresaexemplo.com.br/avisos)\n\nEquipe de TI',
    why: 'Domínio certo da empresa, não pede nenhuma ação, nem senha, e o link leva para a intranet de verdade.',
  },
  {
    id: 'holerite', phish: false, from: { name: 'RH Empresa Exemplo', addr: 'rh@empresaexemplo.com.br' },
    subject: 'Holerite de novembro disponível', time: '08:40',
    body: 'Olá!\n\nO holerite de novembro já está disponível no Portal do Colaborador. Acesse como de costume:\n\n[Portal do Colaborador](https://portal.empresaexemplo.com.br)\n\nDúvidas? Fale com o RH no ramal 2040.\n\nRecursos Humanos',
    why: 'Remetente interno real, sem urgência nem ameaça. Manda para o portal de sempre e oferece um ramal para confirmar.',
  },
  {
    id: 'nf-papelaria', phish: false, from: { name: 'Papelaria Central', addr: 'financeiro@papelariacentral.com.br' }, external: true,
    subject: 'NF 4471 - pedido de material de escritório', time: '09:10',
    attachments: [{ name: 'NF_4471.pdf', size: '182 KB' }],
    body: 'Bom dia, Bruno!\n\nSegue a nota fiscal do pedido 3390 (papel A4 e toners), entregue ontem. O boleto segue no mesmo banco e conta de sempre, com vencimento em 20/12.\n\nQualquer dúvida, estou à disposição.\n\nMariana Torres\nFinanceiro - Papelaria Central\n(11) 3333-4455',
    why: 'Fornecedor conhecido, cita o pedido certo e o seu nome, o anexo é um PDF normal e diz que os dados de pagamento continuam os mesmos.',
  },
  {
    id: 'convite', phish: false, from: { name: 'Carla Mendes', addr: 'carla.mendes@empresaexemplo.com.br' },
    subject: 'Convite: planejamento do 1º trimestre', time: '09:33',
    body: 'Oi, pessoal!\n\nVamos alinhar o planejamento do 1º trimestre na quinta, às 14h, pelo Teams.\n\n[Entrar na reunião](https://teams.microsoft.com/l/meetup-join/19%3ameeting_planejamento)\n\nPauta: metas, orçamento e férias.\n\nAbraço,\nCarla',
    why: 'Colega com e-mail interno, assunto esperado, e o link vai para o domínio oficial do Teams, sem pedir senha.',
  },
  {
    id: 'notebook', phish: false, from: { name: 'Compras', addr: 'compras@empresaexemplo.com.br' },
    subject: 'Seu notebook novo chegou', time: '10:12',
    body: 'Olá!\n\nO notebook solicitado no chamado #4821 chegou. Retire na sala da TI (2º andar) a partir de amanhã, das 9h às 17h, com o seu crachá.\n\nCompras',
    why: 'Interno, cita o número do chamado e pede para ir pessoalmente com crachá. Nada de link, senha ou pagamento.',
  },
  {
    id: 'banco-real', phish: false, from: { name: 'Banco Horizonte', addr: 'avisos@bancohorizonte.com.br' }, external: true,
    subject: 'Compra aprovada no cartão final 4410', time: '10:51',
    body: 'Olá, Ana.\n\nUma compra de R$ 89,90 em LIVRARIA CENTRAL foi aprovada no cartão final 4410 hoje, às 10h48.\n\nSe você não reconhece esta compra, ligue para o número que está no verso do seu cartão. Nunca pedimos senhas ou códigos por e-mail.\n\nBanco Horizonte',
    why: 'Usa seu nome e o final do cartão, não tem link nem anexo e manda ligar para o número do cartão, que é o que bancos de verdade fazem.',
  },
  {
    id: 'treinamento', phish: false, from: { name: 'Segurança da Informação', addr: 'seguranca@empresaexemplo.com.br' },
    subject: 'Lembrete: treinamento anual de segurança', time: '11:08',
    body: 'Olá!\n\nO treinamento anual de segurança da informação (30 min) vence em 15/12. Ele está na plataforma de cursos, com o login de sempre:\n\n[Plataforma de treinamentos](https://treinamento.empresaexemplo.com.br)\n\nObrigado!\nSegurança da Informação',
    why: 'Domínio interno correto, prazo razoável e link para um subdomínio legítimo da empresa.',
  },
  {
    id: 'newsletter', phish: false, from: { name: 'Comunicação Interna', addr: 'comunicacao@empresaexemplo.com.br' },
    subject: 'Novidades do mês: festa de fim de ano 🎄', time: '11:42',
    body: 'A festa de fim de ano será no dia 19/12, às 18h, no salão do 1º andar!\n\nTambém neste mês: novos bicicletários, campanha do agasalho e os aniversariantes de dezembro.\n\nLeia tudo na intranet: [Notícias](https://intranet.empresaexemplo.com.br/noticias)',
    why: 'Comunicado interno comum: domínio certo, nenhuma ação sensível.',
  },
  {
    id: 'assinatura', phish: false, from: { name: 'RH Empresa Exemplo', addr: 'rh@empresaexemplo.com.br' },
    subject: 'Documento para assinatura: aditivo de home office', time: '12:20',
    body: 'Olá!\n\nConforme combinado na reunião de segunda, o aditivo do home office está disponível para assinatura eletrônica:\n\n[Assinar documento](https://assinatura.empresaexemplo.com.br/doc/8821)\n\nO prazo é até o fim do mês.\n\nRecursos Humanos',
    why: 'Remetente e link internos corretos, faz referência a algo combinado e dá um prazo tranquilo.',
  },
  {
    id: 'orcamento', phish: false, from: { name: 'Móveis Silva', addr: 'vendas@moveissilva.com.br' }, external: true,
    subject: 'RE: orçamento das cadeiras do Financeiro', time: '12:55',
    attachments: [{ name: 'Orcamento_1187.pdf', size: '240 KB' }],
    body: 'Olá, Kléber!\n\nConforme conversamos por telefone, segue o orçamento das 12 cadeiras ergonômicas, com o desconto de 8% para pagamento à vista.\n\nValidade: 30 dias.\n\nRoberto Silva\nMóveis Silva - (11) 4002-1122',
    why: 'É resposta a uma conversa que já existia, de um fornecedor com domínio próprio, com um PDF esperado e sem pressão.',
  },
];

/** Divide o corpo em partes: texto, link e pista. */
export function parseBody(body) {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|==([^=]+)==|\[QR\]/g;
  let last = 0, m;
  while ((m = re.exec(body))) {
    if (m.index > last) out.push({ t: 'text', v: body.slice(last, m.index) });
    if (m[0] === '[QR]') out.push({ t: 'qr' });
    else if (m[1]) out.push({ t: 'link', v: m[1], url: m[2] });
    else out.push({ t: 'clue', v: m[3] });
    last = m.index + m[0].length;
  }
  if (last < body.length) out.push({ t: 'text', v: body.slice(last) });
  return out;
}

/** Domínio "de verdade" de um endereço ou URL: os dois últimos rótulos (três quando termina em .com.br etc.). */
export function realDomain(s) {
  const host = String(s).replace(/^.*@/, '').replace(/^https?:\/\//, '').split(/[/?#:]/)[0].toLowerCase();
  const p = host.split('.');
  const n = /^(com|net|org|gov|edu)\.[a-z]{2}$/.test(p.slice(-2).join('.')) ? 3 : 2;
  return p.slice(-n).join('.');
}
