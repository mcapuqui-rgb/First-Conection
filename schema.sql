CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria TEXT NOT NULL,
  nome TEXT NOT NULL,
  modelo TEXT NOT NULL DEFAULT '',
  preco INTEGER,                       -- em Kz; NULL = "Sob consulta"
  descricao TEXT NOT NULL DEFAULT '',
  imagem TEXT NOT NULL DEFAULT '',
  ordem INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS novidades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  data TEXT NOT NULL,                  -- AAAA-MM-DD
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS definicoes (
  chave TEXT PRIMARY KEY,              -- servicos | sobre | formacao; sufixos :video e :poster guardam URLs do KV
  valor TEXT NOT NULL DEFAULT ''
);
