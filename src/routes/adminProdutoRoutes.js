const express = require('express');
const { exigirLogin } = require('../middlewares/auth');
const controller = require('../controllers/adminProdutoController');

const router = express.Router();

// O "porteiro" vale para TODAS as rotas abaixo
router.use(exigirLogin);

router.get('/', controller.listar);
router.post('/', controller.criar);
router.put('/:id', controller.editar);
router.patch('/:id/visibilidade', controller.alterarVisibilidade);
router.delete('/:id', controller.excluir);

module.exports = router;