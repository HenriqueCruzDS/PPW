const { db } = require('../config/firebase');

const colecao = db.collection('emprestimos');
const colecaoLivros = db.collection('livros');
const colecaoAutores = db.collection('autores');

function limpaTexto(texto){
    return typeof texto === 'string' ? texto.trim() : '';
}

async function fazerEmprestimo(doc) {
    const dados = doc.data();

    const livroEmp = await colecaoLivros.doc(dados.livroId).get();
    const livro = (livroEmp.exists ? livroEmp.data() : null);

    let autor = null;

    if (livro && livro.autorId) {
        const autorEmp = await colecaoAutores.doc(livro.autorId).get();
        if (autorEmp.exists) autor = { id: autorEmp.id, nome: autorEmp.data().nome };
    }

    return {
        id: doc.id,
        nomeLeitor: dados.nomeLeitor,
        dataEmprestimo: dados.dataEmprestimo,
        dataDevolucao: dados.dataDevolucao,
        livro: livro ? { id: livroEmp.id, titulo: livro.titulo } : null,
        autor,
    };
}

async function criar(req, res) {
    const corpo = req.body || {};
    const nomeLeitor = limpaTexto(corpo.nomeLeitor);

    if (!nomeLeitor) {
        return res.status(400).json({ erro: 'Nome do leitor é obrigatório' });
    }

    if (typeof corpo.livroId !== 'string' || !corpo.livroId) {
        return res.status(400).json({ erro: 'Livro é obrigatório' });
    }

    const livroEmp = colecaoLivros.doc(corpo.livroId);
    const emprestimoEmp = colecao.doc();
    const dados = {
        livroId: corpo.livroId,
        nomeLeitor,
        dataEmprestimo: new Date().toISOString(),
        dataDevolucao: null,
        criadoPor: req.usuario.uid,
        criadoEm: new Date().toISOString(),
    };

    const resultado = await db.runTransaction(async (transacao) => {
        const livroDoc = await transacao.get(livroEmp);
        if (!livroDoc.exists) {
            return { status: 400, erro: 'Livro informado não existe' };
        }
        if (!livroDoc.data().disponivel) {
            return { status: 409, erro: 'Livro indisponível para empréstimo' };
        }
        transacao.set(emprestimoEmp, dados);
        transacao.update(livroEmp, { disponivel: false });
        return null;
    });

    if (resultado) {
        return res.status(resultado.status).json({ erro: resultado.erro });
    }

    res.status(201).json({ id: emprestimoEmp.id, ...dados });
}

async function listar(req, res) {
    const snapshot = await colecao.get();
    const emprestimos = await Promise.all(snapshot.docs.map(fazerEmprestimo));
    res.json(emprestimos);
}

async function buscarPorId(req, res) {
    const doc = await colecao.doc(req.params.id).get();
    if (!doc.exists) {
        return res.status(404).json({ erro: 'Empréstimo não encontrado' });
    }
    res.json(await fazerEmprestimo(doc));
}

async function atualizar(req, res) {
    const corpo = req.body || {};
    const referencia = colecao.doc(req.params.id);
    const doc = await referencia.get();
    if (!doc.exists){
        return res.status(404).json({ erro: 'Empréstimo não encontrado' });
    }

    const alteracoes = { atualizadoEm: new Date().toISOString() };

    if (corpo.nomeLeitor !== undefined){
        const nomeLeitor = limpaTexto(corpo.nomeLeitor);
        if (!nomeLeitor) {
            return res.status(400).json({ erro: 'Nome do leitor é obrigatório' });
        }
        alteracoes.nomeLeitor = nomeLeitor;
    }

    await referencia.update(alteracoes);
    res.json(await fazerEmprestimo(await referencia.get()));
}

async function devolver(req, res) {
    const emprestimoRef = colecao.doc(req.params.id);

    const resultado = await db.runTransaction(async (transacao) => {
        const emprestimoDoc = await transacao.get(emprestimoRef);
        if (!emprestimoDoc.exists) {
            return { status: 404, erro: 'Empréstimo não encontrado' };
        }

        const emprestimo = emprestimoDoc.data();
        if (emprestimo.dataDevolucao) {
            return { status: 400, erro: 'Empréstimo já foi devolvido' };
        }

        transacao.update(emprestimoRef, { dataDevolucao: new Date().toISOString() });
        transacao.update(colecaoLivros.doc(emprestimo.livroId), { disponivel: true });
        return null;
    });

    if (resultado) {
        return res.status(resultado.status).json({ erro: resultado.erro });
    }

    res.json({ mensagem: 'Livro devolvido com sucesso' });
}

async function excluir(req, res) {
    const referencia = colecao.doc(req.params.id);
    const doc = await referencia.get();
    if (!doc.exists) {
        return res.status(404).json({ erro: 'Empréstimo não encontrado' });
    }

    const dados = doc.data();
    const lote = db.batch();
    lote.delete(referencia);

    // Se o livro ainda estava emprestado, liberamos ele junto com a exclusão
    if (!dados.dataDevolucao) {
        lote.update(colecaoLivros.doc(dados.livroId), { disponivel: true });
    }

    await lote.commit();
    res.status(204).send();
}

module.exports = { criar, listar, buscarPorId, atualizar, devolver, excluir, fazerEmprestimo };