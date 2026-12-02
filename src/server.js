require('dotenv').config(); // lê o .env (precisa ser a primeira linha)

const express = require('express');
const path = require('path');
const sessao = require('./config/sessao');
const { exigirLoginPagina } = require('./middlewares/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Entende pedidos em JSON (com limite de tamanho)
app.use(express.json({ limit: '10kb' }));

// Sessão de login
app.use(sessao);

// Arquivos públicos (HTML, CSS, JS, imagens)
app.use(express.static(path.join(__dirname, '..', 'public')));

// API pública (visitantes)
app.use('/api/produtos', require('./routes/produtoRoutes'));

// API de login
app.use('/api/auth', require('./routes/authRoutes'));

// API do painel (protegida por login)
app.use('/api/admin/produtos', require('./routes/adminProdutoRoutes'));

// Páginas do painel
const pastaViewsAdmin = path.join(__dirname, '..', 'views', 'admin');

app.get('/admin/login', (req, res) => {
  if (req.session.usuarioId) return res.redirect('/admin');
  return res.sendFile(path.join(pastaViewsAdmin, 'login.html'));
});

app.get('/admin', exigirLoginPagina, (req, res) => {
  res.sendFile(path.join(pastaViewsAdmin, 'painel.html'));
});

app.listen(PORT, () => {
  console.log(`Site da Sarah rodando na porta ${PORT}`);
});