const { db } = require('../config/firebase');

const colecao = db.collection('autores');
const colecaoLivros = db.collection('livros');

function limpaTexto(texto) {
    return typeof texto === 'string' ? texto.trim() : null;
}

async function criar(req, res) {
    const corpo = req.body || {};
    const nome = limpaTexto(corpo.nome);
    if(!nome){
        return res.status(400).json({ erro: 'Nome do autor é obrigatório' });
    }

    const dados = {
        nome,
        nacionalidade: limpaTexto(corpo.nacionalidade),
        criadoPor: req.usuario.uid,
        criadoEm: new Date().toISOString(),
    };

    const referencia = await colecao.add(dados);
    res.status(201).json({ id: referencia.id });
}

async function listar(req, res) {
    const snapshot = await colecao.get();
    const autores = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data()}));
    res.json(autores);
}

async function buscarPorId(req, res) {
    const doc = await colecao.doc(req.params.id).get();
    if(!doc.exists){
        return res.status(404).json({ erro: 'Autor não encontrado' });
    }
    res.json({ id: doc.id, ...doc.data() });
}

async function atualizar(req, res) {
    const corpo = req.body || {};
    const referencia = colecao.doc(req.params.id);
    const doc = await referencia.get();
    if(!doc.exists){
        return res.status(404).json({ erro: 'Autor não encontrado' });
    }

    const alteracoes = { atualizadoEm: new Date().toISOString() };

    if (corpo.nome !== undefined) {
        const nome = limpaTexto(corpo.nome);
        if(!nome){
            return res.status(400).json({ erro: 'Nome do autor é obrigatório' });
        }
        alteracoes.nome = nome;
    }

    if (corpo.nacionalidade !== undefined) {
        alteracoes.nacionalidade = limpaTexto(corpo.nacionalidade);
    }

    await referencia.update(alteracoes);

    const docAtualizado = await referencia.get();
    res.json({ id: docAtualizado.id, ...docAtualizado.data() });
}

async function excluir(req, res) {
    const referencia = colecao.doc(req.params.id);

    const resultado = await db.runTransaction(async (transacao) => {
        const doc = await transacao.get(referencia);
        if (!doc.exists) {
            return { status: 404, erro: 'Autor não encontrado' };
        }

        const livrosDoAutor = await transacao.get(
            colecaoLivros.where('autorId', '==', req.params.id).limit(1)
        );
        if (!livrosDoAutor.empty) {
            return { status: 409, erro: 'Autor possui livros cadastrados e não pode ser excluído' };
        }

        transacao.delete(referencia);
        return null;
    });

    if (resultado) {
        return res.status(resultado.status).json({ erro: resultado.erro });
    }
    res.status(204).send();
}

module.exports = { criar, listar, buscarPorId, atualizar, excluir };