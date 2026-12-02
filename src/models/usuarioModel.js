const db = require('../config/database');

function buscarPorEmail(email) {
  return db
    .prepare('SELECT id, email, senha_hash AS senhaHash FROM usuarios WHERE email = ?')
    .get(email);
}

// Só existe uma administradora: se já houver uma, atualiza e-mail e senha dela
function salvarAdmin(email, senhaHash) {
  const existente = db.prepare('SELECT id FROM usuarios ORDER BY id LIMIT 1').get();

  if (existente) {
    db.prepare('UPDATE usuarios SET email = ?, senha_hash = ? WHERE id = ?').run(
      email,
      senhaHash,
      existente.id
    );
    return existente.id;
  }

  const resultado = db
    .prepare('INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)')
    .run(email, senhaHash);
  return Number(resultado.lastInsertRowid);
}

module.exports = { buscarPorEmail, salvarAdmin };