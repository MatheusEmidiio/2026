import FormButton from "../shared/formButton.jsx";

function FormRegistrarEmprestimos({
  formData, onFormChange, onSubmit, erros, onCancelar,
  equipamentos, beneficiarios, membros
}) {
  const handle = (campo, valor) => onFormChange(campo, valor);

  return (
    <form noValidate onSubmit={onSubmit}>
      <h5>Informações do Empréstimo</h5><br />

      <div className="form-row">
        {/* Equipamento */}
        <div className="form-group">
          <label>Equipamento: *</label>
          <select
            className={`form-control ${erros.equipamento_id ? "is-invalid" : ""}`}
            value={formData.equipamento_id}
            onChange={e => handle("equipamento_id", e.target.value)}
          >
            <option value="">Selecione o equipamento</option>
            {equipamentos.map(eq => (
              <option key={eq.id} value={eq.id}>
                {eq.nome} {eq.patrimonio ? `— Patrimônio: ${eq.patrimonio}` : ""}
              </option>
            ))}
          </select>
          {erros.equipamento_id && <div className="invalid-feedback">{erros.equipamento_id}</div>}
        </div>
      </div>

      <div className="form-row">
        {/* Beneficiário */}
        <div className="form-group">
          <label>Beneficiário: *</label>
          <select
            className={`form-control ${erros.beneficiario_cpf ? "is-invalid" : ""}`}
            value={formData.beneficiario_cpf}
            onChange={e => handle("beneficiario_cpf", e.target.value)}
          >
            <option value="">Selecione o beneficiário</option>
            {beneficiarios.map(b => (
              <option key={b.cpf} value={b.cpf}>
                {b.nome} — CPF: {b.cpf}
              </option>
            ))}
          </select>
          {erros.beneficiario_cpf && <div className="invalid-feedback">{erros.beneficiario_cpf}</div>}
        </div>

        {/* Membro responsável */}
        <div className="form-group">
          <label>Membro Responsável:</label>
          <select
            className="form-control"
            value={formData.membro_cpf}
            onChange={e => handle("membro_cpf", e.target.value)}
          >
            <option value="">Selecione o membro (opcional)</option>
            {membros.map(m => (
              <option key={m.cpf} value={m.cpf}>
                {m.nome} — CPF: {m.cpf}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        {/* Data empréstimo */}
        <div className="form-group">
          <label>Data do Empréstimo: *</label>
          <input
            type="date"
            className={`form-control ${erros.data_emprestimo ? "is-invalid" : ""}`}
            value={formData.data_emprestimo}
            onChange={e => handle("data_emprestimo", e.target.value)}
          />
          {erros.data_emprestimo && <div className="invalid-feedback">{erros.data_emprestimo}</div>}
        </div>

        {/* Data devolução */}
        <div className="form-group">
          <label>Data Prevista de Devolução: *</label>
          <input
            type="date"
            className={`form-control ${erros.data_prevista_devolucao ? "is-invalid" : ""}`}
            value={formData.data_prevista_devolucao}
            onChange={e => handle("data_prevista_devolucao", e.target.value)}
          />
          {erros.data_prevista_devolucao && <div className="invalid-feedback">{erros.data_prevista_devolucao}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Observações:</label>
          <textarea
            className="form-control"
            rows="3"
            value={formData.observacoes}
            onChange={e => handle("observacoes", e.target.value)}
            placeholder="Observações sobre o empréstimo"
          />
        </div>
      </div>

      <div className="form-actions">
        {onCancelar && (
          <button type="button" className="btn btn-secondary me-2" onClick={onCancelar}>
            Cancelar
          </button>
        )}
        <FormButton type="submit">Registrar Empréstimo</FormButton>
      </div>
    </form>
  );
}

export default FormRegistrarEmprestimos;
