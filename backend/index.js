// Importa o framework Express para criar o servidor HTTP
const express = require("express");

// Importa o Pool do pg (driver PostgreSQL) para gerenciar conexões com o banco
const { Pool } = require("pg");

const app = express();

// Permite que o servidor leia o corpo das requisições no formato JSON
app.use(express.json());

// Cria um pool de conexões com o banco usando variáveis de ambiente definidas no docker-compose.yml
// DB_HOST = nome do serviço "db" na Docker Network (o Docker resolve o nome automaticamente)
// DB_USER, DB_PASSWORD, DB_NAME = credenciais definidas no serviço "db"
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Função que inicializa o banco: cria a tabela "itens" se ela ainda não existir
// Tenta até 10 vezes com 2 segundos de espera entre cada tentativa,
// pois o container do banco pode demorar alguns segundos para estar pronto
async function init() {
  for (let i = 0; i < 10; i++) {
    try {
      // Cria a tabela com id auto-incrementado e campo name obrigatório
      await pool.query(
        "CREATE TABLE IF NOT EXISTS itens (id SERIAL PRIMARY KEY, name TEXT NOT NULL)"
      );
      return; // Saiu sem erro: banco está pronto
    } catch {
      console.log(`Aguardando banco... tentativa ${i + 1}/10`);
      // Espera 2 segundos antes de tentar novamente
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error("Não foi possível conectar ao banco");
}

// Rota GET /itens — retorna todos os registros da tabela
app.get("/itens", async (req, res) => {
  const result = await pool.query("SELECT * FROM itens");
  res.json(result.rows);
});

// Rota POST /itens — insere um novo item e retorna o registro criado
app.post("/itens", async (req, res) => {
  const { name } = req.body;
  const result = await pool.query(
    "INSERT INTO itens (name) VALUES ($1) RETURNING *",
    [name] // Parâmetro $1 evita SQL Injection
  );
  res.status(201).json(result.rows[0]);
});

// Inicia o servidor na porta 3000 e chama init() para preparar o banco
app.listen(3000, async () => {
  await init();
  console.log("Backend rodando na porta 3000");
});
