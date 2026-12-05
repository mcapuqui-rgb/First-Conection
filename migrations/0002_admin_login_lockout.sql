CREATE TABLE IF NOT EXISTS admin_login_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  tentativas INTEGER NOT NULL DEFAULT 0 CHECK (tentativas BETWEEN 0 AND 2),
  espera_ms INTEGER NOT NULL DEFAULT 30000 CHECK (espera_ms BETWEEN 30000 AND 86400000),
  bloqueado_ate INTEGER NOT NULL DEFAULT 0 CHECK (bloqueado_ate >= 0)
);
INSERT OR IGNORE INTO admin_login_state (id) VALUES (1);
