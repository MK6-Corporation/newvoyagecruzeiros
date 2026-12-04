/* =========================================================================
   NEW VOYAGES CRUZEIROS: LEADS DA LP NO GOOGLE SHEETS
   -------------------------------------------------------------------------
   Este script fica DENTRO da planilha (Extensões > Apps Script) e faz duas
   coisas:

   1. Organiza a planilha: cria a aba "Leads" com cabeçalho, cores, filtros,
      status do atendimento e a aba "Resumo" com os números do funil.
   2. Recebe cada lead enviado pelo formulário da LP e grava uma linha nova,
      sempre com o mais recente no topo.

   Passo a passo de instalação no arquivo LEIA-ME.md, seção "Leads na planilha".
   ========================================================================= */

const CONFIG = {
  abaLeads: "Leads",
  abaResumo: "Resumo",
  fuso: "America/Sao_Paulo",
  // E-mail que recebe um aviso a cada lead "Quente". Deixe "" para desligar.
  emailAviso: "",
  status: ["Novo", "Em atendimento", "Cotação enviada", "Negociando", "Fechado", "Perdido"]
};

const COR = {
  marinho: "#0B2650", dourado: "#E9B253", offWhite: "#F7F3EB", linha: "#E4DCCB",
  quente: "#F8D7D3", quenteTexto: "#9B2C1F", morno: "#FCEBC7", mornoTexto: "#8A5A00", frio: "#DCE7F5", frioTexto: "#214478"
};

/* Colunas da aba Leads. "chave" é o nome do campo que a LP envia. */
const COLUNAS = [
  { titulo: "Recebido em",           chave: "_recebido",        largura: 135, formato: "dd/MM/yyyy HH:mm" },
  { titulo: "Status",                chave: "_status",          largura: 140 },
  { titulo: "Temperatura",           chave: "temperatura",      largura: 105 },
  { titulo: "Score",                 chave: "score",            largura: 60,  formato: "0" },
  { titulo: "Nome",                  chave: "nome",             largura: 170 },
  { titulo: "WhatsApp",              chave: "_whatsapp",        largura: 140 },
  { titulo: "E-mail",                chave: "email",            largura: 190 },
  { titulo: "Cidade",                chave: "cidade",           largura: 130 },
  { titulo: "Cruzeiro de interesse", chave: "viagem",           largura: 300 },
  { titulo: "Valor de referência",   chave: "valor_referencia", largura: 130, formato: "\"R$\" #,##0.00" },
  { titulo: "Viajantes",             chave: "viajantes",        largura: 110 },
  { titulo: "Crianças",              chave: "criancas",         largura: 80 },
  { titulo: "Idades das crianças",   chave: "idades_criancas",  largura: 120 },
  { titulo: "Passaporte",            chave: "passaporte",       largura: 150 },
  { titulo: "Quando pretende fechar", chave: "fechamento",      largura: 170 },
  { titulo: "Investimento",          chave: "investimento",     largura: 160 },
  { titulo: "Pagamento",             chave: "pagamento",        largura: 140 },
  { titulo: "Próximo contato",       chave: "_proximo",         largura: 120, formato: "dd/MM/yyyy" },
  { titulo: "Observações",           chave: "_obs",             largura: 260 },
  { titulo: "Origem",                chave: "utm_source",       largura: 100 },
  { titulo: "Mídia",                 chave: "utm_medium",       largura: 100 },
  { titulo: "Campanha",              chave: "utm_campaign",     largura: 150 },
  { titulo: "Conteúdo",              chave: "utm_content",      largura: 120 },
  { titulo: "Termo",                 chave: "utm_term",         largura: 120 },
  { titulo: "gclid",                 chave: "gclid",            largura: 90 },
  { titulo: "fbclid",                chave: "fbclid",           largura: 90 },
  { titulo: "Página",                chave: "pagina",           largura: 200 },
  { titulo: "ID da oferta",          chave: "oferta_id",        largura: 170 }
];

const col = (chave) => COLUNAS.findIndex((c) => c.chave === chave) + 1;
const letra = (n) => { let s = ""; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };

/* =======================================================================
   MENU
   ======================================================================= */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("New Voyages")
    .addItem("Organizar planilha", "organizarPlanilha")
    .addItem("Ordenar: mais recentes no topo", "ordenarLeads")
    .addSeparator()
    .addItem("Inserir lead de teste", "inserirLeadTeste")
    .addToUi();
}

/* =======================================================================
   1. ORGANIZAR A PLANILHA (pode rodar quantas vezes quiser)
   ======================================================================= */
function organizarPlanilha() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(CONFIG.fuso);

  // Aba Leads: reaproveita a "Página1" vazia, se existir
  let aba = ss.getSheetByName(CONFIG.abaLeads);
  if (!aba) {
    const vazia = ss.getSheets().find((s) => s.getLastRow() === 0 && /^(Página|Sheet|Planilha)\s?1$/i.test(s.getName()));
    aba = vazia ? vazia.setName(CONFIG.abaLeads) : ss.insertSheet(CONFIG.abaLeads, 0);
  }
  ss.setActiveSheet(aba); ss.moveActiveSheet(1);

  const n = COLUNAS.length;
  if (aba.getMaxColumns() < n) aba.insertColumnsAfter(aba.getMaxColumns(), n - aba.getMaxColumns());
  if (aba.getMaxColumns() > n) aba.deleteColumns(n + 1, aba.getMaxColumns() - n);
  const linhasNecessarias = Math.max(500, aba.getLastRow() + 500);
  if (aba.getMaxRows() < linhasNecessarias) aba.insertRowsAfter(aba.getMaxRows(), linhasNecessarias - aba.getMaxRows());

  // Cabeçalho
  const cab = aba.getRange(1, 1, 1, n);
  cab.setValues([COLUNAS.map((c) => c.titulo)])
    .setBackground(COR.marinho).setFontColor("#FFFFFF").setFontWeight("bold")
    .setFontFamily("Montserrat").setFontSize(10).setVerticalAlignment("middle").setWrap(true);
  aba.getRange(1, col("_status"), 1, col("score") - col("_status") + 1).setFontColor(COR.dourado);
  aba.setRowHeight(1, 42);
  aba.setFrozenRows(1);
  aba.setFrozenColumns(col("nome"));

  // Corpo
  const corpo = aba.getRange(2, 1, aba.getMaxRows() - 1, n);
  corpo.setFontFamily("Montserrat").setFontSize(10).setVerticalAlignment("middle").setFontColor(COR.marinho);
  COLUNAS.forEach((c, i) => {
    aba.setColumnWidth(i + 1, c.largura);
    const faixa = aba.getRange(2, i + 1, aba.getMaxRows() - 1, 1);
    faixa.setNumberFormat(c.formato || "@"); // "@" = texto, evita o Sheets virar telefone em número
  });
  aba.getRange(2, col("viagem"), aba.getMaxRows() - 1, 1).setWrap(true);
  aba.getRange(2, col("_obs"), aba.getMaxRows() - 1, 1).setWrap(true);
  aba.getRange(2, col("_status"), aba.getMaxRows() - 1, 3).setHorizontalAlignment("center");

  // Status do atendimento: lista suspensa
  aba.getRange(2, col("_status"), aba.getMaxRows() - 1, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(CONFIG.status, true).setAllowInvalid(false).build());
  // Próximo contato: calendário
  aba.getRange(2, col("_proximo"), aba.getMaxRows() - 1, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());

  // Cores automáticas
  const L = (k) => letra(col(k));
  const sep = separador();
  const tudo = aba.getRange(2, 1, aba.getMaxRows() - 1, n);
  const temp = aba.getRange(2, col("temperatura"), aba.getMaxRows() - 1, 1);
  const stat = aba.getRange(2, col("_status"), aba.getMaxRows() - 1, 1);
  const prox = aba.getRange(2, col("_proximo"), aba.getMaxRows() - 1, 1);
  const regra = (faixa, cond, fundo, texto) => {
    const r = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(cond.replace(/§/g, sep)).setBackground(fundo).setRanges([faixa]);
    if (texto) r.setFontColor(texto);
    return r.build();
  };
  const s = (v) => `=$${L("_status")}2="${v}"`;
  aba.setConditionalFormatRules([
    regra(temp, `=$${L("temperatura")}2="Quente"`, COR.quente, COR.quenteTexto),
    regra(temp, `=$${L("temperatura")}2="Morno"`, COR.morno, COR.mornoTexto),
    regra(temp, `=$${L("temperatura")}2="Frio"`, COR.frio, COR.frioTexto),
    regra(stat, s("Novo"), COR.dourado, COR.marinho),
    regra(stat, s("Em atendimento"), "#DCE7F5", "#214478"),
    regra(stat, s("Cotação enviada"), "#E6E0F5", "#4A3A8C"),
    regra(stat, s("Negociando"), "#FCEBC7", "#8A5A00"),
    regra(stat, s("Fechado"), "#D4EDDA", "#1E6B34"),
    regra(stat, s("Perdido"), "#ECECEC", "#777777"),
    // Próximo contato vencido (e ainda não fechado/perdido) fica vermelho
    regra(prox, `=AND($${L("_proximo")}2<>""§$${L("_proximo")}2<=TODAY()§$${L("_status")}2<>"Fechado"§$${L("_status")}2<>"Perdido")`, COR.quente, COR.quenteTexto),
    // Linha zebrada para facilitar a leitura
    regra(tudo, `=AND($${L("_recebido")}2<>""§ISEVEN(ROW()))`, COR.offWhite)
  ]);

  // Converte WhatsApp antigos em fórmula (versão anterior) para link no texto
  if (aba.getLastRow() > 1) {
    const faixaZap = aba.getRange(2, col("_whatsapp"), aba.getLastRow() - 1, 1);
    faixaZap.getFormulas().forEach(([f], i) => {
      const m = f.match(/wa\.me\/(\d+)/);
      if (!m) return;
      faixaZap.getCell(i + 1, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
        .setText(formatarFone(m[1].replace(/^55/, ""))).setLinkUrl("https://wa.me/" + m[1]).build());
    });
  }

  // Filtro no cabeçalho
  if (aba.getFilter()) aba.getFilter().remove();
  aba.getRange(1, 1, aba.getMaxRows(), n).createFilter();

  montarResumo(ss);
  ss.setActiveSheet(aba);
  ss.toast("Planilha organizada.", "New Voyages", 4);
}

function montarResumo(ss) {
  let r = ss.getSheetByName(CONFIG.abaResumo);
  if (!r) r = ss.insertSheet(CONFIG.abaResumo, 1);
  r.clear(); r.clearConditionalFormatRules();
  r.setHiddenGridlines(true);

  const A = `'${CONFIG.abaLeads}'!`;
  const rec = `${A}${letra(col("_recebido"))}2:${letra(col("_recebido"))}`;
  const st = `${A}${letra(col("_status"))}2:${letra(col("_status"))}`;
  const tp = `${A}${letra(col("temperatura"))}2:${letra(col("temperatura"))}`;
  const vg = `${A}${letra(col("viagem"))}2:${letra(col("viagem"))}`;
  const og = `${A}${letra(col("utm_source"))}2:${letra(col("utm_source"))}`;

  // Planilha em português usa ";" entre os argumentos das fórmulas; em inglês, ",".
  // As fórmulas abaixo usam § e o script troca pelo separador certo.
  const sep = separador();
  const F = (txt) => txt.replace(/§/g, sep);
  const L = (k) => letra(col(k));

  const linhas = [
    ["Resumo dos leads", ""],
    ["", ""],
    ["Total de leads", `=COUNTA(${rec})`],
    ["Hoje", `=COUNTIFS(${rec}§">="&TODAY())`],
    ["Últimos 7 dias", `=COUNTIFS(${rec}§">="&TODAY()-6)`],
    ["Este mês", `=COUNTIFS(${rec}§">="&EOMONTH(TODAY()§-1)+1)`],
    ["", ""],
    ["Temperatura", "Leads"],
    ["Quente", `=COUNTIF(${tp}§"Quente")`],
    ["Morno", `=COUNTIF(${tp}§"Morno")`],
    ["Frio", `=COUNTIF(${tp}§"Frio")`],
    ["", ""],
    ["Status do atendimento", "Leads"]
  ].concat(CONFIG.status.map((v) => [v, `=COUNTIF(${st}§"${v}")`]))
   .concat([["Taxa de fechamento", `=IFERROR(COUNTIF(${st}§"Fechado")/COUNTA(${rec})§0)`]]);
  linhas.forEach(([rotulo, valor], i) => {
    r.getRange(i + 1, 1).setValue(rotulo);
    if (valor.startsWith("=")) r.getRange(i + 1, 2).setFormula(F(valor)); else r.getRange(i + 1, 2).setValue(valor);
  });

  // Tabelas dinâmicas por cruzeiro e por origem
  const vgCol = L("viagem"), ogCol = L("utm_source"), recCol = L("_recebido");
  r.getRange("D1").setValue("Leads por cruzeiro");
  r.getRange("D3").setFormula(F(`=IFERROR(QUERY(${vg}§"select ${vgCol}, count(${vgCol}) where ${vgCol} <> '' group by ${vgCol} order by count(${vgCol}) desc label ${vgCol} 'Cruzeiro', count(${vgCol}) 'Leads'"§0)§"Sem leads ainda")`));
  r.getRange("G1").setValue("Leads por origem");
  r.getRange("G3").setFormula(F(`=IFERROR(QUERY(${A}${recCol}2:${ogCol}§"select ${ogCol}, count(${recCol}) where ${recCol} is not null group by ${ogCol} order by count(${recCol}) desc label ${ogCol} 'Origem', count(${recCol}) 'Leads'"§0)§"Sem leads ainda")`));

  // Visual
  r.getRange(1, 1, 60, 8).setFontFamily("Montserrat").setFontSize(10).setFontColor(COR.marinho).setVerticalAlignment("middle");
  [["A1"], ["D1"], ["G1"]].forEach(([c]) => r.getRange(c).setFontSize(15).setFontWeight("bold"));
  [8, 13].forEach((l) => r.getRange(l, 1, 1, 2).setBackground(COR.marinho).setFontColor("#FFFFFF").setFontWeight("bold"));
  r.getRange("D3:E3").setBackground(COR.marinho).setFontColor("#FFFFFF").setFontWeight("bold");
  r.getRange("G3:H3").setBackground(COR.marinho).setFontColor("#FFFFFF").setFontWeight("bold");
  r.getRange("A3:B6").setBackground(COR.offWhite);
  r.getRange("B3:B6").setFontSize(14).setFontWeight("bold");
  r.getRange(9, 1).setBackground(COR.quente).setFontColor(COR.quenteTexto);
  r.getRange(10, 1).setBackground(COR.morno).setFontColor(COR.mornoTexto);
  r.getRange(11, 1).setBackground(COR.frio).setFontColor(COR.frioTexto);
  r.getRange(linhas.length, 2).setNumberFormat("0%");
  r.getRange(linhas.length, 1, 1, 2).setFontWeight("bold").setBorder(true, null, null, null, null, null, COR.dourado, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  r.getRange("B1:B60").setHorizontalAlignment("center");
  r.getRange("E1:E60").setHorizontalAlignment("center");
  r.getRange("H1:H60").setHorizontalAlignment("center");
  r.setColumnWidth(1, 190); r.setColumnWidth(2, 80); r.setColumnWidth(3, 30);
  r.setColumnWidth(4, 340); r.setColumnWidth(5, 70); r.setColumnWidth(6, 30);
  r.setColumnWidth(7, 150); r.setColumnWidth(8, 70);
  r.getRange("D3:D60").setWrap(true);
}

// Descobre qual separador de argumentos a planilha aceita ("," em inglês, ";" em português).
// O teste usa uma célula escondida no fim da aba Resumo, sem criar abas novas.
function separador() {
  const ss = SpreadsheetApp.getActive();
  const sobra = ss.getSheetByName("_teste_formula"); // de uma versão anterior do script
  if (sobra && ss.getSheets().length > 1) ss.deleteSheet(sobra);
  const r = ss.getSheetByName(CONFIG.abaResumo) || ss.insertSheet(CONFIG.abaResumo);
  const c = r.getRange(r.getMaxRows(), r.getMaxColumns());
  c.setFormula("=SUM(1,2)");
  SpreadsheetApp.flush();
  const ok = c.getValue() === 3;
  c.clearContent();
  return ok ? "," : ";";
}

/* =======================================================================
   2. RECEBER LEADS DA LP (Web App)
   ======================================================================= */
function doPost(e) {
  const dados = (e && e.parameter) || {};
  if (!dados.nome || !dados.whatsapp) return resposta({ ok: false, erro: "nome e whatsapp são obrigatórios" });
  try {
    gravarLead(dados);
    return resposta({ ok: true });
  } catch (err) {
    console.error(err);
    return resposta({ ok: false, erro: String(err) });
  }
}

// Abrir a URL do Web App no navegador mostra se ele está no ar
function doGet() { return resposta({ ok: true, servico: "Leads New Voyages" }); }

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function gravarLead(dados) {
  const trava = LockService.getScriptLock();
  trava.waitLock(20000); // dois leads ao mesmo tempo não se sobrescrevem
  try {
    const ss = SpreadsheetApp.getActive();
    let aba = ss.getSheetByName(CONFIG.abaLeads);
    // Primeira vez, ou planilha quase cheia: (re)organiza e abre mais 500 linhas formatadas
    if (!aba || aba.getLastRow() >= aba.getMaxRows() - 5) { organizarPlanilha(); aba = ss.getSheetByName(CONFIG.abaLeads); }

    const zap = String(dados.whatsapp).replace(/\D/g, "");
    const zapIntl = zap.length <= 11 ? "55" + zap : zap;

    // Lead repetido: avisa nas observações
    let obs = "";
    const ultima = aba.getLastRow();
    if (ultima > 1) {
      const fones = aba.getRange(2, col("_whatsapp"), ultima - 1, 1).getDisplayValues().map((l) => l[0].replace(/\D/g, ""));
      const datas = aba.getRange(2, col("_recebido"), ultima - 1, 1).getValues();
      const i = fones.indexOf(zap);
      if (i >= 0) obs = "Já tinha enviado em " + Utilities.formatDate(new Date(datas[i][0]), CONFIG.fuso, "dd/MM/yyyy HH:mm");
    }

    const linha = COLUNAS.map((c) => {
      switch (c.chave) {
        case "_recebido": return new Date();
        case "_status": return "Novo";
        case "_whatsapp": return formatarFone(zap);
        case "_proximo": return "";
        case "_obs": return obs;
        case "score": return dados.score === undefined || dados.score === "" ? "" : Number(dados.score);
        case "valor_referencia": return dados.valor_referencia ? Number(dados.valor_referencia) : "";
        default: return limpar(dados[c.chave]);
      }
    });

    aba.appendRow(linha);
    // WhatsApp clicável (link no texto, sem fórmula)
    const nova = aba.getLastRow();
    aba.getRange(nova, col("_whatsapp")).setRichTextValue(
      SpreadsheetApp.newRichTextValue().setText(formatarFone(zap)).setLinkUrl("https://wa.me/" + zapIntl).build());
    SpreadsheetApp.flush();
    ordenarLeads();

    if (CONFIG.emailAviso && dados.temperatura === "Quente") {
      MailApp.sendEmail(CONFIG.emailAviso, `Lead quente: ${limpar(dados.nome)}`,
        `${limpar(dados.nome)} (${formatarFone(zap)})\n${limpar(dados.viagem)}\n` +
        `Fechamento: ${limpar(dados.fechamento)}\nInvestimento: ${limpar(dados.investimento)}\n\n` +
        `WhatsApp: https://wa.me/${zapIntl}\nPlanilha: ${ss.getUrl()}`);
    }
  } finally {
    trava.releaseLock();
  }
}

function ordenarLeads() {
  const aba = SpreadsheetApp.getActive().getSheetByName(CONFIG.abaLeads);
  const ultima = aba.getLastRow();
  if (ultima > 2) aba.getRange(2, 1, ultima - 1, COLUNAS.length).sort({ column: col("_recebido"), ascending: false });
}

function formatarFone(d) {
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

// Texto puro: corta tamanho e impede que algo vire fórmula na planilha
function limpar(v) {
  if (v === undefined || v === null) return "";
  let s = String(v).trim().slice(0, 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

/* =======================================================================
   TESTE: Menu New Voyages > Inserir lead de teste
   ======================================================================= */
function inserirLeadTeste() {
  gravarLead({
    nome: "Lead de teste", whatsapp: "42988733944", email: "teste@exemplo.com", cidade: "Ponta Grossa",
    viagem: "MSC Virtuosa, 06/02/2027 (Santos › Búzios › Salvador › Maceió › Santos)", tipo: "pacote",
    oferta_id: "msc-virtuosa-fev27", valor_referencia: "17676", viajantes: "2 adultos", criancas: "Não",
    passaporte: "", fechamento: "Nos próximos 30 dias", investimento: "R$ 15 a 25 mil", pagamento: "Parcelado",
    score: "11", temperatura: "Quente", utm_source: "teste", pagina: "https://newvoyagescruzeiros.com/"
  });
  SpreadsheetApp.getActive().toast("Lead de teste inserido. Pode apagar a linha depois.", "New Voyages", 5);
}
