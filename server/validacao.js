export function validarLogin(dados = {}) {
  if (!dados.email || !dados.senha) return "Informe e-mail e senha.";
  return null;
}

export function validarCadastro(dados = {}) {
  const nome = String(dados.nome || "").trim();
  const email = String(dados.email || "").trim().toLowerCase();
  const senha = String(dados.senha || "");
  if (nome.length < 3) return "Informe seu nome completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Informe um e-mail válido.";
  if (senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
  return null;
}
