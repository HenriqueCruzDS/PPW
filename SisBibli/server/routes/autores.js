const express = require('express');
const autenticar = require('../auth/autenticar');
const autoresController = require('../controllers/autoresController');

const router = express.Router();

router.use(autenticar);

router.post('/', autoresController.criar);
router.get('/', autoresController.listar);
router.get('/:id', autoresController.buscarPorId);
router.put('/:id', autoresController.atualizar);
router.delete('/:id', autoresController.excluir);

module.exports = router;