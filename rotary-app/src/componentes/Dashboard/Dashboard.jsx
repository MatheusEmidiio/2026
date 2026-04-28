import { useState, useEffect } from "react";
import "./Dashboard.css";

function Dashboard({ usuario, onChangeTab }) {
  const [stats, setStats] = useState({
    membros: null,
    beneficiarios: null,
    equipamentos: null,
    emprestimos: null,
  });

  useEffect(() => {
    // Busca contagens de cada entidade
    const fetchStats = async () => {
      try {
        const [membros, beneficiarios, equipamentos] = await Promise.allSettled([
          fetch("http://localhost:3000/api/membros").then(r => r.json()),
          fetch("http://localhost:3000/api/beneficiarios").then(r => r.json()),
          fetch("http://localhost:3000/api/equipamentos").then(r => r.json()),
        ]);

        setStats({
          membros:      membros.status      === "fulfilled" ? (Array.isArray(membros.value)      ? membros.value.length      : "—") : "—",
          beneficiarios:beneficiarios.status=== "fulfilled" ? (Array.isArray(beneficiarios.value)? beneficiarios.value.length : "—") : "—",
          equipamentos: equipamentos.status === "fulfilled" ? (Array.isArray(equipamentos.value) ? equipamentos.value.length : "—") : "—",
          emprestimos:  "—",
        });
      } catch {
        // silencia erro — exibe "—"
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      titulo: "Equipamentos",
      valor: stats.equipamentos,
      icone: "🦽",
      cor: "#1e3c72",
      aba: "Equipamentos",
      descricao: "Cadeiras, muletas e mais",
    },
    {
      titulo: "Membros",
      valor: stats.membros,
      icone: "👤",
      cor: "#2a5298",
      aba: "Membros",
      descricao: "Voluntários cadastrados",
    },
    {
      titulo: "Beneficiários",
      valor: stats.beneficiarios,
      icone: "👥",
      cor: "#17a2b8",
      aba: "Beneficiários",
      descricao: "Pessoas atendidas",
    },
    {
      titulo: "Empréstimos",
      valor: stats.emprestimos,
      icone: "📋",
      cor: "#28a745",
      aba: "Empréstimos",
      descricao: "Registros ativos",
    },
  ];

  const acoesRapidas = [
    { label: "Cadastrar Equipamento", icone: "➕🦽", aba: "Equipamentos" },
    { label: "Novo Beneficiário",     icone: "➕👥", aba: "Beneficiários" },
    { label: "Registrar Empréstimo",  icone: "➕📋", aba: "Empréstimos"  },
    { label: "Cadastrar Membro",      icone: "➕👤", aba: "Membros"       },
    { label: "Gerenciar Categorias",  icone: "🏷️",  aba: "Categorias"   },
    { label: "Gerenciar Fornecedores",icone: "🏭",  aba: "Fornecedores" },
  ];

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="dashboard">
      {/* Saudação */}
      <div className="dashboard-boas-vindas">
        <h2>
          {saudacao}, {usuario?.nome?.split(" ")[0] || "usuário"}! 👋
        </h2>
        <p>Bem-vindo ao painel de controle do RotaryAssist.</p>
      </div>

      {/* Cards de estatísticas */}
      <div className="dashboard-stats">
        {cards.map((card) => (
          <button
            key={card.titulo}
            className="stat-card"
            style={{ "--card-cor": card.cor }}
            onClick={() => onChangeTab(card.aba)}
            title={`Ir para ${card.aba}`}
          >
            <div className="stat-icone">{card.icone}</div>
            <div className="stat-info">
              <span className="stat-valor">
                {card.valor === null ? "..." : card.valor}
              </span>
              <span className="stat-titulo">{card.titulo}</span>
              <span className="stat-descricao">{card.descricao}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Ações rápidas */}
      <div className="dashboard-secao">
        <h3 className="section-title">⚡ Ações Rápidas</h3>
        <div className="acoes-rapidas">
          {acoesRapidas.map((acao) => (
            <button
              key={acao.label}
              className="acao-btn"
              onClick={() => onChangeTab(acao.aba)}
            >
              <span className="acao-icone">{acao.icone}</span>
              <span className="acao-label">{acao.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sobre o sistema */}
      <div className="dashboard-secao dashboard-sobre">
        <h3 className="section-title">ℹ️ Sobre o Sistema</h3>
        <p>
          O <strong>RotaryAssist</strong> é um sistema de gerenciamento de equipamentos de mobilidade
          desenvolvido para o Rotary Club. Use o menu acima ou as ações rápidas para navegar entre
          os módulos de equipamentos, membros, beneficiários e empréstimos.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
