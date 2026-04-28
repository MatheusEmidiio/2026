import { useState, useEffect } from "react";
import "../shared/App.css";
import AgendamentoService from "../../services/AgendamentoService.js";
import EmprestimosService from "../../services/EmprestimosService.js";

function RegistrarRenovacao() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [selecionado, setSelecionado] = useState(null);
  const [form, setForm] = useState({ nova_data_prevista_devolucao:"", observacoes:"" });
  const [carregando, setCarregando] = useState(false);

  const carregar = async () => { setCarregando(true); setEmprestimos(await EmprestimosService.listarTodos()); setCarregando(false); };
  useEffect(() => { carregar(); }, []);

  const ativos = emprestimos.filter(e => e.status === "ATIVO");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selecionado) return alert("Selecione um empréstimo.");
    if (!form.nova_data_prevista_devolucao) return alert("Informe a nova data de devolução.");
    setCarregando(true);
    try {
      await AgendamentoService.registrarRenovacao(selecionado.id, form);
      alert("Renovação registrada com sucesso!");
      setSelecionado(null); setForm({ nova_data_prevista_devolucao:"", observacoes:"" }); carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>🔄 Registrar Renovação</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <p style={{color:"#6c757d",fontSize:"0.9rem"}}>Selecione um empréstimo ativo para renovar:</p>
          <table className="table table-hover" style={{cursor:"pointer"}}>
            <thead><tr><th>Equipamento</th><th>Beneficiário</th><th>Data Empréstimo</th><th>Prev. Devolução Atual</th></tr></thead>
            <tbody>
              {ativos.length===0 ? <tr><td colSpan={4} style={{textAlign:"center"}}>Nenhum empréstimo ativo.</td></tr>
               : ativos.map(e=>(
                <tr key={e.id} onClick={()=>setSelecionado(e)} style={{background:selecionado?.id===e.id?"#e3f2fd":""}}>
                  <td>{e.equipamento}</td><td>{e.beneficiario}</td>
                  <td>{e.data_emprestimo?.split("T")[0]}</td><td>{e.data_prevista_devolucao?.split("T")[0]||"-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {selecionado && (
            <form onSubmit={handleSubmit} style={{marginTop:"20px",background:"#f8f9fa",padding:"16px",borderRadius:"8px"}}>
              <h6>Renovando: <strong>{selecionado.equipamento}</strong> — {selecionado.beneficiario}</h6>
              <div className="form-row" style={{marginTop:"12px"}}>
                <div className="form-group">
                  <label>Nova Data de Devolução: *</label>
                  <input type="date" className="form-control" value={form.nova_data_prevista_devolucao} onChange={e=>setForm(p=>({...p,nova_data_prevista_devolucao:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Motivo da Renovação:</label>
                  <input type="text" className="form-control" value={form.observacoes} onChange={e=>setForm(p=>({...p,observacoes:e.target.value}))} placeholder="Motivo da renovação..." />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary me-2" onClick={()=>setSelecionado(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={carregando}>Confirmar Renovação</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
export default RegistrarRenovacao;
