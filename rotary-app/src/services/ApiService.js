const API_URL = "http://localhost:3000/api";

class ApiService {
  static async HandleResponse(response) {
    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: "Erro ao processar resposta" }));
      // backend pode retornar { message } ou { error }
      const msg = errorData.message || errorData.error || `Erro HTTP ${response.status}`;
      const detalhe = errorData.detalhe ? `\nDetalhe: ${errorData.detalhe}` : "";
      throw new Error(msg + detalhe);
    }
    return response.json();
  }

  static async get(endpoint) {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`);
      return await this.HandleResponse(response);
    } catch (error) {
      console.error("Erro na requisição GET:", error);
      throw error;
    }
  }

  static async post(endpoint, data) {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      return await this.HandleResponse(response);
    } catch (error) {
      console.error("Erro na requisição POST:", error);
      throw error;
    }
  }

  static async patch(endpoint, data) {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return await this.HandleResponse(response);
    } catch (error) {
      console.error("Erro na requisição PATCH:", error);
      throw error;
    }
  }

  static async put(endpoint, data) {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      return await this.HandleResponse(response);
    } catch (error) {
      console.error("Erro na requisição PUT:", error);
      throw error;
    }
  }

  static async delete(endpoint) {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "DELETE",
      });
      return await this.HandleResponse(response);
    } catch (error) {
      console.error("Erro na requisição DELETE:", error);
      throw error;
    }
  }
}

export default ApiService;
