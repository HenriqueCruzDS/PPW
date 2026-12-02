const express = require('express');
const autenticar = require('../auth/autenticar');
const emprestimosController = require('../controllers/emprestimosController');

const router = express.Router();

router.use(autenticar);

router.post('/', emprestimosController.criar);
router.get('/', emprestimosController.listar);
router.get('/:id', emprestimosController.buscarPorId);
router.put('/:id', emprestimosController.atualizar);
router.post('/:id/devolucao', emprestimosController.devolver);
router.delete('/:id', emprestimosController.excluir);

module.exports = router;