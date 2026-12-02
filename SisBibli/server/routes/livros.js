const express = require('express');
const autenticar = require('../auth/autenticar');
const livrosController = require('../controllers/livrosController');

const router = express.Router();

router.use(autenticar);

router.post('/', livrosController.criar);
router.get('/', livrosController.listar);
router.get('/:id', livrosController.buscarPorId);
router.put('/:id', livrosController.atualizar);
router.delete('/:id', livrosController.excluir);

module.exports = router;