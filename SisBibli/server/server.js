const express = require('express');
const path = require('path');
const app = express();

const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const autoresRouter = require('./routes/autores');
app.use('/api/autores', autoresRouter);

const livrosRouter = require('./routes/livros');
app.use('/api/livros', livrosRouter);

const emprestimosRouter = require('./routes/emprestimos');
app.use('/api/emprestimos', emprestimosRouter);

const { naoEncontrado, tratarErros } = require('./errors/erros');

app.use(naoEncontrado);
app.use(tratarErros);

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});