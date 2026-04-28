import { useState } from "react";
import "./Header.css";

function Header({ activeTab, onChangeTab, usuario, onLogout }) {
  const [operacoesAberto, setOperacoesAberto] = useState(false);

  const cadastros = [
    { id: "Dashboard",        label: "Dashboard",       icone: "⊞" },
    { id: "Equipamentos",     label: "Equipamentos",    icone: "♿" },
    { id: "Categorias",       label: "Categorias",      icone: "◈" },
    { id: "Fornecedores",     label: "Fornecedores",    icone: "◉" },
    { id: "Beneficiários",    label: "Beneficiários",   icone: "◎" },
    { id: "Membros",          label: "Membros",         icone: "◑" },
    { id: "Doadores",         label: "Doadores",        icone: "◇" },
    { id: "Motivos de Baixa", label: "Motivos de Baixa",icone: "▽" },
  ];

  const operacoes = [
    { id: "Agendamento",      label: "Agendamento",      icone: "▷" },
    { id: "Empréstimos",      label: "Empréstimos",      icone: "↗" },
    { id: "Devolução",        label: "Devolução",        icone: "↩" },
    { id: "Renovação",        label: "Renovação",        icone: "↺" },
    { id: "Manutenção",       label: "Manutenção",       icone: "⚙" },
    { id: "Baixa Patrimônio", label: "Baixa Patrimônio", icone: "↓" },
  ];

  const isOperacao = operacoes.some(o => o.id === activeTab);

  return (
    <div className="sidebar">
      {/* ── Logo ── */}
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon">🎡</span>
        <div>
          <div className="sidebar-brand-nome">RotaryAssist</div>
          <div className="sidebar-brand-sub">Gerenciamento de Mobilidade</div>
        </div>
      </div>

      {/* ── Cadastros ── */}
      <div className="sidebar-secao-label">Cadastros</div>
      {cadastros.map(({ id, label, icone }) => (
        <button
          key={id}
          className={`sidebar-item ${activeTab === id ? "active" : ""}`}
          onClick={() => onChangeTab(id)}
        >
          <span className="sidebar-item-icone">{icone}</span>
          <span className="sidebar-item-label">{label}</span>
        </button>
      ))}

      {/* ── Operações (accordion) ── */}
      <div className="sidebar-secao-label" style={{ marginTop: "8px" }}>Operações</div>
      <button
        className={`sidebar-item sidebar-ops-toggle ${isOperacao ? "active" : ""} ${operacoesAberto ? "aberto" : ""}`}
        onClick={() => setOperacoesAberto(!operacoesAberto)}
      >
        <span className="sidebar-item-icone">☰</span>
        <span className="sidebar-item-label">
          {isOperacao ? operacoes.find(o => o.id === activeTab)?.label : "Operações"}
        </span>
        <span className="ops-arrow">{operacoesAberto ? "▴" : "▾"}</span>
      </button>

      {operacoesAberto && (
        <div className="sidebar-ops-menu">
          {operacoes.map(({ id, label, icone }) => (
            <button
              key={id}
              className={`sidebar-item sidebar-item-sub ${activeTab === id ? "active" : ""}`}
              onClick={() => { onChangeTab(id); setOperacoesAberto(false); }}
            >
              <span className="sidebar-item-icone">{icone}</span>
              <span className="sidebar-item-label">{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Espaço empurra usuário para baixo ── */}
      <div style={{ flex: 1 }} />

      {/* ── Usuário ── */}
      {usuario && (
        <div className="sidebar-usuario">
          <div className="sidebar-avatar">{usuario.nome?.charAt(0).toUpperCase()}</div>
          <div className="sidebar-usuario-info">
            <span className="sidebar-usuario-nome">{usuario.nome}</span>
            <span className="sidebar-usuario-cargo">{usuario.cargo}</span>
          </div>
          <button className="sidebar-sair" onClick={onLogout} title="Sair">⏻</button>
        </div>
      )}
    </div>
  );
}

export default Header;
