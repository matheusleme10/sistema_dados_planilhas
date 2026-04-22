const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Cria pool de conexão com as credenciais recebidas do frontend
function criarPool(config) {
  return new Pool({
    host: config.host,
    port: config.port || 5432,
    user: config.user,
    password: config.password,
    database: config.database,
    ssl: config.ssl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 5000,
  });
}

// Testa conexão
app.post('/api/testar-conexao', async (req, res) => {
  const pool = criarPool(req.body);
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    await pool.end();
    res.json({ ok: true });
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ ok: false, erro: err.message });
  }
});

// Lista schemas
app.post('/api/schemas', async (req, res) => {
  const pool = criarPool(req.body);
  try {
    const { rows } = await pool.query(`
      SELECT schema_name FROM information_schema.schemata
      WHERE schema_name NOT IN ('pg_catalog','information_schema','pg_toast')
      ORDER BY schema_name
    `);
    await pool.end();
    res.json(rows.map(r => r.schema_name));
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

// Lista tabelas de um schema
app.post('/api/tabelas', async (req, res) => {
  const { schema, ...config } = req.body;
  const pool = criarPool(config);
  try {
    const { rows } = await pool.query(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = $1 AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `, [schema]);
    await pool.end();
    res.json(rows.map(r => r.table_name));
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

// Lista colunas de uma tabela
app.post('/api/colunas', async (req, res) => {
  const { schema, tabela, ...config } = req.body;
  const pool = criarPool(config);
  try {
    const { rows } = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = $2
      ORDER BY ordinal_position
    `, [schema, tabela]);
    await pool.end();
    res.json(rows);
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

// Cria tabela
app.post('/api/criar-tabela', async (req, res) => {
  const { schema, tabela, colunas, ...config } = req.body;
  const pool = criarPool(config);
  try {
    const defs = colunas.map(col => {
      let def = `"${col.nome}" ${col.tipo}`;
      if (col.primary) def += ' PRIMARY KEY';
      if (col.notNull) def += ' NOT NULL';
      if (col.default) def += ` DEFAULT ${col.default}`;
      return def;
    }).join(', ');

    await pool.query(`CREATE TABLE IF NOT EXISTS "${schema}"."${tabela}" (${defs})`);
    await pool.end();
    res.json({ ok: true });
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

// Insere dados em massa
app.post('/api/inserir', async (req, res) => {
  const { schema, tabela, colunas, linhas, ...config } = req.body;
  const pool = criarPool(config);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const colsEscapadas = colunas.map(c => `"${c}"`).join(', ');
    let inseridos = 0;
    const erros = [];

    for (let i = 0; i < linhas.length; i++) {
      const linha = linhas[i];
      const valores = colunas.map(c => linha[c] ?? null);
      const placeholders = valores.map((_, idx) => `$${idx + 1}`).join(', ');
      try {
        await client.query(
          `INSERT INTO "${schema}"."${tabela}" (${colsEscapadas}) VALUES (${placeholders})`,
          valores
        );
        inseridos++;
      } catch (err) {
        erros.push({ linha: i + 1, erro: err.message });
      }
    }

    await client.query('COMMIT');
    client.release();
    await pool.end();
    res.json({ ok: true, inseridos, erros });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

// Lista dados com paginação
app.post('/api/dados', async (req, res) => {
  const { schema, tabela, pagina = 1, porPagina = 100, ...config } = req.body;
  const pool = criarPool(config);
  try {
    const offset = (pagina - 1) * porPagina;
    const { rows } = await pool.query(
      `SELECT * FROM "${schema}"."${tabela}" LIMIT $1 OFFSET $2`,
      [porPagina, offset]
    );
    const { rows: total } = await pool.query(
      `SELECT COUNT(*) as total FROM "${schema}"."${tabela}"`
    );
    await pool.end();
    res.json({ dados: rows, total: parseInt(total[0].total) });
  } catch (err) {
    await pool.end().catch(() => {});
    res.status(400).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 API rodando na porta ${PORT}`));
