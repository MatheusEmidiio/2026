import { useState, useEffect } from "react";
import "../shared/App.css";
import MotivosBaixaService from "../../services/MotivosBaixaService.js";

function MotivosBaixa() {
  const [motivos, setMotivos] = useState([]);
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(false);

  const carregar = async () => { setMotivos(await MotivosBaixaService.listarTodos()); };
  useEffect(() => { carregar(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return alert("Informe o nome do motivo.");
    setCarregando(true);
    try { await MotivosBaixaService.cadastrar({ nome }); alert("Motivo cadastrado!"); setNome(""); carregar(); }
    catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  const excluir = async (id) => {
    if (!confirm("Excluir este motivo de baixa?")) return;
    try { await MotivosBaixaService.excluir(id); carregar(); }
    catch (err) { alert(`Erro: ${err.message}`); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>🔻 Motivos de Baixa</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Nome do Motivo: *</label>
                <input className="form-control" value={nome} onChange={e=>setNome(e.target.value)} placeholder="Ex: Defeito irreparável, Perda, Doação..." />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={carregando}>Cadastrar Motivo</button>
            </div>
          </form>
        </div>
      </div>
      <br/>
      <div className="screen-frame">
        <div className="screen-header"><h3>Motivos Cadastrados</h3></div>
        <div style={{padding:"16px"}}>
          <table className="table table-striped">
            <thead><tr><th>#</th><th>Nome</th><th>Ações</th></tr></thead>
            <tbody>
              {motivos.length === 0 ? <tr><td colSpan={3} style={{textAlign:"center"}}>Nenhum motivo cadastrado.</td></tr>
               : motivos.map(m => (
                <tr key={m.id}>
                  <td>{m.id}</td><td>{m.nome}</td>
                  <td><button className="btn btn-sm btn-danger" onClick={()=>excluir(m.id)}>🗑️ Excluir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default MotivosBaixa;
