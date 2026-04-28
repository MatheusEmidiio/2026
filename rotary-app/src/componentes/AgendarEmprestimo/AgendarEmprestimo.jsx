import { useState, useEffect } from "react";
import "../shared/App.css";
import AgendamentoService from "../../services/AgendamentoService.js";
import EquipamentosService from "../../services/EquipamentosService.js";
import BeneficiariosService from "../../services/BeneficiariosService.js";
import MembrosService from "../../services/MembrosService.js";

function AgendarEmprestimo() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [membros, setMembros] = useState([]);
  const [form, setForm] = useState({ equipamento_id:"", beneficiario_cpf:"", membro_cpf:"", data_agendamento:"", data_emprestimo:"", data_prevista_devolucao:"", observacoes:"" });
  const [carregando, setCarregando] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    const [ag, eq, ben, mem] = await Promise.allSettled([
      AgendamentoService.listarTodos(), EquipamentosService.listarTodos(),
      BeneficiariosService.listarTodos(), MembrosService.listarTodos()
    ]);
    if (ag.status==="fulfilled") setAgendamentos(ag.value);
    if (eq.status==="fulfilled") setEquipamentos(eq.value);
    if (ben.status==="fulfilled") setBeneficiarios(ben.value);
    if (mem.status==="fulfilled") setMembros(mem.value);
    setCarregando(false);
  };
  useEffect(() => { carregar(); }, []);

  const set = (c, v) => setForm(p => ({...p, [c]: v}));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.equipamento_id || !form.beneficiario_cpf || !form.data_emprestimo) return alert("Preencha os campos obrigatórios.");
    setCarregando(true);
    try {
      await AgendamentoService.agendar({ ...form, equipamento_id: Number(form.equipamento_id) });
      alert("Empréstimo agendado com sucesso!");
      setForm({ equipamento_id:"", beneficiario_cpf:"", membro_cpf:"", data_agendamento:"", data_emprestimo:"", data_prevista_devolucao:"", observacoes:"" });
      carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>📅 Agendar Empréstimo</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Equipamento: *</label>
                <select className="form-control" value={form.equipamento_id} onChange={e=>set("equipamento_id",e.target.value)}>
                  <option value="">Selecione o equipamento</option>
                  {equipamentos.map(eq=><option key={eq.id} value={eq.id}>{eq.nome} — {eq.patrimonio||"sem patrimônio"} [{eq.status||"DISPONIVEL"}]</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Beneficiário: *</label>
                <select className="form-control" value={form.beneficiario_cpf} onChange={e=>set("beneficiario_cpf",e.target.value)}>
                  <option value="">Selecione o beneficiário</option>
                  {beneficiarios.map(b=><option key={b.cpf} value={b.cpf}>{b.nome} — {b.cpf}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Membro Responsável:</label>
                <select className="form-control" value={form.membro_cpf} onChange={e=>set("membro_cpf",e.target.value)}>
                  <option value="">Selecione (opcional)</option>
                  {membros.map(m=><option key={m.cpf} value={m.cpf}>{m.nome}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Data do Agendamento:</label>
                <input type="date" className="form-control" value={form.data_agendamento} onChange={e=>set("data_agendamento",e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Data Prevista do Empréstimo: *</label>
                <input type="date" className="form-control" value={form.data_emprestimo} onChange={e=>set("data_emprestimo",e.target.value)} />
              </div>
              <div className="form-group">
                <label>Data Prevista de Devolução:</label>
                <input type="date" className="form-control" value={form.data_prevista_devolucao} onChange={e=>set("data_prevista_devolucao",e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Observações:</label>
                <textarea className="form-control" rows={2} value={form.observacoes} onChange={e=>set("observacoes",e.target.value)} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={carregando}>Agendar</button>
            </div>
          </form>
        </div>
      </div>
      <br/>
      <div className="screen-frame">
        <div className="screen-header"><h3>Agendamentos</h3></div>
        <div style={{padding:"16px"}}>
          <table className="table table-striped">
            <thead><tr><th>Equipamento</th><th>Beneficiário</th><th>Data Agend.</th><th>Data Empréstimo</th><th>Status</th></tr></thead>
            <tbody>
              {agendamentos.length===0 ? <tr><td colSpan={5} style={{textAlign:"center"}}>Nenhum agendamento.</td></tr>
               : agendamentos.map(a=>(
                <tr key={a.id}><td>{a.equipamento}</td><td>{a.beneficiario}</td><td>{a.data_agendamento?.split("T")[0]||"-"}</td><td>{a.data_emprestimo?.split("T")[0]}</td><td><span className="badge bg-info">{a.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default AgendarEmprestimo;
