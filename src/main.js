import "./style.css";
import {
  lerUsuario, lerToken, entrar, sair, cadastrarConta,
  listarDoadores, editarDoador, excluirDoador,
  listarItens, listarDoacoes, registrarDoacao
} from "./api.js";

const app = document.querySelector("#app");
let pagina = "inicio";
let itensDisponiveis = [];

function escapar(valor = "") {
  return String(valor).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}
function aviso(texto, tipo = "erro") {
  const area = document.querySelector("#aviso");
  if (!area) return;
  area.textContent = texto;
  area.className = `aviso ${tipo}`;
  area.hidden = false;
}
function limparAviso() {
  const area = document.querySelector("#aviso");
  if (area) area.hidden = true;
}
function dataBR(valor) {
  return new Date(valor).toLocaleString("pt-BR");
}

function mostrarAcesso() {
  app.innerHTML = `
    <main class="acesso">
      <section class="painel-acesso">
        <div class="marca grande"><span class="marca-icone">C</span><span>ConectaDoa</span></div>
        <p class="subtitulo">Conectando pessoas e transformando vidas.</p>
        <div class="abas">
          <button class="aba ativa" data-aba="login">Entrar</button>
          <button class="aba" data-aba="cadastro">Criar conta de doador</button>
        </div>
        <div id="form-area"></div>
        <p class="rodape-acesso">Um gesto de solidariedade pode transformar uma vida.</p>
      </section>
      <aside class="lado-acesso">
        <div class="selo">SOLIDARIEDADE EM MOVIMENTO</div>
        <h1>Juntos, fazemos<br>mais diferença.</h1>
        <p>Um espaço simples para aproximar quem deseja ajudar de quem precisa de apoio.</p>
        <div class="decoracao"><span>♡</span><span>✳</span><span>＋</span></div>
      </aside>
    </main>`;
  mostrarFormularioAcesso("login");
  app.querySelectorAll("[data-aba]").forEach(b => b.addEventListener("click", () => {
    app.querySelectorAll("[data-aba]").forEach(x => x.classList.toggle("ativa", x === b));
    mostrarFormularioAcesso(b.dataset.aba);
  }));
}
function mostrarFormularioAcesso(tipo) {
  const area = document.querySelector("#form-area");
  if (tipo === "login") {
    area.innerHTML = `
      <h2>Bem-vindo de volta</h2><p class="texto-suave">Acesse sua conta para continuar.</p>
      <form id="login-form" class="formulario">
        <label>E-mail<input name="email" type="email" placeholder="seu@email.com" required autocomplete="username"></label>
        <label>Senha<input name="senha" type="password" placeholder="Digite sua senha" required autocomplete="current-password"></label>
        <button class="botao primario largo" type="submit">Entrar na plataforma</button>
        <p id="erro-login" class="mensagem" hidden></p>
      </form>`;
    document.querySelector("#login-form").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.currentTarget;
      const btn = f.querySelector("button");
      btn.disabled = true; btn.textContent = "Entrando...";
      try { await entrar(f.email.value, f.senha.value); mostrarSistema(); }
      catch (err) { const m = document.querySelector("#erro-login"); m.textContent = err.message; m.hidden = false; }
      finally { btn.disabled = false; btn.textContent = "Entrar na plataforma"; }
    });
  } else {
    area.innerHTML = `
      <h2>Crie sua conta</h2><p class="texto-suave">Cadastre-se para registrar suas doações.</p>
      <form id="cadastro-form" class="formulario">
        <label>Nome completo<input name="nome" required minlength="3" placeholder="Seu nome"></label>
        <label>E-mail<input name="email" type="email" required placeholder="seu@email.com"></label>
        <label>Telefone <span class="opcional">(opcional)</span><input name="telefone" placeholder="(00) 00000-0000"></label>
        <label>Senha<input name="senha" type="password" required minlength="8" placeholder="Mínimo de 8 caracteres"></label>
        <button class="botao primario largo" type="submit">Criar minha conta</button>
        <p id="erro-cadastro" class="mensagem" hidden></p>
      </form>`;
    document.querySelector("#cadastro-form").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.currentTarget;
      const btn = f.querySelector("button"); btn.disabled = true;
      try {
        await cadastrarConta({ nome: f.nome.value, email: f.email.value, telefone: f.telefone.value, senha: f.senha.value });
        area.querySelector("#erro-cadastro").textContent = "Conta criada! Agora entre com seu e-mail e senha.";
        area.querySelector("#erro-cadastro").className = "mensagem sucesso";
        area.querySelector("#erro-cadastro").hidden = false;
        f.reset();
      } catch (err) {
        area.querySelector("#erro-cadastro").textContent = err.message;
        area.querySelector("#erro-cadastro").hidden = false;
      } finally { btn.disabled = false; }
    });
  }
}

function mostrarSistema() {
  const usuario = lerUsuario();
  if (!usuario) return mostrarAcesso();
  app.innerHTML = `
    <div class="layout">
      <aside class="sidebar">
        <div class="marca"><span class="marca-icone">C</span><span>ConectaDoa</span></div>
        <div class="org-label">GESTÃO DE DOAÇÕES</div>
        <nav class="navegacao">
          <button data-page="inicio" class="nav-item"><span>⌂</span> Visão geral</button>
          ${usuario.perfil === "admin" ? '<button data-page="doadores" class="nav-item"><span>♧</span> Doadores</button>' : ""}
          <button data-page="doacoes" class="nav-item"><span>♡</span> ${usuario.perfil === "admin" ? "Todas as doações" : "Minhas doações"}</button>
          <button data-page="nova" class="nav-item"><span>＋</span> Registrar doação</button>
        </nav>
        <div class="sidebar-bottom"><div class="avatar">${escapar(usuario.nome.charAt(0).toUpperCase())}</div><div><strong>${escapar(usuario.nome)}</strong><small>${usuario.perfil === "admin" ? "Administrador" : "Doador"}</small></div></div>
      </aside>
      <main class="conteudo">
        <header class="topbar"><div><span class="breadcrumb">ConectaDoa</span><span class="separador">/</span><strong id="titulo-pagina">Visão geral</strong></div><button id="sair" class="botao sair">Sair ↗</button></header>
        <section class="conteudo-interno"><div id="aviso" class="aviso" hidden></div><div id="pagina"></div></section>
      </main>
    </div>`;
  app.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => abrirPagina(b.dataset.page)));
  document.querySelector("#sair").addEventListener("click", () => { sair(); mostrarAcesso(); });
  abrirPagina("inicio");
}

async function abrirPagina(nome) {
  pagina = nome;
  const usuario = lerUsuario();
  const titulos = { inicio: "Visão geral", doadores: "Doadores cadastrados", doacoes: "Doações", nova: "Registrar doação" };
  document.querySelector("#titulo-pagina").textContent = titulos[nome];
  document.querySelectorAll("[data-page]").forEach(b => b.classList.toggle("selecionado", b.dataset.page === nome));
  limparAviso();
  const area = document.querySelector("#pagina");
  area.innerHTML = '<div class="carregando">Carregando informações...</div>';
  try {
    if (nome === "inicio") {
      const doacoes = await listarDoacoes();
      let doadores = [];
      if (usuario.perfil === "admin") doadores = await listarDoadores();
      area.innerHTML = `
        <div class="boas-vindas"><div><span class="selo-claro">PAINEL DE CONTROLE</span><h1>Olá, ${escapar(usuario.nome.split(" ")[0])}!</h1><p>Acompanhe as ações e contribuições da nossa comunidade.</p></div><div class="ilustracao">♡</div></div>
        <div class="cards-resumo">
          ${usuario.perfil === "admin" ? `<article class="card-resumo"><span class="card-icone roxo">♧</span><p>Doadores cadastrados</p><strong>${doadores.length}</strong><small>Pessoas na comunidade</small></article>` : ""}
          <article class="card-resumo"><span class="card-icone verde">♡</span><p>${usuario.perfil === "admin" ? "Doações registradas" : "Minhas doações"}</p><strong>${doacoes.length}</strong><small>Registros realizados</small></article>
          <article class="card-resumo"><span class="card-icone amarelo">✳</span><p>Nosso propósito</p><strong>1</strong><small>Fazer a diferença juntos</small></article>
        </div>
        <div class="secao-cabecalho"><div><h2>Atividade recente</h2><p>Últimas doações registradas no sistema.</p></div><button class="botao contorno" data-atalho="doacoes">Ver todas</button></div>
        ${tabelaDoacoes(doacoes.slice(0, 5), usuario.perfil === "admin")}`;
      area.querySelector("[data-atalho]").addEventListener("click", () => abrirPagina("doacoes"));
    }
    if (nome === "doadores") {
      if (usuario.perfil !== "admin") throw new Error("Acesso restrito ao administrador.");
      const rows = await listarDoadores();
      area.innerHTML = `<div class="secao-cabecalho"><div><h1>Comunidade de doadores</h1><p>Gerencie as pessoas cadastradas na plataforma.</p></div><span class="contador">${rows.length} cadastrados</span></div>
        <div class="tabela-wrap"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Cadastro</th><th>Ações</th></tr></thead><tbody>
        ${rows.map(d => `<tr><td><strong>${escapar(d.nome)}</strong></td><td>${escapar(d.email)}</td><td>${escapar(d.telefone || "—")}</td><td>${dataBR(d.criado_em)}</td><td><button class="link-acao" data-editar="${d.id_doador}">Editar</button><button class="link-acao perigo" data-excluir="${d.id_doador}">Excluir</button></td></tr>`).join("") || '<tr><td colspan="5" class="vazio">Nenhum doador cadastrado.</td></tr>'}
        </tbody></table></div>`;
      area.querySelectorAll("[data-editar]").forEach(b => b.addEventListener("click", () => editarDoadorTela(rows.find(d => d.id_doador == b.dataset.editar))));
      area.querySelectorAll("[data-excluir]").forEach(b => b.addEventListener("click", async () => {
        if (!confirm("Deseja realmente excluir este doador?")) return;
        try { await excluirDoador(b.dataset.excluir); abrirPagina("doadores"); } catch (e) { aviso(e.message); }
      }));
    }
    if (nome === "doacoes") {
      const rows = await listarDoacoes();
      area.innerHTML = `<div class="secao-cabecalho"><div><h1>${usuario.perfil === "admin" ? "Todas as doações" : "Minhas doações"}</h1><p>Acompanhe os registros e os itens recebidos.</p></div><button class="botao primario" data-nova>＋ Nova doação</button></div>${tabelaDoacoes(rows, usuario.perfil === "admin")}`;
      area.querySelector("[data-nova]").addEventListener("click", () => abrirPagina("nova"));
    }
    if (nome === "nova") await telaNovaDoacao(area);
  } catch (e) { area.innerHTML = `<div class="estado-vazio"><strong>Não foi possível carregar.</strong><p>${escapar(e.message)}</p></div>`; }
}

function tabelaDoacoes(rows, mostrarDoador) {
  return `<div class="tabela-wrap"><table><thead><tr>${mostrarDoador ? "<th>Doador</th>" : ""}<th>Itens</th><th>Observação</th><th>Data</th><th>Status</th></tr></thead><tbody>
  ${rows.map(d => `<tr>${mostrarDoador ? `<td><strong>${escapar(d.doador_nome)}</strong><small class="linha-secundaria">${escapar(d.doador_email)}</small></td>` : ""}<td>${escapar(d.itens)}</td><td>${escapar(d.descricao || "—")}</td><td>${dataBR(d.data_doacao)}</td><td><span class="status">${escapar(d.status)}</span></td></tr>`).join("") || `<tr><td colspan="${mostrarDoador ? 5 : 4}" class="vazio">Ainda não há doações registradas.</td></tr>`}
  </tbody></table></div>`;
}

function editarDoadorTela(d) {
  const nome = prompt("Nome completo:", d.nome);
  if (nome === null) return;
  const email = prompt("E-mail:", d.email);
  if (email === null) return;
  const telefone = prompt("Telefone:", d.telefone || "");
  if (telefone === null) return;
  editarDoador(d.id_doador, { nome, email, telefone })
    .then(() => abrirPagina("doadores"))
    .catch(e => aviso(e.message));
}

async function telaNovaDoacao(area) {
  itensDisponiveis = await listarItens();
  const doadores = usuario.perfil === "admin" ? await listarDoadores() : [];
  area.innerHTML = `
    <div class="secao-cabecalho"><div><h1>Registrar uma doação</h1><p>Informe os itens que deseja doar.</p></div></div>
    <form id="doacao-form" class="form-card">
      ${usuario.perfil === "admin" ? `<label for="doador-responsavel">Doador responsável</label><select id="doador-responsavel" name="id_doador" required><option value="">Selecione um doador</option>${doadores.map(d => `<option value="${d.id_doador}">${escapar(d.nome)} — ${escapar(d.email)}</option>`).join("")}</select>${doadores.length ? "" : '<p class="texto-suave">Ainda não existem doadores cadastrados. Cadastre um doador antes de registrar uma doação.</p>'}` : ""}
      <label>Itens da doação</label><div id="linhas-itens"></div>
      <button type="button" class="botao contorno" id="adicionar-item">＋ Adicionar outro item</button>
      <label class="campo-observacao">Observação <span class="opcional">(opcional)</span><textarea name="descricao" rows="3" placeholder="Conte algo sobre sua doação..."></textarea></label>
      <div class="acoes-form"><button type="submit" class="botao primario">Enviar doação</button></div>
    </form>`;
  const linhas = area.querySelector("#linhas-itens");
  function adicionarLinha() {
    const linha = document.createElement("div");
    linha.className = "linha-item";
    linha.innerHTML = `<select name="id_item" required><option value="">Selecione um item</option>${itensDisponiveis.map(i => `<option value="${i.id_item}">${escapar(i.nome)} (${escapar(i.unidade)})</option>`).join("")}</select><input name="quantidade" type="number" min="0.01" step="0.01" placeholder="Quantidade" required><button type="button" class="remover" title="Remover item">×</button>`;
    linha.querySelector(".remover").addEventListener("click", () => { if (linhas.children.length > 1) linha.remove(); });
    linhas.append(linha);
  }
  adicionarLinha();
  area.querySelector("#adicionar-item").addEventListener("click", adicionarLinha);
  area.querySelector("#doacao-form").addEventListener("submit", async e => {
    e.preventDefault();
    const itens = [...linhas.querySelectorAll(".linha-item")].map(l => ({
      id_item: Number(l.querySelector('[name="id_item"]').value),
      quantidade: Number(l.querySelector('[name="quantidade"]').value)
    }));
    if (itens.some(i => !i.id_item || !i.quantidade || i.quantidade <= 0)) return aviso("Preencha todos os itens e quantidades.");
    try {
      const dadosDoacao = { itens, descricao: e.currentTarget.descricao.value };
      if (usuario.perfil === "admin") dadosDoacao.id_doador = Number(e.currentTarget.id_doador.value);
      await registrarDoacao(dadosDoacao);
      aviso("Doação registrada com sucesso!", "sucesso");
      abrirPagina("doacoes");
    } catch (err) { aviso(err.message); }
  });
}

if (lerToken() && lerUsuario()) mostrarSistema();
else mostrarAcesso();
