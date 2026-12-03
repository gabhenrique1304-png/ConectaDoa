const TOKEN_KEY = "conectadoa-token";
const USER_KEY = "conectadoa-usuario";

export function lerToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function lerUsuario() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); }
  catch { return null; }
}
export function sair() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
async function requisicao(metodo, rota, corpo) {
  const headers = {};
  const token = lerToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (corpo !== undefined) headers["Content-Type"] = "application/json";

  const resposta = await fetch(rota, {
    method: metodo,
    headers,
    ...(corpo !== undefined ? { body: JSON.stringify(corpo) } : {})
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    if (resposta.status === 401 && token) sair();
    throw new Error(dados.erro || "Não foi possível concluir a solicitação.");
  }
  return dados;
}

export async function entrar(email, senha) {
  const dados = await requisicao("POST", "/api/auth/login", { email, senha });
  localStorage.setItem(TOKEN_KEY, dados.token);
  localStorage.setItem(USER_KEY, JSON.stringify(dados.usuario));
  return dados.usuario;
}
export const cadastrarConta = (dados) => requisicao("POST", "/api/auth/cadastro", dados);
export const listarDoadores = () => requisicao("GET", "/api/doadores");
export const editarDoador = (id, dados) => requisicao("PUT", `/api/doadores/${id}`, dados);
export const excluirDoador = (id) => requisicao("DELETE", `/api/doadores/${id}`);
export const listarItens = () => requisicao("GET", "/api/itens");
export const listarDoacoes = () => requisicao("GET", "/api/doacoes");
export const registrarDoacao = (dados) => requisicao("POST", "/api/doacoes", dados);
