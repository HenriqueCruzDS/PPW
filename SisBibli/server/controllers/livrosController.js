const { db } = require('../config/firebase');

const colecao = db.collection('livros');
const colecaoAutores = db.collection('autores');
const colecaoEmprestimos = db.collection('emprestimos');

function limpaTitulo(titulo) {
    return typeof titulo === 'string' ? titulo.trim() : null;
}

function limpaAno(valor) {
    return typeof valor === 'number' && Number.isInteger(valor) && valor > 0 ? valor : null;
}

async function autorExiste(autorId) {
    if (typeof autorId !== 'string' || !autorId) {
        return false;
    }
    const doc = await colecaoAutores.doc(autorId).get();
    return doc.exists;
}

async function criar(req, res) {
    const corpo = req.body || {};

    const titulo = limpaTitulo(corpo.titulo);
    if(!titulo){
        return res.status(400).json({ erro: 'Título do livro é obrigatório' });
    }

    const anoPublicacao = limpaAno(corpo.anoPublicacao);
    if(!anoPublicacao){
        return res.status(400).json({ erro: 'Ano de publicação deve ser um número inteiro positivo' });
    }

    if (!(await autorExiste(corpo.autorId))) {
        return res.status(400).json({ erro: 'Autor informado não existe' });
    }

    const dados = {
        titulo,
        anoPublicacao,
        autorId: corpo.autorId,
        disponivel: true,
        criadoPor: req.usuario.uid,
        criadoEm: new Date().toISOString(),
    };

    const referencia = await colecao.add(dados);
    res.status(201).json({ id: referencia.id, ...dados });
}

async function listar(req, res) {
    const snapshot = await colecao.get();
    const livros = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(livros);
}

async function buscarPorId(req, res) {
    const doc = await colecao.doc(req.params.id).get();
    if(!doc.exists){
        return res.status(404).json({ erro: 'Livro não encontrado' });
    }
    res.json({ id: doc.id, ...doc.data() });
}

async function atualizar(req, res) {
    const corpo = req.body || {};
    const referencia = colecao.doc(req.params.id);
    const doc = await referencia.get();
    if (!doc.exists) {
        return res.status(404).json({ erro: 'Livro não encontrado' });
    }

    const alteracoes = { atualizadoEm: new Date().toISOString() };

    if (corpo.titulo !== undefined) {
        const titulo = limpaTitulo(corpo.titulo);
        if (!titulo) {
            return res.status(400).json({ erro: 'Título do livro é obrigatório' });
        }
        alteracoes.titulo = titulo;
    }

    if (corpo.anoPublicacao !== undefined) {
        const anoPublicacao = limpaAno(corpo.anoPublicacao);
        if (!anoPublicacao) {
            return res.status(400).json({ erro: 'Ano de publicação deve ser um número inteiro positivo' });
        }
        alteracoes.anoPublicacao = anoPublicacao;
    }

    if (corpo.autorId !== undefined) {
        if (!(await autorExiste(corpo.autorId))) {
            return res.status(400).json({ erro: 'Autor informado não existe' });
        }
        alteracoes.autorId = corpo.autorId;
    }

    await referencia.update(alteracoes);

    const atualizado = await referencia.get();
    res.json({ id: atualizado.id, ...atualizado.data() });
}

async function excluir(req, res) {
    const referencia = colecao.doc(req.params.id);

    const resultado = await db.runTransaction(async (transacao) => {
        const doc = await transacao.get(referencia);
        if (!doc.exists) {
            return { status: 404, erro: 'Livro não encontrado' };
        }
        if (!doc.data().disponivel) {
            return { status: 409, erro: 'Livro emprestado e portanto não disponível para exclusão' };
        }

        const emprestimos = await transacao.get(
            colecaoEmprestimos.where('livroId', '==', req.params.id).limit(1)
        );
        if (!emprestimos.empty) {
            return { status: 409, erro: 'Livro possui empréstimos registrados e não pode ser excluído' };
        }

        transacao.delete(referencia);
        return null;
    });

    if (resultado) {
        return res.status(resultado.status).json({ erro: resultado.erro });
    }
    res.status(204).send();
}

module.exports = { criar, listar, buscarPorId, atualizar, excluir, autorExiste };