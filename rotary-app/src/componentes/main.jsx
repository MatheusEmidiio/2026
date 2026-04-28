import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import Login from './Login/Login.jsx'
import Dashboard from './Dashboard/Dashboard.jsx'
import Header from './shared/Header.jsx'

import CadastrarEquipamentos    from './GerenciarEquipamentos/CadastrarEquipamentos.jsx'
import CadastrarCategorias      from './GerenciarCategorias/CadastrarCategorias.jsx'
import GerenciarFornecedores    from './GerenciarFornecedores/GerenciarFornecedores.jsx'
import CadastrarBeneficiarios   from './GerenciarBeneficiarios/CadastrarBeneficiarios.jsx'
import CadastrarMembros         from './GerenciarMembros/CadastrarMembros.jsx'
import GerenciarDoadores        from './GerenciarDoadores/GerenciarDoadores.jsx'
import MotivosBaixa             from './MotivosBaixa/MotivosBaixa.jsx'
import RegistrarEmprestimos     from './RegistrarEmprestimos/RegistrarEmprestimos.jsx'
import AgendarEmprestimo        from './AgendarEmprestimo/AgendarEmprestimo.jsx'
import RegistrarDevolucao       from './RegistrarDevolucao/RegistrarDevolucao.jsx'
import RegistrarManutencao      from './RegistrarManutencao/RegistrarManutencao.jsx'
import BaixaPatrimonio          from './BaixaPatrimonio/BaixaPatrimonio.jsx'
import RegistrarRenovacao       from './RegistrarRenovacao/RegistrarRenovacao.jsx'

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [usuarioLogado, setUsuarioLogado] = useState(() => {
    const token   = localStorage.getItem('rotary_token')
    const usuario = localStorage.getItem('rotary_usuario')
    return token && usuario ? JSON.parse(usuario) : null
  })

  const handleLoginSuccess = (usuario) => { setUsuarioLogado(usuario); setActiveTab('Dashboard') }
  const handleLogout = () => {
    localStorage.removeItem('rotary_token')
    localStorage.removeItem('rotary_usuario')
    setUsuarioLogado(null)
  }

  if (!usuarioLogado) {
    return (
      <div style={{ display:'flex', minHeight:'100vh', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#1a3560,#24478f)' }}>
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    )
  }

  const renderTela = () => {
    switch (activeTab) {
      case 'Dashboard':          return <Dashboard usuario={usuarioLogado} onChangeTab={setActiveTab} />
      case 'Equipamentos':       return <CadastrarEquipamentos />
      case 'Categorias':         return <CadastrarCategorias />
      case 'Fornecedores':       return <GerenciarFornecedores />
      case 'Beneficiários':      return <CadastrarBeneficiarios />
      case 'Membros':            return <CadastrarMembros />
      case 'Doadores':           return <GerenciarDoadores />
      case 'Motivos de Baixa':   return <MotivosBaixa />
      case 'Empréstimos':        return <RegistrarEmprestimos />
      case 'Agendamento':        return <AgendarEmprestimo />
      case 'Devolução':          return <RegistrarDevolucao />
      case 'Manutenção':         return <RegistrarManutencao />
      case 'Baixa Patrimônio':   return <BaixaPatrimonio />
      case 'Renovação':          return <RegistrarRenovacao />
      default:                   return <Dashboard usuario={usuarioLogado} onChangeTab={setActiveTab} />
    }
  }

  return (
    <>
      <Header activeTab={activeTab} onChangeTab={setActiveTab} usuario={usuarioLogado} onLogout={handleLogout} />
      <div className="app-content">
        {renderTela()}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
