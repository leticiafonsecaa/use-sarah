const db = require('../config/database');

// Salva um produto novo e devolve o id dele
function criar({ nome, descricao, precoCentavos, categoria, imagem, visivel }) {
  const resultado = db
    .prepare(
      `INSERT INTO produtos (nome, descricao, preco_centavos, categoria, imagem, visivel)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(nome, descricao, precoCentavos, categoria, imagem, visivel);

  return Number(resultado.lastInsertRowid);
}

// Produtos visíveis (vitrine do site), do mais novo para o mais antigo
function listarVisiveis(limite) {
  return db
    .prepare(
      `SELECT id, nome, descricao, preco_centavos AS precoCentavos, categoria, imagem
       FROM produtos
       WHERE visivel = 1
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(limite);
}

// Todos os produtos, inclusive ocultos (painel da administradora)
function listarTodos() {
  return db
    .prepare(
      `SELECT id, nome, descricao, preco_centavos AS precoCentavos, categoria, imagem, visivel
       FROM produtos
       ORDER BY id DESC`
    )
    .all();
}

// Devolve o produto se existir, ou undefined se não existir
function buscarPorId(id) {
  return db.prepare('SELECT id, imagem FROM produtos WHERE id = ?').get(id);
}

function atualizar(id, { nome, descricao, precoCentavos, categoria }) {
  db.prepare(
    `UPDATE produtos
     SET nome = ?, descricao = ?, preco_centavos = ?, categoria = ?
     WHERE id = ?`
  ).run(nome, descricao, precoCentavos, categoria, id);
}

function atualizarVisibilidade(id, visivel) {
  db.prepare('UPDATE produtos SET visivel = ? WHERE id = ?').run(visivel, id);
}

function excluir(id) {
  db.prepare('DELETE FROM produtos WHERE id = ?').run(id);
}

// Conta quantos produtos existem
function contar() {
  return db.prepare('SELECT COUNT(*) AS total FROM produtos').get().total;
}

module.exports = {
  criar,
  listarVisiveis,
  listarTodos,
  buscarPorId,
  atualizar,
  atualizarVisibilidade,
  excluir,
  contar,
};