const formulario = document.getElementById('form-produto');
const campoNome = document.getElementById('nome');
const campoCategoria = document.getElementById('categoria');
const campoPreco = document.getElementById('preco');
const campoDescricao = document.getElementById('descricao');
const tituloForm = document.getElementById('titulo-form');
const botaoSalvar = document.getElementById('botao-salvar');
const botaoCancelar = document.getElementById('botao-cancelar');
const botaoSair = document.getElementById('botao-sair');
const mensagem = document.getElementById('mensagem');
const listaProdutos = document.getElementById('lista-produtos');

const formatadorReal = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const NOMES_CATEGORIA = {
  signature: 'Signature (semijoias)',
  essence: 'Essence (bijuterias)',
};

// Id do produto que está sendo editado (null = cadastrando um novo)
let produtoEmEdicaoId = null;

// ---------- Comunicação com a API ----------

async function api(url, opcoes = {}) {
  const resposta = await fetch(url, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json' },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  });

  // Sessão expirada: volta para o login
  if (resposta.status === 401) {
    window.location.href = '/admin/login';
    throw new Error('Sessão expirada. Entre novamente.');
  }

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.erro || 'Algo deu errado.');
  }
  return dados;
}

// ---------- Mensagens e formulário ----------

function mostrarMensagem(texto, ehErro = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('admin-mensagem--erro', ehErro);
}

function limparFormulario() {
  formulario.reset();
  produtoEmEdicaoId = null;
  tituloForm.textContent = 'Novo produto';
  botaoSalvar.textContent = 'Salvar produto';
  botaoCancelar.hidden = true;
}

function prepararEdicao(produto) {
  produtoEmEdicaoId = produto.id;
  campoNome.value = produto.nome;
  campoCategoria.value = produto.categoria;
  campoPreco.value = (produto.precoCentavos / 100).toFixed(2).replace('.', ',');
  campoDescricao.value = produto.descricao;

  tituloForm.textContent = 'Editar produto';
  botaoSalvar.textContent = 'Salvar alterações';
  botaoCancelar.hidden = false;
  mostrarMensagem('');
  formulario.scrollIntoView({ behavior: 'smooth' });
}

// ---------- Lista de produtos ----------

function criarBotao(texto, classeExtra, aoClicar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = `admin-botao admin-botao--pequeno ${classeExtra}`;
  botao.textContent = texto;
  botao.addEventListener('click', aoClicar);
  return botao;
}

function criarCelula(texto) {
  const celula = document.createElement('td');
  celula.textContent = texto;
  return celula;
}

function criarLinha(produto) {
  const linha = document.createElement('tr');

  const celulaAcoes = document.createElement('td');
  const grupoAcoes = document.createElement('div');
  grupoAcoes.className = 'admin-tabela__acoes';
  grupoAcoes.append(
    criarBotao('Editar', 'admin-botao--secundario', () => prepararEdicao(produto)),
    criarBotao(
      produto.visivel ? 'Ocultar' : 'Mostrar',
      'admin-botao--secundario',
      () => alternarVisibilidade(produto)
    ),
    criarBotao('Excluir', 'admin-botao--perigo', () => excluirProduto(produto))
  );
  celulaAcoes.appendChild(grupoAcoes);

  linha.append(
    criarCelula(produto.nome),
    criarCelula(NOMES_CATEGORIA[produto.categoria] || produto.categoria),
    criarCelula(formatadorReal.format(produto.precoCentavos / 100)),
    criarCelula(produto.visivel ? 'Visível' : 'Oculto'),
    celulaAcoes
  );
  return linha;
}

function renderizarLista(produtos) {
  listaProdutos.replaceChildren();

  if (produtos.length === 0) {
    const linha = document.createElement('tr');
    const celula = criarCelula('Nenhum produto cadastrado ainda.');
    celula.colSpan = 5;
    celula.className = 'admin-tabela__vazio';
    linha.appendChild(celula);
    listaProdutos.appendChild(linha);
    return;
  }

  produtos.forEach((produto) => listaProdutos.appendChild(criarLinha(produto)));
}

async function carregarProdutos() {
  try {
    renderizarLista(await api('/api/admin/produtos'));
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// ---------- Ações ----------

async function alternarVisibilidade(produto) {
  try {
    await api(`/api/admin/produtos/${produto.id}/visibilidade`, {
      method: 'PATCH',
      body: { visivel: !produto.visivel },
    });
    await carregarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

async function excluirProduto(produto) {
  const confirmou = window.confirm(
    `Excluir "${produto.nome}" de vez? Essa ação não pode ser desfeita.`
  );
  if (!confirmou) return;

  try {
    await api(`/api/admin/produtos/${produto.id}`, { method: 'DELETE' });
    if (produtoEmEdicaoId === produto.id) limparFormulario();
    mostrarMensagem('Produto excluído.');
    await carregarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const dados = {
    nome: campoNome.value,
    categoria: campoCategoria.value,
    preco: campoPreco.value,
    descricao: campoDescricao.value,
  };

  botaoSalvar.disabled = true;
  try {
    let textoSucesso;
    if (produtoEmEdicaoId) {
      await api(`/api/admin/produtos/${produtoEmEdicaoId}`, { method: 'PUT', body: dados });
      textoSucesso = 'Produto atualizado!';
    } else {
      await api('/api/admin/produtos', { method: 'POST', body: dados });
      textoSucesso = 'Produto cadastrado!';
    }
    limparFormulario();
    mostrarMensagem(textoSucesso);
    await carregarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  } finally {
    botaoSalvar.disabled = false;
  }
});

botaoCancelar.addEventListener('click', () => {
  limparFormulario();
  mostrarMensagem('');
});

botaoSair.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/admin/login';
});

carregarProdutos();