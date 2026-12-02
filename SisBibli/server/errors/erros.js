function naoEncontrado(req, res) {
    res.status(404).json({ erro: 'Recurso não encontrado' });
}

function tratarErros(erro, req, res, next){
    if (res.headersSent) {
        return next(erro);
    }
    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({ erro: 'Requisição inválida' });
    }

    console.error(erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
}

module.exports = { naoEncontrado, tratarErros };