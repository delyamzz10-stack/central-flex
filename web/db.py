import sqlite3
import sys
from pathlib import Path

from werkzeug.security import generate_password_hash

if getattr(sys, "frozen", False):
    BASE = Path(sys.executable).resolve().parent / "web"
else:
    BASE = Path(__file__).resolve().parent
BASE.mkdir(parents=True, exist_ok=True)
DB_PATH = BASE / "marketplace.db"


def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = connect()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            senha_hash TEXT NOT NULL,
            papel TEXT NOT NULL DEFAULT 'comprador',
            aprovado INTEGER NOT NULL DEFAULT 1,
            whatsapp TEXT DEFAULT '',
            telegram TEXT DEFAULT '',
            descricao TEXT DEFAULT '',
            nome_completo TEXT DEFAULT '',
            sexo TEXT DEFAULT '',
            pais TEXT DEFAULT 'Estados Unidos',
            estado TEXT DEFAULT '',
            zip_code TEXT DEFAULT '',
            ssn TEXT DEFAULT '',
            telefone TEXT DEFAULT '',
            nascimento TEXT DEFAULT '',
            endereco TEXT DEFAULT '',
            criado_em TEXT DEFAULT (datetime('now','localtime'))
        );
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            genero TEXT NOT NULL DEFAULT 'feminino',
            sigla TEXT NOT NULL DEFAULT '',
            estado TEXT NOT NULL DEFAULT '',
            cidade TEXT NOT NULL DEFAULT '',
            zip TEXT NOT NULL DEFAULT '',
            email TEXT DEFAULT '',
            senha TEXT DEFAULT '',
            telefone TEXT DEFAULT '',
            arquivo TEXT DEFAULT '',
            nome_completo TEXT DEFAULT '',
            pais TEXT DEFAULT 'Estados Unidos',
            ssn TEXT DEFAULT '',
            nascimento TEXT DEFAULT '',
            endereco TEXT DEFAULT '',
            status TEXT NOT NULL DEFAULT 'disponivel',
            criado_em TEXT DEFAULT (datetime('now','localtime'))
        );
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            item_id INTEGER NOT NULL,
            metodo TEXT NOT NULL DEFAULT 'stripe',
            cupom TEXT DEFAULT '',
            total REAL NOT NULL DEFAULT 250,
            status TEXT NOT NULL DEFAULT 'pago',
            criado_em TEXT DEFAULT (datetime('now','localtime')),
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (item_id) REFERENCES items(id)
        );
        CREATE TABLE IF NOT EXISTS coupons (
            codigo TEXT PRIMARY KEY,
            desconto REAL NOT NULL,
            ativo INTEGER NOT NULL DEFAULT 1
        );
        CREATE INDEX IF NOT EXISTS idx_items_estado ON items(estado);
        CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
        """
    )
    if not conn.execute("SELECT 1 FROM users WHERE papel='admin'").fetchone():
        conn.execute(
            "INSERT INTO users (nome,email,senha_hash,papel) VALUES (?,?,?,?)",
            ("Administrador", "admin@centralflex.local", generate_password_hash("admin123"), "admin"),
        )
    if not conn.execute("SELECT 1 FROM coupons WHERE codigo='BEMVINDO10'").fetchone():
        conn.execute("INSERT INTO coupons (codigo,desconto) VALUES (?,?)", ("BEMVINDO10", 10.0))
    _ensure_columns(
        conn,
        "users",
        {
            "nome_completo": "TEXT DEFAULT ''",
            "sexo": "TEXT DEFAULT ''",
            "pais": "TEXT DEFAULT 'Estados Unidos'",
            "estado": "TEXT DEFAULT ''",
            "zip_code": "TEXT DEFAULT ''",
            "ssn": "TEXT DEFAULT ''",
            "telefone": "TEXT DEFAULT ''",
            "nascimento": "TEXT DEFAULT ''",
            "endereco": "TEXT DEFAULT ''",
        },
    )
    _ensure_columns(
        conn,
        "items",
        {
            "nome_completo": "TEXT DEFAULT ''",
            "pais": "TEXT DEFAULT 'Estados Unidos'",
            "ssn": "TEXT DEFAULT ''",
            "nascimento": "TEXT DEFAULT ''",
            "endereco": "TEXT DEFAULT ''",
        },
    )
    conn.commit()
    conn.close()


def _ensure_columns(conn, table, columns):
    existentes = {linha[1] for linha in conn.execute("PRAGMA table_info(" + table + ")")}
    for nome, tipo in columns.items():
        if nome not in existentes:
            conn.execute("ALTER TABLE " + table + " ADD COLUMN " + nome + " " + tipo)


def estoque_por_cidade(conn, estado=None, cidade=None, genero=None):
    sql = """SELECT sigla, estado, cidade, zip, MIN(id) AS item_id,
                    SUM(CASE WHEN genero='masculino' AND status='disponivel' THEN 1 ELSE 0 END) AS masc,
                    SUM(CASE WHEN genero='feminino' AND status='disponivel' THEN 1 ELSE 0 END) AS fem,
                    COUNT(*) AS total
             FROM items WHERE 1=1"""
    params = []
    if estado:
        sql += " AND estado = ?"
        params.append(estado)
    if cidade:
        sql += " AND cidade LIKE ?"
        params.append("%" + cidade + "%")
    if genero:
        sql += " AND genero = ?"
        params.append(genero)
    sql += " GROUP BY sigla, estado, cidade, zip ORDER BY estado, cidade"
    return conn.execute(sql, params).fetchall()
