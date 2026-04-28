import { useState, useEffect } from "react";
import "../shared/App.css";
import AgendamentoService from "../../services/AgendamentoService.js";
import EmprestimosService from "../../services/EmprestimosService.js";

function RegistrarDevolucao() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [selecionado, setSelecionado] = useState(null);
  const [form, setForm] = useState({ data_devolucao:"", observacoes:"" });
  const [carregando, setCarregando] = useState(false);
  const [filtro, setFiltro] = useState("");

  const carregar = async () => { setCarregando(true); setEmprestimos(await EmprestimosService.listarTodos()); setCarregando(false); };
  useEffect(() => { carregar(); }, []);

  const ativos = emprestimos.filter(e => e.status === "ATIVO" && (e.equipamento?.toLowerCase().includes(filtro.toLowerCase()) || e.beneficiario?.toLowerCase().includes(filtro.toLowerCase())));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selecionado) return alert("Selecione um empréstimo.");
    if (!form.data_devolucao) return alert("Informe a data de devolução.");
    setCarregando(true);
    try {
      await AgendamentoService.registrarDevolucao(selecionado.id, form);
      alert("Devolução registrada com sucesso!");
      setSelecionado(null); setForm({ data_devolucao:"", observacoes:"" }); carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>↩️ Registrar Devolução</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <input className="form-control mb-3" placeholder="Buscar por equipamento ou beneficiário..." value={filtro} onChange={e=>setFiltro(e.target.value)} />
          <p style={{color:"#6c757d",fontSize:"0.9rem"}}>Clique em um empréstimo ativo para registrar a devolução:</p>
          <table className="table table-hover" style={{cursor:"pointer"}}>
            <thead><tr><th>Equipamento</th><th>Beneficiário</th><th>Data Empréstimo</th><th>Prev. Devolução</th></tr></thead>
            <tbody>
              {ativos.length===0 ? <tr><td colSpan={4} style={{textAlign:"center"}}>Nenhum empréstimo ativo.</td></tr>
               : ativos.map(e=>(
                <tr key={e.id} onClick={()=>setSelecionado(e)} style={{background: selecionado?.id===e.id ? "#e3f2fd":""}}>
                  <td>{e.equipamento}</td><td>{e.beneficiario}</td>
                  <td>{e.data_emprestimo?.split("T")[0]}</td><td>{e.data_prevista_devolucao?.split("T")[0]||"-"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {selecionado && (
            <form onSubmit={handleSubmit} style={{marginTop:"20px", background:"#f8f9fa", padding:"16px", borderRadius:"8px"}}>
              <h6>Registrando devolução de: <strong>{selecionado.equipamento}</strong> — {selecionado.beneficiario}</h6>
              <div className="form-row" style={{marginTop:"12px"}}>
                <div className="form-group">
                  <label>Data de Devolução: *</label>
                  <input type="date" className="form-control" value={form.data_devolucao} onChange={e=>setForm(p=>({...p,data_devolucao:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Observações:</label>
                  <input type="text" className="form-control" value={form.observacoes} onChange={e=>setForm(p=>({...p,observacoes:e.target.value}))} placeholder="Estado do equipamento, etc." />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary me-2" onClick={()=>setSelecionado(null)}>Cancelar</button>
                <button type="submit" className="btn btn-success" disabled={carregando}>Confirmar Devolução</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
export default RegistrarDevolucao;
