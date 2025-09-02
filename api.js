const express = require('express');
const cors = require('cors');
const consulta = require('./database');

const app = express();

app.use(cors()); // habilita CORS para tudo
app.use(express.json());

// ROTA PARA LISTAR TODOS OS FORNECEDORES (já existia)
app.get('/fornecedores', function(req, res) {
  consulta.query('SELECT * FROM fornecedores ORDER BY id', function(err, result) {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result.rows);
  });
});

// --- ROTA ADICIONADA ---
// ROTA PARA BUSCAR UM ÚNICO FORNECEDOR PELO ID
app.get('/fornecedores/:id', function(req, res) {
  const { id } = req.params;

  consulta.query('SELECT * FROM fornecedores WHERE id = $1', [id], function(err, result) {
    if (err) return res.status(500).json({ error: err.message });
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json(result.rows[0]);
  });
});
// --- FIM DA ROTA ADICIONADA ---


// ROTA PARA CRIAR UM NOVO FORNECEDOR (já existia, mas otimizada para segurança)
app.post('/fornecedores', function(req, res) {
  const { descricao, categoria, contato, nome_anunciante, cpf_cnpj, hora_inicio, hora_fim } = req.body;
  
  // Usando query parametrizada para evitar SQL Injection
  const sql = 'INSERT INTO fornecedores (descricao, categoria, contato, nome_anunciante, cpf_cnpj, hora_inicio, hora_fim) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *';
  const values = [descricao, categoria, contato, nome_anunciante, cpf_cnpj, hora_inicio, hora_fim];

  consulta.query(sql, values, function(err, result) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json(result.rows[0]);
  });
});


// EDITAR FORNECEDOR (já existia)
app.put('/fornecedores/:id', function(req, res) {
  const { descricao, categoria, contato, nome_anunciante, cpf_cnpj, hora_inicio, hora_fim } = req.body;
  const { id } = req.params;

  consulta.query(
    'UPDATE fornecedores SET descricao=$1, categoria=$2, contato=$3, nome_anunciante=$4, cpf_cnpj=$5, hora_inicio=$6, hora_fim=$7 WHERE id=$8 RETURNING *',
    [descricao, categoria, contato, nome_anunciante, cpf_cnpj, hora_inicio, hora_fim, id],
    function(err, result) {
      if (err) return res.status(500).json({ error: err.message });
      if (result.rows.length === 0) return res.status(404).json({ error: 'Fornecedor não encontrado' });
      res.json(result.rows[0]);
    }
  );
});

// EXCLUIR FORNECEDOR (já existia)
app.delete('/fornecedores/:id', function(req, res) {
  const { id } = req.params;

  consulta.query(
    'DELETE FROM fornecedores WHERE id=$1 RETURNING *',
    [id],
    function(err, result) {
      if (err) return res.status(500).json({ error: err.message });
      if (result.rows.length === 0) return res.status(404).json({ error: 'Fornecedor não encontrado' });
      res.json({ mensagem: 'Fornecedor excluído com sucesso' });
    }
  );
});

app.listen(3000, function() {
  console.log('Servidor rodando na porta 3000');
});