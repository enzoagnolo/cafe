// ================= CONFIG =================
const userCorreto = "enzo";
const passCorreto = "1234";

let vendas = JSON.parse(localStorage.getItem("vendas")) || [];
let historicoCustos = JSON.parse(localStorage.getItem("historicoCustos")) || [];
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];

// ================= LOGIN =================
function login() {
  const u = document.getElementById("user").value;
  const p = document.getElementById("pass").value;

  if (u === userCorreto && p === passCorreto) {
    localStorage.setItem("logado", "true");
    iniciarApp();
  } else {
    alert("Acesso negado");
  }
}

function iniciarApp() {
  document.getElementById("login").style.display = "none";
  document.getElementById("app").style.display = "block";
  mostrarAba("custos");
  atualizarTudo();
}

function logout() {
  localStorage.removeItem("logado");
  location.reload();
}

if (localStorage.getItem("logado") === "true") {
  iniciarApp();
}

// ================= ABAS =================
function mostrarAba(nome) {
  document.querySelectorAll(".aba").forEach(a => a.classList.remove("active"));
  document.getElementById(nome).classList.add("active");
}

// ================= CUSTOS =================
function calcularCustos() {
  const kgRoca = Number(document.getElementById("kgRoca").value);
  const valorKgRoca = Number(document.getElementById("valorKgRoca").value);

  const kgOutono = Number(document.getElementById("kgOutono").value);
  const valorKgOutono = Number(document.getElementById("valorKgOutono").value);

  if (kgRoca <= 0 || valorKgRoca <= 0 || kgOutono <= 0 || valorKgOutono <= 0) {
    return alert("Preencha os dados do café");
  }

  const custoCafeRoca = kgRoca * valorKgRoca;
  const custoCafeOutono = kgOutono * valorKgOutono;

  const qtdRoca = kgRoca / 0.25;
  const qtdOutono = kgOutono / 0.25;

  const cafeUnitRoca = custoCafeRoca / qtdRoca;
  const cafeUnitOutono = custoCafeOutono / qtdOutono;

  const embUnit = (Number(document.getElementById("valorEmbTotal").value) || 0) /
                  (Number(document.getElementById("qtdEmb").value) || 1);

  const adesivoUnit = (Number(document.getElementById("valorAdesivoTotal").value) || 0) /
                      (Number(document.getElementById("qtdAdesivo").value) || 1);

  const custoPorGrama = (Number(document.getElementById("valorCanela").value) || 0) /
                        (Number(document.getElementById("qtdCanelaTotal").value) || 1);

  const canelaUnit = custoPorGrama * 6;

  const custoFinalRoca = cafeUnitRoca + embUnit + adesivoUnit;
  const custoFinalOutono = cafeUnitOutono + embUnit + adesivoUnit + canelaUnit;

  localStorage.setItem("custoRoca", JSON.stringify({ unitario: custoFinalRoca }));
  localStorage.setItem("custoOutono", JSON.stringify({ unitario: custoFinalOutono }));

  document.getElementById("gastoRoca").innerText = "R$ " + custoFinalRoca.toFixed(2);
  document.getElementById("gastoOutono").innerText = "R$ " + custoFinalOutono.toFixed(2);

  historicoCustos.push({
    data: new Date().toLocaleDateString(),
    roca: custoFinalRoca,
    outono: custoFinalOutono
  });

  localStorage.setItem("historicoCustos", JSON.stringify(historicoCustos));
  atualizarHistorico();
}

// ================= VENDAS =================
function registrarVenda() {
  const data = document.getElementById("data").value;
  const cliente = document.getElementById("cliente").value;
  const produto = document.getElementById("produtoVenda").value;
  const quantidade = Number(document.getElementById("quantidade").value);
  const preco = Number(document.getElementById("valor").value);

  if (!data || !cliente || quantidade <= 0 || preco <= 0) {
    return alert("Preencha tudo corretamente");
  }

  const total = quantidade * preco;

  vendas.push({ data, cliente, produto, quantidade, preco, total });

  localStorage.setItem("vendas", JSON.stringify(vendas));

  document.getElementById("cliente").value = "";
  document.getElementById("quantidade").value = "";
  document.getElementById("valor").value = "";

  atualizarTudo();
}

function excluirVenda(i) {
  vendas.splice(i, 1);
  localStorage.setItem("vendas", JSON.stringify(vendas));
  atualizarTudo();
}

// ================= TABELA VENDAS =================
function atualizarVendas() {
  const tabela = document.getElementById("tabelaVendas");
  if (!tabela) return;

  let roca = 0;
  let outono = 0;

  tabela.innerHTML = `
    <tr>
      <th>Data</th>
      <th>Cliente</th>
      <th>Produto</th>
      <th>Qtd</th>
      <th>Preço</th>
      <th>Total</th>
      <th>Ação</th>
    </tr>
  `;

  vendas.forEach((v, i) => {
    tabela.innerHTML += `
      <tr>
        <td>${v.data}</td>
        <td>${v.cliente}</td>
        <td>${v.produto}</td>
        <td>${v.quantidade}</td>
        <td>${v.preco.toFixed(2)}</td>
        <td>${v.total.toFixed(2)}</td>
        <td><button onclick="excluirVenda(${i})">Excluir</button></td>
      </tr>
    `;

    if (v.produto === "Sabor da Roça") roca += v.quantidade;
    if (v.produto === "Outono") outono += v.quantidade;
  });

  document.getElementById("roca").innerText = roca;
  document.getElementById("outono").innerText = outono;
}

// ================= FATURAMENTO =================
function atualizarFaturamento() {
  let bruto = 0;
  let custoTotal = 0;

  let lucroRoca = 0;
  let lucroOutono = 0;

  let reposicao = 0;
  let embalagem = 0;
  let oferta = 0;
  let lucroEmpresa = 0;

  const custoRoca = JSON.parse(localStorage.getItem("custoRoca"));
  const custoOutono = JSON.parse(localStorage.getItem("custoOutono"));

  vendas.forEach(v => {
    bruto += v.total;

    reposicao += 17 * v.quantidade;
    embalagem += 2.5 * v.quantidade;
    oferta += 1 * v.quantidade;
    lucroEmpresa += 10 * v.quantidade;

    if (v.produto === "Sabor da Roça" && custoRoca) {
      custoTotal += custoRoca.unitario * v.quantidade;
      lucroRoca += (v.preco - custoRoca.unitario) * v.quantidade;
    }

    if (v.produto === "Outono" && custoOutono) {
      custoTotal += custoOutono.unitario * v.quantidade;
      lucroOutono += (v.preco - custoOutono.unitario) * v.quantidade;
    }
  });

  // 🔥 SUBTRAIR GASTOS (CORRETO - FORA DO LOOP)
  gastos.forEach(g => {
    if (g.tipo === "reposicao") reposicao -= g.valor;
    if (g.tipo === "embalagem") embalagem -= g.valor;
    if (g.tipo === "oferta") oferta -= g.valor;
    if (g.tipo === "lucro") lucroEmpresa -= g.valor;
  });

  const lucro = bruto - custoTotal;

  document.getElementById("bruto").innerText = bruto.toFixed(2);
  document.getElementById("custosTotal").innerText = custoTotal.toFixed(2);
  document.getElementById("lucro").innerText = lucro.toFixed(2);

  document.getElementById("lucroRoca").innerText = lucroRoca.toFixed(2);
  document.getElementById("lucroOutono").innerText = lucroOutono.toFixed(2);

  document.getElementById("tabelaReposicao").innerHTML = `
    <tr><th>Reposição</th></tr>
    <tr><td>R$ ${reposicao.toFixed(2)}</td></tr>
  `;

  document.getElementById("tabelaEmbalagem").innerHTML = `
    <tr><th>Embalagem</th></tr>
    <tr><td>R$ ${embalagem.toFixed(2)}</td></tr>
  `;

  document.getElementById("tabelaOferta").innerHTML = `
    <tr><th>Oferta</th></tr>
    <tr><td>R$ ${oferta.toFixed(2)}</td></tr>
  `;

  document.getElementById("tabelaLucroEmpresa").innerHTML = `
    <tr><th>Lucro Empresa</th></tr>
    <tr><td>R$ ${lucroEmpresa.toFixed(2)}</td></tr>
  `;
}

// ================= GASTOS =================
function registrarGasto() {
  const tipo = document.getElementById("tipoGasto").value;
  const valor = Number(document.getElementById("valorGasto").value);

  if (valor <= 0) return alert("Valor inválido");

  gastos.push({
    data: new Date().toLocaleDateString(),
    tipo,
    valor
  });

  localStorage.setItem("gastos", JSON.stringify(gastos));

  document.getElementById("valorGasto").value = "";

  atualizarTudo();
}

function atualizarGastos() {
  const tabela = document.getElementById("tabelaGastos");
  if (!tabela) return;

  tabela.innerHTML = `
    <tr>
      <th>Data</th>
      <th>Tipo</th>
      <th>Valor</th>
      <th>Ação</th>
    </tr>
  `;

  gastos.forEach((g, i) => {
    tabela.innerHTML += `
      <tr>
        <td>${g.data}</td>
        <td>${g.tipo}</td>
        <td>R$ ${g.valor.toFixed(2)}</td>
        <td><button onclick="excluirGasto(${i})">Excluir</button></td>
      </tr>
    `;
  });
}

function excluirGasto(i) {
  gastos.splice(i, 1);
  localStorage.setItem("gastos", JSON.stringify(gastos));
  atualizarTudo();
}

// ================= HISTÓRICO =================
function atualizarHistorico() {
  const tabela = document.getElementById("historicoCustos");
  if (!tabela) return;

  tabela.innerHTML = `
    <tr>
      <th>Data</th>
      <th>Roça</th>
      <th>Outono</th>
      <th>Ação</th>
    </tr>
  `;

  historicoCustos.forEach((c, i) => {
    tabela.innerHTML += `
      <tr>
        <td>${c.data}</td>
        <td>${c.roca.toFixed(2)}</td>
        <td>${c.outono.toFixed(2)}</td>
        <td><button onclick="excluirHistorico(${i})">Excluir</button></td>
      </tr>
    `;
  });
}

function excluirHistorico(i) {
  historicoCustos.splice(i, 1);
  localStorage.setItem("historicoCustos", JSON.stringify(historicoCustos));
  atualizarTudo();
}

// ================= INIT =================
function atualizarTudo() {
  atualizarVendas();
  atualizarFaturamento();
  atualizarHistorico();
  atualizarGastos();
}