const session = require('express-session');

if (!process.env.SESSION_SECRET) {
  throw new Error(
    'Falta o SESSION_SECRET. Crie o arquivo .env com essa variável (veja .env.example).'
  );
}

// Configuração do "crachá" de login (cookie de sessão)
module.exports = session({
  name: 'sarah.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // JavaScript da página não consegue ler o cookie
    sameSite: 'lax', // o cookie não é enviado em pedidos vindos de outros sites
    secure: process.env.NODE_ENV === 'production', // só HTTPS quando o site estiver no ar
    maxAge: 1000 * 60 * 60 * 8, // 8 horas
  },
});