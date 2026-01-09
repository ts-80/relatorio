console.log("script carregado");

let dados = [];
let graficoPizza = null;

const tiposConclusao = [
  {
    tipo: "ENTREGA",
    palavras: ["ENTREGA", "DELIVY", "IFOOD", "CORREIOS", "ALMOÇO", "MARMITA", "VAI DESCER", "COMPRA"]
  },
  {
    tipo: "PRESTADOR",
    palavras: ["PRESTADOR", "TECNICO DA CLARO", "TECNICO"]
  },
   {tipo: "CHAMADA_FALSA",
  palavras: [ "CHAMADA FALSA", "SEGUNDO ATENDIMENTO", "RETORNO DE CHAMADA", "RETORNO "]},
  {
    tipo: "VISITA",
    palavras: ["VISITA", "VISITANTE","ENTRANDO COM MORADOR", "LIBERADO", "LIBERADA", "LIB", "ENTRANDO COM O MORADOR"]
  },
  {tipo: "ADM",
  palavras: ["ADMINISTRAÇÃO", "ADMINISTRACAO"]
},
  {tipo: "LIBERADO",
  palavras: [ ]
},
  {tipo: "OPERACIONAL_CONDOMINIO",
  palavras: [ "ATEDNIEMNTO AO SUPERVISOR", "SUPERVISOR", "SUPERVISAO", "DAIANE", "LILIANE", "ATENDIMENTO AO PATRULHEIRO", "TESTE"]},
 
];

function classificarConclusao(texto) {
  for (const grupo of tiposConclusao) {
    for (const palavra of grupo.palavras) {
      if (texto.includes(palavra)) {
        return grupo.tipo;
      }
    }
  }
  return "OUTROS";
}

document.getElementById("csvFile")
  .addEventListener("change", carregarCSV);

document.getElementById("filtroTipo")
  .addEventListener("change", aplicarFiltros);

document.getElementById("filtroPlantonista")
  .addEventListener("change", aplicarFiltros);

function carregarCSV(event) {
  const file = event.target.files[0];
  if (!file) return;

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    encoding: "ISO-8859-1",

    complete: function (results) {
      dados = [];

      results.data.forEach(row => {

        const conclusaoOriginal = row["Conclusão do Evento"] || "";

        const conclusaoNormalizada = conclusaoOriginal
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toUpperCase();

        const tipo = classificarConclusao(conclusaoNormalizada);

        dados.push({
          dataHora: row["Data Hora"] || "",
          plantonista: row["Plantonista"] || "NÃO INFORMADO",
          tipo,
          conclusao: conclusaoOriginal
        });
      });

      popularFiltros();
      aplicarFiltros();
    }
  });
}

function popularFiltros() {
  const filtroTipo = document.getElementById("filtroTipo");
  const filtroPlantonista = document.getElementById("filtroPlantonista");

  filtroTipo.innerHTML = `<option value="">Todos os Tipos</option>`;
  filtroPlantonista.innerHTML = `<option value="">Todos os Plantonistas</option>`;

  [...new Set(dados.map(d => d.tipo))]
    .forEach(tipo => {
      filtroTipo.innerHTML += `<option>${tipo}</option>`;
    });

  [...new Set(dados.map(d => d.plantonista))]
    .forEach(p => {
      filtroPlantonista.innerHTML += `<option>${p}</option>`;
    });
}

function aplicarFiltros() {
  const tipo = document.getElementById("filtroTipo").value;
  const plantonista = document.getElementById("filtroPlantonista").value;

  const filtrado = dados.filter(d =>
    (!tipo || d.tipo === tipo) &&
    (!plantonista || d.plantonista === plantonista)
  );

  renderTabela(filtrado);
  renderContadores(filtrado);
}

function renderTabela(lista) {
  const tbody = document.getElementById("tabela");
  tbody.innerHTML = "";

  lista.forEach(d => {
    tbody.innerHTML += `
      <tr>
        <td>${d.dataHora}</td>
        <td>${d.plantonista}</td>
        <td>${d.tipo}</td>
        <td>${d.conclusao}</td>
      </tr>
    `;
  });
}

function renderContadores(lista) {
  const div = document.getElementById("contadores");

  const ordemTipos = [
    "ENTREGA",
    "PRESTADOR",
    "CHAMADA_FALSA",
    "VISITA",
    "LIBERADO",
    "OPERACIONAL_CONDOMINIO",
    "ADM",
    "OUTROS"
  ];

  const contagem = {};

  lista.forEach(d => {
    contagem[d.tipo] = (contagem[d.tipo] || 0) + 1;
  });

  div.innerHTML = "";

  ordemTipos.forEach(tipo => {
    const qtd = contagem[tipo] || 0;
    div.innerHTML += `<span>${tipo}: ${qtd}</span>`;
  });

  // ✅ TOTAL REAL (NUNCA some manualmente)
  div.innerHTML += `
    <span class="text-primary fw-bold">
      TOTAL: ${lista.length}
    </span>
  `;

  renderGraficoPizza(ordemTipos, contagem);
}


function renderGraficoPizza(ordemTipos, contagem) {
  const ctx = document.getElementById("graficoPizza");

  const dadosGrafico = ordemTipos.map(t => contagem[t] || 0);

  if (graficoPizza) graficoPizza.destroy();

  graficoPizza = new Chart(ctx, {
  type: "pie",
  data: {
    labels: ordemTipos,
    datasets: [{
      data: dadosGrafico,
      backgroundColor: [
        "#0d6efd", // ENTREGA
        "#198754", // PRESTADOR
        "#dc3545", // CHAMADA_FALSA
        "#ffc107", // VISITA
        "#0dcaf0", // LIBERADO
        "#6610f2", // OPERACIONAL
        "#6c757d", // ADM
        "#adb5bd"  // OUTROS
      ]
    }]
  },
  options: {
    plugins: {
      legend: {
        position: "left",
        labels: {
          generateLabels(chart) {
            const data = chart.data;
            return data.labels.map((label, i) => {
              const value = data.datasets[0].data[i];
              const backgroundColor =
                data.datasets[0].backgroundColor[i];

              return {
                text: `${label} – ${value}`,
                fillStyle: backgroundColor,
                strokeStyle: backgroundColor,
                lineWidth: 1,
                hidden: value === 0, // esconde categorias zeradas
                index: i
              };
            });
          }
        }
      }
    }
  }
});

}


