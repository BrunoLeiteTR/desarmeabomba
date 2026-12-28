// Banco de bombas. Cada bomba é um treinamento; cada etapa é um módulo a desarmar.
// fio:    o[0] é sempre a resposta certa (o jogo embaralha). O 4º fio só aparece no modo especialista.
// ordem:  o[] já está na ordem correta (o jogo embaralha).
// chaves: v[] são verdadeiras, x[] são falsas (o jogo sorteia 4).
// senha:  c[] é o caminho correto, d[] são teclas falsas.
// f:      ficha da base Super Técnico de onde saiu o conteúdo.
window.BOMBAS = [
  {
    id: "folha-fechamento", area: "folha", nome: "Fechamento da folha", cliente: "Padaria Pão Quente",
    caso: "É dia de fechar o mês no eSocial e a guia vence hoje.",
    boom: "O fechamento travou no eSocial e a padaria ficou sem a guia no dia do vencimento.",
    salvo: "Folha fechada, DCTFWeb transmitida e guia na mão do cliente.",
    etapas: [
      { t: "ordem", p: "Ligue o fechamento do mês na ordem certa.", o: ["Calcular a folha", "Enviar S-1200 e S-1210", "Conferir a validação no Painel", "Enviar o S-1299", "Emitir o DARF da DCTFWeb"], e: "O S-1299 só é aceito com S-1200 e S-1210 já validados. O DARF vem por último, porque o sistema busca os débitos no e-CAC depois da transmissão.", f: "Envio de fechamento eSocial" },
      { t: "senha", p: "Digite o caminho para enviar S-1200, S-1210 e S-1299.", c: ["Relatórios", "eSocial", "Eventos Periódicos"], d: ["Processos", "Utilitários", "Cadastramento Inicial"], e: "Os três eventos saem da mesma tela: Relatórios > eSocial > Eventos Periódicos.", f: "Envio de eventos periódicos" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["O S-1299 só vai depois de S-1200 e S-1210 validados", "Dá para fechar a competência antes do fim do mês", "S-1200 e S-1210 podem ser enviados separados"], x: ["É preciso ativar o mês antes de calcular a folha", "O DARF pode sair antes de transmitir a DCTFWeb", "Os eventos periódicos vão sozinhos todo mês"], e: "No Domínio não existe ativar mês, e os eventos periódicos precisam ser marcados e enviados todo mês. O DARF só sai depois da DCTFWeb transmitida.", f: "Envio de fechamento eSocial" },
      { t: "fio", p: "O S-1299 apareceu em Advertências, com recibo. O que fazer?", o: ["Seguir em frente: o fechamento deu certo", "Excluir o evento e fechar de novo", "Reabrir a competência no portal", "Recalcular a folha inteira"], e: "Advertência com recibo não é erro. O S-1299 costuma cair ali; em caso de dúvida, confirme no e-CAC.", f: "Envio de fechamento eSocial" },
      { t: "fio", p: "Empresa já cadastrada no eSocial, mês sem movimento. O que enviar?", o: ["Apenas o S-1299", "S-1200 e S-1210 zerados", "S-1210 e S-1299", "Nenhum evento"], e: "Sem movimento, envie apenas o S-1299, sem marcar remuneração nem pagamento.", f: "Envio de fechamento eSocial" },
      { t: "fio", p: "Ainda há REINF para enviar. E a transmissão imediata da DCTFWeb?", o: ["Deixar desmarcada e enviar a REINF antes", "Marcar e enviar a REINF depois", "Marcar nos módulos Folha e Fiscal", "Deixar a REINF para o mês seguinte"], e: "Com REINF pendente, não marque a transmissão imediata. Envie a REINF primeiro e só depois feche a DCTFWeb.", f: "Envio de fechamento eSocial" },
      { t: "fio", p: "A DCTFWeb está marcada na Folha e no Fiscal. Como resolver?", o: ["Escolher um módulo e desmarcar no outro", "Manter os dois, um confirma o outro", "Transmitir duas vezes no mesmo dia", "Desmarcar nos dois módulos"], e: "A DCTFWeb não pode ficar marcada nos dois módulos ao mesmo tempo. Defina qual deles transmite.", f: "Geração de DARF via DCTFWeb" }
    ]
  },
  {
    id: "folha-admissao", area: "folha", nome: "Admissão e cadastro", cliente: "Mercado Bom Preço",
    caso: "O mercado contratou gente nova e veio de outro sistema há poucos dias.",
    boom: "O portal ficou com funcionários duplicados e a primeira folha não subiu.",
    salvo: "Todo mundo admitido, sem duplicidade no eSocial.",
    etapas: [
      { t: "ordem", p: "Valide manualmente um evento já aceito no portal. Qual a ordem?", o: ["Abrir o Painel de Pendências", "Ir em Não Validados", "Clicar em Validar Manualmente", "Colar o recibo do portal", "Gravar"], e: "A validação manual começa em Não Validados e termina com o recibo do portal colado e gravado.", f: "Envio de eventos não periódicos" },
      { t: "senha", p: "Digite o caminho para trazer do eSocial uma admissão nova.", c: ["Utilitários", "Importação eSocial", "Importar colaboradores", "Incluir admissões"], d: ["Arquivos", "Cadastramento Inicial", "Alteração de Cálculos"], e: "Admissão feita no sistema antigo após a conversão vem por Utilitários > Importação eSocial. Depois complete PIS, RG e carteira, que não vêm do eSocial.", f: "Cadastro de colaborador empregado" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["O cargo deve começar na data da admissão ou antes", "Sem endereço completo, o cadastro fica preliminar", "O código interno pode ser diferente do antigo"], x: ["O sistema aceita duas alterações na mesma data", "PIS e RG vêm prontos do eSocial", "Dependente pode ser gravado sem CPF"], e: "O que precisa ser igual ao sistema antigo é a matrícula eSocial; o código interno pode mudar. Cada alteração precisa de uma data própria.", f: "Cadastro de colaborador empregado" },
      { t: "fio", p: "Contrato de experiência de 45 + 45 dias. Qual vínculo usar?", o: ["Celetista, com os prazos nas reticências", "Prazo Determinado", "Temporário", "Aprendiz"], e: "Experiência é Celetista com os dois períodos nas reticências. Prazo Determinado é para temporário ou sazonal e atrapalha a rescisão.", f: "Cadastro de colaborador empregado" },
      { t: "fio", p: "Cliente veio de outro sistema. Qual matrícula eSocial usar?", o: ["A mesma do sistema anterior", "Uma nova, na sequência do Domínio", "O número do PIS", "O código do cargo"], e: "O eSocial aceita o mesmo CPF com matrícula diferente, e isso gera duplicidade no portal. Repita a matrícula do sistema anterior.", f: "Cadastro de colaborador empregado" },
      { t: "fio", p: "O funcionário mudou de cargo neste mês. Ao gravar, o que escolher?", o: ["Alterar, com a data da mudança", "Retificar a admissão", "Excluir e admitir de novo", "Gravar sem enviar nada"], e: "Mudança real é alteração e gera um evento com nova data. Retificar serve para corrigir algo que foi enviado errado.", f: "Envio de eventos não periódicos" },
      { t: "fio", p: "Erro 723: a matrícula do Domínio difere da do portal. O que fazer?", o: ["Apagar a matrícula no Domínio, gravar e reenviar", "Calcular a rescisão e readmitir", "Trocar o CPF do cadastro", "Enviar o S-1299 e aguardar"], e: "No erro 723, a ficha orienta apagar a matrícula no Domínio, gravar e reenviar o evento.", f: "Cadastro de colaborador empregado" }
    ]
  },
  {
    id: "folha-rescisao", area: "folha", nome: "Rescisão e afastamento", cliente: "Transportadora Veloz",
    caso: "Um motorista foi desligado e outro está afastado, sem data para voltar.",
    boom: "A rescisão ficou parada no sistema e o prazo do cliente foi embora.",
    salvo: "Rescisão enviada e afastamento lançado do jeito certo.",
    etapas: [
      { t: "ordem", p: "A rescisão, ainda não enviada, saiu com salário errado. Qual a ordem?", o: ["Excluir a rescisão", "Corrigir o salário", "Calcular de novo", "Conferir os valores", "Enviar ao eSocial"], e: "A rescisão desliga o funcionário na hora. Para mexer no salário, exclua, ajuste, recalcule e só então envie.", f: "Cálculo de rescisão individual" },
      { t: "senha", p: "Digite o caminho para o ajuste fino dos valores da rescisão.", c: ["Utilitários", "Alteração de Cálculo", "Rescisões"], d: ["Processos", "Lançamentos", "Controle"], e: "O ajuste fino fica em Utilitários > Alteração de Cálculo > Rescisões. Não ajuste o INSS à mão em mês que vai ao eSocial pelo Domínio.", f: "Cálculo de rescisão individual" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["Faltas lançadas no mês entram sozinhas na rescisão", "Calcular a rescisão já desliga o funcionário", "Teste de rescisão se faz no simulador"], x: ["Basta informar a data fim, sem calcular", "O líquido da rescisão aparece no rodapé", "Rescisão convertida já vem com o cálculo pronto"], e: "No Domínio é obrigatório calcular a rescisão. A conversão traz só o desligamento, e o líquido fica em um campo específico.", f: "Cálculo de rescisão individual" },
      { t: "fio", p: "Rescisão calculada e conferida. O que falta para o eSocial?", o: ["Enviar o S-2299 manualmente", "Nada: ela sobe sozinha", "Enviar o S-1299", "Reenviar a admissão"], e: "O S-2299 não sobe sozinho. Depois de conferir a rescisão, clique no botão de envio.", f: "Cálculo de rescisão individual" },
      { t: "fio", p: "A rescisão não calculou aviso, férias e 13º. Qual a causa provável?", o: ["O vínculo está como Determinado", "Falta o saldo do FGTS", "A folha do mês não foi fechada", "O sindicato está sem data-base"], e: "É comum vir assim da conversão. Troque o vínculo de Determinado para Celetista e recalcule.", f: "Cadastro de colaborador empregado" },
      { t: "fio", p: "Atestados da mesma doença passaram de 15 dias na soma. Como lançar?", o: ["Motivo 12, somando ao afastamento anterior", "Motivo 18, sem somar os dias", "Motivo 5, com 120 dias", "Como faltas justificadas"], e: "Até 15 dias, use o motivo 18. Quando a soma passa disso, use o motivo 12 e marque a opção de somar os dias ao afastamento anterior.", f: "Lançamento de afastamento" },
      { t: "fio", p: "Funcionário afastado, sem previsão de volta. E a data de retorno?", o: ["Deixar em branco e editar quando ele voltar", "Informar uma data provável", "Repetir a data de início", "Esperar a volta para lançar o afastamento"], e: "Se a data de retorno estiver preenchida, o sistema envia o fim do afastamento naquele dia. Sem certeza, deixe em branco.", f: "Lançamento de afastamento" }
    ]
  },
  {
    id: "folha-lancamentos", area: "folha", nome: "Rubricas e lançamentos", cliente: "Metalúrgica Aço Forte",
    caso: "Horas extras, vale-transporte e consignado: tudo entra na folha hoje.",
    boom: "O holerite saiu errado e a fila no RH da metalúrgica dobrou a esquina.",
    salvo: "Holerites certos e nenhum funcionário reclamando no RH.",
    etapas: [
      { t: "ordem", p: "Crie uma rubrica nova a partir de outra. Qual a ordem?", o: ["Buscar uma rubrica parecida", "Copiar Registro", "Cancelar e clicar em Novo", "Colar Registro", "Ajustar os dados e gravar"], e: "Copiar uma rubrica parecida evita esquecer incidências. Se ela tiver fórmula, copie a fórmula à parte.", f: "Criação e configuração de rubrica" },
      { t: "senha", p: "Digite o caminho para importar os consignados.", c: ["Processos", "Empréstimo Consignado", "Crédito do Trabalhador", "Consulta e Importação via API"], d: ["Relatórios", "Rubricas", "Integração Contábil"], e: "A consulta via API traz os contratos do Emprega Brasil, e o sistema cria as rubricas ao gravar.", f: "Lançamento de empréstimo consignado" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["A fórmula da rubrica é copiada à parte", "Lançamento fixo se repete até a data fim", "O certificado A1 funciona na API do consignado"], x: ["Os eventos fixos vêm prontos na conversão", "O consignado desconta até 50% do líquido", "Rubrica padrão pode ser alterada à vontade"], e: "Evento fixo não vem na conversão e precisa ser relançado. O consignado desconta até 35% do líquido, e rubrica padrão não se altera.", f: "Lançamento fixo mensal" },
      { t: "fio", p: "Parâmetro em Minutos. Como lançar 5 horas e 40 minutos?", o: ["005:40", "540", "5,40", "5,67"], e: "O formato certo é 005:40. Se você digitar 540, o sistema entende 540 horas.", f: "Lançamento de horas extras e adicionais" },
      { t: "fio", p: "O valor de um lançamento fixo mudou. Como atualizar?", o: ["Determinar o fim do antigo e incluir um novo", "Trocar o valor no lançamento atual", "Apagar o antigo e incluir outro", "Lançar só a diferença todo mês"], e: "Encerrar o antigo e incluir um novo preserva o histórico, caso alguém precise recalcular meses passados.", f: "Lançamento fixo mensal" },
      { t: "fio", p: "Quando importar os empréstimos consignados?", o: ["Todo mês, antes de calcular a folha", "Só na implantação", "Depois de enviar o S-1299", "Quando o funcionário pedir"], e: "As parcelas podem mudar. Importe todo mês antes do cálculo; dá para agendar em Rotinas Automáticas.", f: "Lançamento de empréstimo consignado" },
      { t: "fio", p: "A conta de atraso não bate para quem trabalha 220 horas. O que conferir?", o: ["O campo Horas Mês do cadastro", "O código do sindicato", "A data de pagamento", "O modelo do recibo"], e: "Se Horas Mês estiver errado, como 200 no lugar de 220, o valor da hora muda e o atraso não bate.", f: "Lançamento de horas extras e adicionais" }
    ]
  },
  {
    id: "fiscal-xml", area: "fiscal", nome: "Importação de XML", cliente: "Loja Tudo em Casa",
    caso: "São centenas de notas do mês, com canceladas no meio.",
    boom: "Nota cancelada entrou como venda e o cliente pagou imposto a mais.",
    salvo: "Todas as notas no lugar e faturamento batendo.",
    etapas: [
      { t: "ordem", p: "Reimporte notas para aplicar uma correção. Qual a ordem?", o: ["Marcar Sobrescrever em Movimentos", "Gravar a configuração", "Importar os arquivos", "Desmarcar Sobrescrever"], e: "Desmarcar no final é o passo mais esquecido. Sem ele, o mês seguinte reprocessa notas repetidas.", f: "Reimportação de notas" },
      { t: "senha", p: "Digite o caminho para importar os XMLs de NF-e.", c: ["Utilitários", "Importação", "Importação Padrão", "NF-e Arquivo XML"], d: ["Movimentos", "Relatórios", "Acumuladores"], e: "O XML local entra por Utilitários > Importação > Importação Padrão > NF-e Arquivo XML.", f: "Importação de NF-e por XML" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["No ZIP, os XMLs ficam soltos, sem subpastas", "Erro em vermelho impede gravar a nota", "Cada cancelamento gera um XML separado"], x: ["O sistema também importa o PDF da nota", "Sobrescrever em Cadastros não tem risco", "A API busca notas de qualquer ano"], e: "O sistema lê só XML. Sobrescrever em Cadastros apaga configuração de produto e tributação, e a API alcança um período limitado.", f: "Importação de NF-e por XML" },
      { t: "fio", p: "Há notas normais e canceladas para importar. Por onde começar?", o: ["Pelas normais, depois as canceladas", "Pelas canceladas, depois as normais", "Pelas duas, na mesma importação", "Só pelas canceladas"], e: "O cancelamento precisa encontrar a nota já lançada. Importe as normais primeiro e as canceladas em seguida.", f: "Tratamento de notas canceladas" },
      { t: "fio", p: "No Domínio Web, os XMLs estão no C: do seu computador. Qual unidade abrir?", o: ["M:", "C:", "D:", "X:"], e: "No Domínio Web, o C: que aparece é o do servidor. O seu computador é a unidade M:.", f: "Importação de NF-e por XML" },
      { t: "fio", p: "A importação trouxe advertências em amarelo. O que fazer?", o: ["Conferir, marcar Todos e gravar", "Gravar sem marcar nada", "Baixar todos os XMLs de novo", "Trocar o certificado digital"], e: "Advertência não é erro, mas precisa ser marcada. Se você gravar sem marcar, as notas não entram.", f: "Advertências e erros na importação" },
      { t: "fio", p: "“Não foi encontrada vigência para o produto”. Como resolver?", o: ["Ajustar a data de cadastro do produto e reimportar", "Excluir o produto e lançar sem ele", "Mudar a data de emissão da nota", "Trocar o CFOP da nota"], e: "O produto foi cadastrado em um mês posterior ao da nota. Volte a data de cadastro, altere a última vigência e reimporte.", f: "Importação de NF-e por XML" }
    ]
  },
  {
    id: "fiscal-acumuladores", area: "fiscal", nome: "Acumuladores", cliente: "Distribuidora Norte Sul",
    caso: "As regras das notas precisam ficar prontas antes da próxima carga.",
    boom: "Uma regra errada espalhou imposto trocado por centenas de notas.",
    salvo: "Cada nota caindo na regra certa, sem retrabalho.",
    etapas: [
      { t: "ordem", p: "Copie a configuração de importação para outras empresas. Qual a ordem?", o: ["Ativar a empresa modelo com F8", "Abrir a Configuração de Importação", "Clicar em Replicar", "Marcar as empresas de destino", "Refazer os ajustes específicos"], e: "A réplica sobrescreve CFOPs e contas do destino. Por isso, os ajustes específicos ficam para o fim.", f: "Replicação de configuração entre empresas" },
      { t: "senha", p: "Digite o caminho para definir o produto automático da NFS-e tomada.", c: ["Arquivos", "Configuração de Importação", "NFS-e", "Entradas"], d: ["Utilitários", "Saídas", "Rotinas Automáticas"], e: "Na aba Entradas da configuração de NFS-e, marque Definir exceção e escolha o produto de serviço tomado.", f: "Importação de NF-e por XML" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["O código do acumulador não é o CFOP", "Vigência do Simples começa em 01/01/2018 ou depois", "Replicar sobrescreve a configuração do destino"], x: ["Um fornecedor pode ficar em dois acumuladores", "O código do acumulador pode ser trocado depois", "Todo serviço deve ser cadastrado antes de importar"], e: "Um fornecedor não pode estar em dois acumuladores, e o código não muda depois de criado. Os serviços são lidos do XML.", f: "Cadastro e manutenção de acumuladores" },
      { t: "fio", p: "O imposto de um acumulador já usado vai mudar. Como fazer?", o: ["Criar uma nova vigência", "Editar a vigência antiga", "Excluir e criar outro igual", "Mudar nota por nota"], e: "Nunca altere a vigência antiga: ela guarda a regra dos meses que já passaram.", f: "Cadastro e manutenção de acumuladores" },
      { t: "fio", p: "Uma nota precisa trocar de acumulador e de CFOP. Qual vem primeiro?", o: ["O acumulador", "O CFOP", "Tanto faz a ordem", "Os dois, com a nota excluída"], e: "Troque o acumulador antes do CFOP. Na ordem inversa, o sistema dá erro.", f: "Alteração manual de nota fiscal" },
      { t: "fio", p: "Para quais empresas posso replicar um acumulador?", o: ["Só para as do mesmo regime", "Para todas do escritório", "Para as do mesmo município", "Só para as que têm filial"], e: "Os impostos mudam entre Simples, Presumido e Real. Replique sempre a partir da empresa padrão do mesmo regime.", f: "Cadastro e manutenção de acumuladores" },
      { t: "fio", p: "Várias notas caíram no acumulador 518, “a verificar”. Por quê?", o: ["O CFOP não tem acumulador configurado", "As notas foram canceladas", "O período já estava fechado", "O XML veio sem assinatura"], e: "Sem acumulador para o CFOP, a nota vai para o 518. Filtre o relatório por ele, reclassifique e configure o CFOP que falta.", f: "Cadastro e manutenção de acumuladores" }
    ]
  },
  {
    id: "fiscal-simples", area: "fiscal", nome: "Apuração do Simples", cliente: "Oficina do Bigode",
    caso: "É a primeira apuração da oficina no Domínio.",
    boom: "O DAS saiu com a alíquota errada e o cliente descobriu depois de pagar.",
    salvo: "DAS conferido e transmitido, igual ao PGDAS.",
    etapas: [
      { t: "ordem", p: "Primeira apuração do Simples. Qual a ordem?", o: ["Informar a receita dos 12 meses", "Processar o período", "Conferir a memória de cálculo", "Emitir a guia DAS"], e: "A alíquota efetiva depende da receita dos 12 meses anteriores. Sem ela, todo o resto sai errado.", f: "Apuração de impostos Simples Nacional" },
      { t: "senha", p: "Digite o caminho para informar a receita dos últimos 12 meses.", c: ["Movimentos", "Outros", "Simples Nacional", "Receita Bruta Acumulada"], d: ["Relatórios", "Apuração", "Valor de Folha"], e: "A tela fica em Movimentos > Outros > Simples Nacional > Receita Bruta Acumulada e é usada uma vez, no primeiro mês.", f: "Apuração de impostos Simples Nacional" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["Depois do 1º mês, a receita se acumula sozinha", "Monofásico se identifica pelo NCM", "Retificar um mês obriga a retificar os seguintes"], x: ["A receita dos 12 meses é importada todo mês", "No Fator R, a folha entra pelo valor líquido", "Duas etapas no Gov.br não afetam a emissão do DAS"], e: "No Fator R, a folha entra pelo valor bruto. A verificação em duas etapas do Gov.br impede a emissão pelo sistema.", f: "Apuração de impostos Simples Nacional" },
      { t: "fio", p: "A empresa tem matriz e filial. Qual receita de 12 meses informar?", o: ["A individual de cada uma", "A soma das duas, só na matriz", "A soma das duas, nas duas", "A média das duas"], e: "Informe matriz e filial separadas. Na apuração, o próprio sistema consolida na matriz.", f: "Importação de receita bruta acumulada PGDAS" },
      { t: "fio", p: "O DAS ficou 1 centavo diferente do portal. O que fazer?", o: ["Aceitar o valor da Receita", "Alterar uma nota em 1 centavo", "Refazer os 12 meses", "Retificar o mês anterior"], e: "É arredondamento. Diferença de centavos se resolve aceitando o valor da Receita.", f: "Emissão e transmissão de guia DAS" },
      { t: "fio", p: "O faturamento bate, mas o DAS não. O que conferir primeiro?", o: ["A receita dos 12 meses anteriores", "O certificado digital", "O endereço da empresa", "A data de vencimento da guia"], e: "Com faturamento igual e DAS diferente, confira a receita dos 12 meses. Um mês errado muda a alíquota de todos.", f: "Apuração de impostos Simples Nacional" },
      { t: "fio", p: "A atividade depende do Fator R. O que ajustar no acumulador?", o: ["Tabela Sujeita a Fator R e troca automática", "Imposto 44 retirado da lista", "Anexo I fixo o ano todo", "Um acumulador novo a cada mês"], e: "Com a tabela Sujeita a Fator R e a troca automática marcada, o sistema alterna entre os anexos III e V sozinho.", f: "Apuração de impostos Simples Nacional" }
    ]
  },
  {
    id: "fiscal-federais", area: "fiscal", nome: "PIS, COFINS e obrigações", cliente: "Indústria Bela Vista",
    caso: "Tem apuração, SPED e DCTFWeb para entregar na mesma semana.",
    boom: "O SPED sumiu no servidor e a apuração foi entregue com base errada.",
    salvo: "Apuração certa e obrigações entregues no prazo.",
    etapas: [
      { t: "ordem", p: "Entregue o SPED Fiscal. Qual a ordem?", o: ["Processar a apuração", "Gerar o arquivo TXT", "Importar no validador", "Corrigir os erros", "Transmitir"], e: "O SPED só deve ser gerado depois da apuração processada. No validador, erros impedem o envio; avisos, não.", f: "Geração de SPED Fiscal EFD ICMS IPI" },
      { t: "senha", p: "Digite o caminho para gerar o SPED Fiscal.", c: ["Relatórios", "Informativos", "Federais", "SPED Fiscal"], d: ["Movimentos", "Apuração", "Guias"], e: "O SPED Fiscal é estadual, mas no menu ele fica em Relatórios > Informativos > Federais.", f: "Geração de SPED Fiscal EFD ICMS IPI" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["Aviso no validador não impede enviar o SPED Fiscal", "Sem mudar o nome, o SPED novo apaga o anterior", "O JSON da DCTFWeb não deve ser renomeado"], x: ["Toda empresa é obrigada ao SPED Fiscal", "No saldo credor inicial, basta digitar o valor", "Produto sem CST apura normalmente"], e: "O saldo credor pede também competência e tipo de crédito. Produto sem CST gera aviso na apuração e precisa ser configurado.", f: "Geração de SPED Fiscal EFD ICMS IPI" },
      { t: "fio", p: "O XML já vem com o ICMS fora da base do PIS. E a dedução em Parâmetros?", o: ["Deixar desmarcada", "Marcar também", "Marcar e zerar o ICMS da nota", "Marcar só no primeiro mês"], e: "Com a dedução nos dois lugares, o ICMS sai duas vezes da base de PIS e COFINS.", f: "Apuração de PIS e COFINS" },
      { t: "fio", p: "No Domínio Web, onde salvar o arquivo do SPED?", o: ["Na unidade do cliente", "No Servidor C", "Na pasta que abrir primeiro", "Na raiz do servidor"], e: "No Servidor C, o arquivo se perde. Use a unidade do cliente e dê ao arquivo o nome do mês.", f: "Geração de SPED Fiscal EFD ICMS IPI" },
      { t: "fio", p: "Há produtos monofásicos e de alíquota zero. Qual forma de apuração usar?", o: ["Completo", "Simplificado", "Simplificado, com ajuste manual", "Nenhuma: lançar só o total"], e: "O Simplificado segue o acumulador e ignora o CST do item. O Completo respeita a tributação de cada produto.", f: "Apuração de PIS e COFINS" },
      { t: "fio", p: "No Fiscal, quando marcar a transmissão imediata da DCTFWeb?", o: ["Só sem movimento e sem folha", "Sempre, em qualquer empresa", "Só quando há débitos a pagar", "Quando a folha já fechou a DCTF"], e: "No Fiscal, a transmissão imediata só funciona sem movimento e sem folha. Com débitos, encerre no e-CAC.", f: "Geração de DCTF Web" }
    ]
  },
  {
    id: "contabil-saldo", area: "contabil", nome: "Saldo inicial e plano de contas", cliente: "Clínica Vida Nova",
    caso: "A clínica começa em janeiro e os saldos precisam entrar hoje.",
    boom: "O balanço abriu torto e todo relatório do ano nasceu errado.",
    salvo: "Balanço de abertura fechado e plano de contas em ordem.",
    etapas: [
      { t: "ordem", p: "Crie uma conta contábil nova. Qual a ordem?", o: ["Abrir o plano com F4", "Clicar em uma conta analítica do grupo", "Pressionar Ctrl+A", "Preencher nome e data de cadastro", "Gravar"], e: "O Ctrl+A aproveita a classificação e o referencial da conta escolhida. O botão Novo pede tudo à mão.", f: "Criação de conta contábil" },
      { t: "senha", p: "Digite o caminho para a filial usar o plano de contas da matriz.", c: ["Controle", "Parâmetros", "Opções", "Compartilha plano de contas"], d: ["Arquivos", "Fechamento", "Zeramento"], e: "O compartilhamento fica em Controle > Parâmetros > Opções, com a matriz indicada como origem.", f: "Criação de conta contábil" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["Conta em negrito é sintética", "O saldo inicial só grava com diferença zero", "A conta nova não precisa ser replicada para filiais"], x: ["Conta de banco pode usar código a partir de 10000", "O lançamento é feito na conta sintética", "Receita e despesa são obrigatórias no saldo inicial"], e: "Lance em contas analíticas. Os códigos a partir de 10000 ficam para clientes e fornecedores criados pelo Fiscal.", f: "Criação de conta contábil" },
      { t: "fio", p: "A empresa começa em janeiro. Qual a data do saldo inicial?", o: ["31/12 do ano anterior", "01/01 do ano atual", "31/01 do ano atual", "O dia da implantação"], e: "O saldo inicial entra no último dia do sistema anterior, para o ano novo já começar com os valores certos.", f: "Lançamento de saldo inicial" },
      { t: "fio", p: "No saldo inicial, onde entra a depreciação acumulada?", o: ["No crédito", "No débito", "Em receita", "Ela não é lançada"], e: "Ela é redutora do ativo, por isso vai no crédito. No débito, a diferença não zera e o sistema não grava.", f: "Lançamento de saldo inicial" },
      { t: "fio", p: "O escritório quer uma conta nova para todos os clientes. Onde criar?", o: ["Na empresa 9995 e replicar", "Em cada cliente, uma por uma", "No primeiro cliente e replicar", "Na empresa 9990"], e: "A 9995 é a Padrão Geral. Criar nela e replicar mantém o mesmo código em todas as empresas.", f: "Replicação de conta contábil" },
      { t: "fio", p: "Qual data de cadastro usar na conta nova?", o: ["Uma antiga, como 01/01/2020", "A data de hoje", "O último dia do mês", "A do próximo fechamento"], e: "Use uma data antiga, como 01/01/2020. Com a data de hoje, a conta não aceita lançamentos em meses anteriores.", f: "Criação de conta contábil" }
    ]
  },
  {
    id: "contabil-banco", area: "contabil", nome: "Extrato e conciliação", cliente: "Pousada Mar Azul",
    caso: "A pousada tem três contas no banco e o extrato não bate com o balancete.",
    boom: "Os lançamentos do banco entraram em dobro e o saldo virou ficção.",
    salvo: "Saldo do banco e da contabilidade iguais, centavo por centavo.",
    etapas: [
      { t: "ordem", p: "O cliente vai conectar o banco pelo Open Finance. Qual a ordem?", o: ["Acessar o portal do cliente", "Escolher o banco", "Fazer login no banco e autorizar", "Ver “Consentimento realizado com sucesso”", "Status mudar para Conectado"], e: "Se o cliente não chegar à tela de consentimento realizado, a conexão não foi concluída.", f: "Integração bancária Open Finance" },
      { t: "senha", p: "Digite o caminho da conciliação do banco.", c: ["Movimentos", "Conciliação", "Bancária"], d: ["Relatórios", "Lançamentos", "Zeramento"], e: "A tela fica em Movimentos > Conciliação > Bancária: extrato à esquerda, contabilidade à direita.", f: "Conciliação bancária" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["O arquivo OFX entra em períodos de até 30 dias", "O extrato integrado exige histórico", "Cifrão verde indica que não há pendência"], x: ["O extrato em PDF é importado direto", "“Ativo” no Onvio já confirma o consentimento", "O sistema barra lançamento contábil repetido"], e: "“Ativo” no Onvio indica só convite enviado. E a contabilidade não confere duplicidade: importar duas vezes duplica.", f: "Importação de extrato bancário" },
      { t: "fio", p: "Os lançamentos do banco já foram feitos à mão. Como importar o OFX?", o: ["Sem gerar lançamentos, só para conciliar", "Gerando lançamentos, para reforçar", "Gerando e excluindo os repetidos", "Em outra conta de banco"], e: "Gerar lançamentos nesse caso duplica tudo. Importe sem gerar e use o extrato para conciliar.", f: "Importação de extrato bancário" },
      { t: "fio", p: "São três contas no mesmo banco. Quantos consentimentos fazer?", o: ["Três, um por conta", "Um por CNPJ", "Um por banco", "Nenhum: o banco libera sozinho"], e: "O consentimento é por conta corrente, e não por CNPJ ou banco.", f: "Integração bancária Open Finance" },
      { t: "fio", p: "A conciliação automática falhou porque as datas não batem. O que fazer?", o: ["Desmarcar a data e usar valor e tipo", "Usar a coluna Desconsiderar", "Excluir o lançamento contábil", "Importar o extrato outra vez"], e: "O sistema só cruza o que for idêntico nos critérios marcados. Evite Desconsiderar, porque altera o saldo.", f: "Conciliação bancária" },
      { t: "fio", p: "Ao contabilizar o extrato, qual conta nunca vai na contrapartida?", o: ["A do próprio banco do extrato", "A de tarifas bancárias", "A de clientes", "A de fornecedores"], e: "O banco já é um dos lados do lançamento. A contrapartida mostra de onde veio ou para onde foi o dinheiro.", f: "Acesso a extrato bancário integrado" }
    ]
  },
  {
    id: "contabil-integracao", area: "contabil", nome: "Integração contábil", cliente: "Construtora Pilar",
    caso: "Folha e Fiscal estão prontos. Falta tudo chegar à contabilidade.",
    boom: "Os lançamentos duplicaram e ninguém sabe mais de onde veio cada valor.",
    salvo: "Folha e Fiscal na contabilidade, com débito igual ao crédito.",
    etapas: [
      { t: "ordem", p: "Leve os impostos do Fiscal para a contabilidade. Qual a ordem?", o: ["Apurar os impostos", "Abrir a Integração Contábil", "Gerar", "Conferir débitos e créditos", "Gravar"], e: "Apurar não é integrar. Depois da apuração ainda é preciso gerar, conferir e gravar a integração.", f: "Integração fiscal-contábil" },
      { t: "senha", p: "Digite o caminho para excluir lançamentos em lote.", c: ["Utilitários", "Exclusão", "Lançamentos"], d: ["Movimentos", "Fechamento", "Arquivos"], e: "A exclusão em lote fica em Utilitários > Exclusão > Lançamentos. O Reincluir recupera só a última exclusão.", f: "Alteração de lançamentos em lote" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["A folha pode ser integrada sem ser finalizada", "Regerar sem gravar não salva nada", "Período fechado bloqueia a regeração"], x: ["É preciso regerar a cada nota importada", "Por padrão, a folha se integra sozinha", "Integrar não duplica o que já foi lançado à mão"], e: "A nota importada já gera contabilidade. A folha depende de comando ou rotina agendada, e o que foi lançado à mão duplica.", f: "Integração contábil automática" },
      { t: "fio", p: "Apareceu “rubricas não configuradas” na integração. O que fazer?", o: ["Emitir o relatório e corrigir antes", "Clicar em Continuar", "Lançar a diferença à mão", "Desmarcar as provisões"], e: "Quem clica em Continuar deixa valores de fora. Emita o relatório, vincule as rubricas e gere de novo.", f: "Integração contábil automática" },
      { t: "fio", p: "Um lançamento vindo do Fiscal está errado. Onde corrigir?", o: ["No Fiscal, e regerar", "Na Contabilidade, direto", "Nos dois, com o mesmo valor", "Com um lançamento de estorno"], e: "Corrigir na Contabilidade perde o vínculo e duplica quando alguém regerar. Ajuste sempre na origem.", f: "Alteração de lançamentos em lote" },
      { t: "fio", p: "Impostos apurados no Fiscal, mas ausentes no balancete. O que falta?", o: ["Gerar a integração contábil", "Emitir as guias", "Fechar o período", "Transmitir o SPED"], e: "As notas contabilizam ao importar, mas os impostos apurados só vão com o comando de integração.", f: "Integração fiscal-contábil" },
      { t: "fio", p: "Preciso excluir só os lançamentos do extrato de março. Como filtrar?", o: ["Pelo período e pela origem", "Só pelo período", "Só pelo usuário", "Sem filtro, e reincluir o resto"], e: "Período sem origem apaga tudo do mês. Marque sempre a origem, neste caso Extrato Bancário.", f: "Alteração de lançamentos em lote" }
    ]
  },
  {
    id: "contabil-encerramento", area: "contabil", nome: "Encerramento do período", cliente: "Grupo Horizonte",
    caso: "O trimestre acabou e o diretor quer o balanço na mesa.",
    boom: "Ativo e passivo não bateram, bem na frente da diretoria.",
    salvo: "Balanço fechado e apresentado sem nenhuma diferença.",
    etapas: [
      { t: "ordem", p: "Encerre o trimestre no Lucro Real. Qual a ordem?", o: ["Calcular os impostos", "Integrar os impostos", "Executar o zeramento", "Conferir o balancete", "Fechar o período"], e: "Zerar antes de integrar os impostos gera diferença entre ativo e passivo.", f: "Processo de zeramento contábil" },
      { t: "senha", p: "Digite o caminho do relatório que compara os meses lado a lado.", c: ["Relatórios", "Acompanhamentos", "Comparativo de Movimento"], d: ["Utilitários", "Demonstrativos", "Razão"], e: "No Comparativo de Movimento, marque Desconsiderar zeramento e Desconsiderar saldo anterior para isolar cada mês.", f: "Emissão de demonstrativos contábeis" },
      { t: "chaves", p: "Ligue só as chaves com informação verdadeira.", v: ["O grupo 5 é transitório e não sai no balanço", "Com “Imprimir número”, o Razão abre o lançamento", "Receita sem vínculo deixa a DRE incorreta"], x: ["O fechamento zera receitas e despesas", "Toda empresa precisa zerar todo mês", "Ao fechar setembro, só outubro fica bloqueado"], e: "Fechar bloqueia alterações até a competência informada; zerar encerra o resultado. O zeramento é trimestral no Lucro Real e anual nos demais.", f: "Processo de zeramento contábil" },
      { t: "fio", p: "O zeramento saiu errado. O que excluir para desfazer?", o: ["Zeramento, Transferência e Compensação", "Só o Zeramento", "Só a Transferência", "Todos os lançamentos do mês"], e: "O zeramento gera lançamentos com origens diferentes. Se sobrar uma, o próximo zeramento duplica.", f: "Processo de zeramento contábil" },
      { t: "fio", p: "Setembro está fechado e preciso alterar. O que informar em Fechamento?", o: ["Agosto", "Setembro", "Outubro", "Dezembro"], e: "O sistema bloqueia até a competência informada. Para liberar setembro, informe agosto e feche de novo depois.", f: "Fechamento de período contábil" },
      { t: "fio", p: "Cliente do Simples quer fechar o mês sem zerar. Pode?", o: ["Sim, são processos separados", "Não, o fechamento já zera", "Só depois de entregar o SPED", "Só se não houver lucro"], e: "Fechamento e zeramento são separados. No Simples, dá para fechar todo mês e zerar uma vez por ano.", f: "Fechamento de período contábil" },
      { t: "fio", p: "Mandei zerar e o sistema não fez nada. Qual a causa provável?", o: ["Já há um zeramento importado", "O plano de contas está vazio", "Falta o certificado digital", "O mês não tem folha"], e: "Se as contas já vieram zeradas do sistema anterior, não há saldo. Exclua o zeramento importado e refaça.", f: "Processo de zeramento contábil" }
    ]
  }
];
