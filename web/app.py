import csv
import io
import os
from functools import wraps
from pathlib import Path

from flask import (
    Flask,
    flash,
    redirect,
    render_template,
    request,
    send_from_directory,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

from db import BASE, connect, estoque_por_cidade, init_db

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "central-flex-dev-secret")
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

UPLOAD_DIR = BASE / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
init_db()

PRECO = 250.0


def current_user():
    uid = session.get("user_id")
    if not uid:
        return None
    return connect().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()


def login_required(papel=None):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            user = current_user()
            if not user:
                return redirect(url_for("admin_login" if papel == "admin" else "login"))
            if papel and user["papel"] != papel:
                flash("Acesso restrito ao perfil " + papel + ".")
                return redirect(url_for("home"))
            return func(*args, **kwargs)

        return wrapper

    return decorator


@app.context_processor
def inject_user():
    return {"usuario": current_user()}


@app.route("/")
def home():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    if user["papel"] == "admin":
        return redirect(url_for("admin"))
    return redirect(url_for("catalogo"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        senha = request.form.get("senha") or ""
        conn = connect()
        user = conn.execute("SELECT * FROM users WHERE lower(email)=?", (email,)).fetchone()
        conn.close()
        if user and check_password_hash(user["senha_hash"], senha):
            if user["papel"] == "admin":
                flash("Use o acesso de administrador.")
                return redirect(url_for("admin_login"))
            session.clear()
            session["user_id"] = user["id"]
            flash("Bem-vindo de volta.")
            return redirect(url_for("home"))
        flash("E-mail ou senha inválidos.")
    return render_template("login.html")


@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        senha = request.form.get("senha") or ""
        conn = connect()
        user = conn.execute("SELECT * FROM users WHERE lower(email)=?", (email,)).fetchone()
        conn.close()
        if user and user["papel"] == "admin" and check_password_hash(user["senha_hash"], senha):
            session.clear()
            session["user_id"] = user["id"]
            flash("Acesso de administrador liberado.")
            return redirect(url_for("admin"))
        flash("Credenciais de administrador inválidas.")
    return render_template("admin_login.html")


CAMPOS_CADASTRO = (
    "nome", "email", "nome_completo", "sexo", "pais", "estado",
    "zip_code", "ssn", "telefone", "nascimento", "endereco",
)


@app.route("/cadastro", methods=["GET", "POST"])
def cadastro():
    dados = {campo: (request.form.get(campo) or "").strip() for campo in CAMPOS_CADASTRO}
    if request.method == "POST":
        dados["email"] = dados["email"].lower()
        senha = request.form.get("senha") or ""
        if not dados["nome"] or not dados["email"] or len(senha) < 8:
            flash("Preencha nome, e-mail e senha com no mínimo 8 caracteres.")
            return render_template("cadastro.html", dados=dados)
        conn = connect()
        try:
            conn.execute(
                """INSERT INTO users
                   (nome, email, senha_hash, papel, nome_completo, sexo, pais, estado,
                    zip_code, ssn, telefone, nascimento, endereco)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                (
                    dados["nome"], dados["email"], generate_password_hash(senha),
                    "comprador", dados["nome_completo"], dados["sexo"], dados["pais"],
                    dados["estado"], dados["zip_code"], dados["ssn"], dados["telefone"],
                    dados["nascimento"], dados["endereco"],
                ),
            )
            conn.commit()
        except Exception:
            flash("Este e-mail já está cadastrado.")
            conn.close()
            return render_template("cadastro.html", dados=dados)
        user = conn.execute("SELECT id FROM users WHERE email=?", (dados["email"],)).fetchone()
        conn.close()
        session.clear()
        session["user_id"] = user["id"]
        flash("Conta criada com sucesso.")
        return redirect(url_for("catalogo"))
    return render_template("cadastro.html", dados=dados)


@app.route("/logout")
def logout():
    session.clear()
    flash("Sessão encerrada.")
    return redirect(url_for("login"))


@app.route("/como-funciona")
def como_funciona():
    return render_template("como_funciona.html")


@app.route("/mapa")
@login_required()
def mapa():
    conn = connect()
    grupos = estoque_por_cidade(conn)
    conn.close()
    estados = {}
    for grupo in grupos:
        dados = estados.setdefault(
            grupo["estado"],
            {"sigla": grupo["sigla"], "estado": grupo["estado"], "cidades": 0, "total": 0},
        )
        dados["cidades"] += 1
        dados["total"] += grupo["total"]
    return render_template("mapa.html", estados=list(estados.values()), preco=PRECO)


@app.route("/catalogo")
@login_required()
def catalogo():
    conn = connect()
    estado = request.args.get("estado", "").strip()
    cidade = request.args.get("cidade", "").strip()
    ordenar = request.args.get("ordenar", "mais")
    grupos = estoque_por_cidade(conn, estado or None, cidade or None)
    estados = conn.execute(
        "SELECT DISTINCT estado FROM items WHERE estado<>'' ORDER BY estado"
    ).fetchall()
    total = sum(g["total"] for g in grupos)
    conn.close()
    if ordenar == "menor":
        grupos = sorted(grupos, key=lambda g: g["total"])
    elif ordenar == "nome":
        grupos = sorted(grupos, key=lambda g: (g["estado"], g["cidade"].lower()))
    return render_template(
        "catalogo.html", grupos=grupos, estados=estados, estado=estado, cidade=cidade,
        ordenar=ordenar, total=total, preco=PRECO
    )


@app.route("/comprar/<int:item_id>", methods=["GET", "POST"])
@login_required()
def comprar(item_id):
    conn = connect()
    item = conn.execute("SELECT * FROM items WHERE id=?", (item_id,)).fetchone()
    if not item or item["status"] != "disponivel":
        flash("Compra indisponível.")
        return redirect(url_for("catalogo"))
    if request.method == "POST":
        modo = request.form.get("modo", "nome")
        cart = session.get("cart", [])
        if modo == "quantidade":
            genero = request.form.get("genero")
            try:
                quantidade = max(1, min(20, int(request.form.get("quantidade", 1))))
            except ValueError:
                quantidade = 1
            selecionados = conn.execute(
                """SELECT id FROM items WHERE status='disponivel' AND estado=? AND cidade=? AND zip=?
                   AND genero=? LIMIT ?""",
                (item["estado"], item["cidade"], item["zip"], genero, quantidade),
            ).fetchall()
            ids = [r["id"] for r in selecionados]
        else:
            ids = [item_id]
        conn.close()
        for i in ids:
            if i not in cart:
                cart.append(i)
        session["cart"] = cart
        return redirect(url_for("carrinho"))
    itens = conn.execute(
        """SELECT * FROM items WHERE status='disponivel' AND estado=? AND cidade=? AND zip=?
           ORDER BY nome""",
        (item["estado"], item["cidade"], item["zip"]),
    ).fetchall()
    masc = sum(1 for i in itens if i["genero"] == "masculino")
    fem = sum(1 for i in itens if i["genero"] == "feminino")
    conn.close()
    modo = request.args.get("modo", "nome")
    return render_template(
        "comprar.html", item=item, itens=itens, masc=masc, fem=fem,
        preco=PRECO, modo=modo
    )


@app.route("/carrinho", methods=["GET", "POST"])
@login_required()
def carrinho():
    conn = connect()
    ids = session.get("cart", [])
    itens = []
    if ids:
        marks = ",".join("?" for _ in ids)
        itens = conn.execute(
            "SELECT * FROM items WHERE id IN (" + marks + ")", ids
        ).fetchall()
    conn.close()
    desconto = session.get("desconto", 0.0)
    total = len(itens) * PRECO - desconto
    return render_template("carrinho.html", itens=itens, desconto=desconto, total=max(total, 0), preco=PRECO)


@app.route("/cupom", methods=["POST"])
@login_required()
def cupom():
    codigo = (request.form.get("codigo") or "").strip().upper()
    conn = connect()
    cupom_row = conn.execute(
        "SELECT * FROM coupons WHERE codigo=? AND ativo=1", (codigo,)
    ).fetchone()
    conn.close()
    if cupom_row:
        session["desconto"] = float(cupom_row["desconto"])
        flash("Cupom aplicado: -R$ " + str(cupom_row["desconto"]))
    else:
        flash("Cupom inválido.")
    return redirect(url_for("carrinho"))


@app.route("/remover/<int:item_id>")
@login_required()
def remover(item_id):
    session["cart"] = [i for i in session.get("cart", []) if i != item_id]
    return redirect(url_for("carrinho"))


@app.route("/pagamento", methods=["GET", "POST"])
@login_required()
def pagamento():
    ids = session.get("cart", [])
    if not ids:
        flash("Carrinho vazio.")
        return redirect(url_for("catalogo"))
    conn = connect()
    marks = ",".join("?" for _ in ids)
    itens = conn.execute("SELECT * FROM items WHERE id IN (" + marks + ")", ids).fetchall()
    total = max(len(itens) * PRECO - session.get("desconto", 0.0), 0)
    if request.method == "POST":
        metodo = request.form.get("metodo", "stripe")
        status = "pago" if metodo == "stripe" else "pendente"
        created = []
        for item in itens:
            cur = conn.execute(
                """INSERT INTO orders (user_id,item_id,metodo,cupom,total,status)
                   VALUES (?,?,?,?,?,?)""",
                (session["user_id"], item["id"], metodo,
                 request.form.get("cupom", ""), PRECO, status),
            )
            created.append(cur.lastrowid)
            conn.execute(
                "UPDATE items SET status=? WHERE id=?",
                ("vendido" if metodo == "stripe" else "reservado", item["id"]),
            )
        conn.commit()
        conn.close()
        session["cart"] = []
        session["desconto"] = 0.0
        flash("Pedido registrado.")
        return redirect(url_for("confirmacao", pedido_id=created[0]))
    conn.close()
    return render_template("pagamento.html", itens=itens, total=total, preco=PRECO)


@app.route("/confirmacao/<int:pedido_id>")
@login_required()
def confirmacao(pedido_id):
    conn = connect()
    pedido = conn.execute(
        """SELECT o.*, u.nome AS comprador, i.nome AS vaga, i.cidade, i.estado, i.zip
           FROM orders o JOIN users u ON u.id=o.user_id JOIN items i ON i.id=o.item_id
           WHERE o.id=? AND o.user_id=?""",
        (pedido_id, session["user_id"]),
    ).fetchone()
    conn.close()
    if not pedido:
        flash("Pedido não encontrado.")
        return redirect(url_for("minhas_vagas"))
    return render_template("confirmacao.html", pedido=pedido)


@app.route("/minhas-vagas")
@login_required()
def minhas_vagas():
    conn = connect()
    pedidos = conn.execute(
        """SELECT o.*, i.nome AS vaga, i.cidade, i.estado, i.zip
           FROM orders o JOIN items i ON i.id=o.item_id
           WHERE o.user_id=? ORDER BY o.id DESC""",
        (session["user_id"],),
    ).fetchall()
    resumo = conn.execute(
        """SELECT COUNT(*) AS compras, COALESCE(SUM(total),0) AS investido,
                  SUM(CASE WHEN status='pago' THEN 1 ELSE 0 END) AS pagas
           FROM orders WHERE user_id=?""",
        (session["user_id"],),
    ).fetchone()
    conn.close()
    return render_template("minhas_vagas.html", pedidos=pedidos, resumo=resumo)


@app.route("/conta", methods=["GET", "POST"])
@login_required()
def conta():
    conn = connect()
    user = conn.execute("SELECT * FROM users WHERE id=?", (session["user_id"],)).fetchone()
    if request.method == "POST":
        acao = request.form.get("acao")
        if acao == "senha":
            atual = request.form.get("atual") or ""
            nova = request.form.get("nova") or ""
            if check_password_hash(user["senha_hash"], atual) and len(nova) >= 8:
                conn.execute(
                    "UPDATE users SET senha_hash=? WHERE id=?",
                    (generate_password_hash(nova), user["id"]),
                )
                flash("Senha alterada.")
            else:
                flash("Senha atual inválida ou nova senha muito curta.")
        elif acao == "vendedor":
            conn.execute(
                """UPDATE users SET papel='vendedor', aprovado=0, whatsapp=?, telegram=?, descricao=?
                   WHERE id=?""",
                (
                    request.form.get("whatsapp", ""),
                    request.form.get("telegram", ""),
                    request.form.get("descricao", ""),
                    user["id"],
                ),
            )
            flash("Solicitação enviada ao ADM.")
        conn.commit()
        conn.close()
        return redirect(url_for("conta"))
    conn.close()
    return render_template("conta.html", user=user)


@app.route("/admin")
@login_required("admin")
def admin():
    conn = connect()
    estado = request.args.get("estado", "").strip()
    genero = request.args.get("genero", "").strip()
    cidade = request.args.get("cidade", "").strip()
    sql = "SELECT * FROM items WHERE 1=1"
    params = []
    if estado:
        sql += " AND estado=?"
        params.append(estado)
    if genero:
        sql += " AND genero=?"
        params.append(genero)
    if cidade:
        sql += " AND cidade LIKE ?"
        params.append("%" + cidade + "%")
    sql += " ORDER BY estado, cidade, nome LIMIT 300"
    itens = conn.execute(sql, params).fetchall()
    contadores = conn.execute(
        """SELECT status, COUNT(*) AS n FROM items GROUP BY status"""
    ).fetchall()
    pedidos = conn.execute(
        """SELECT o.*, u.nome AS comprador, i.nome AS vaga
           FROM orders o JOIN users u ON u.id=o.user_id JOIN items i ON i.id=o.item_id
           ORDER BY o.id DESC LIMIT 100"""
    ).fetchall()
    vendedores = conn.execute(
        "SELECT id,nome,email,aprovado FROM users WHERE papel='vendedor' ORDER BY id DESC"
    ).fetchall()
    estados = conn.execute("SELECT DISTINCT estado FROM items WHERE estado<>'' ORDER BY estado").fetchall()
    conn.close()
    return render_template(
        "admin.html", itens=itens, pedidos=pedidos, vendedores=vendedores,
        contadores={r["status"]: r["n"] for r in contadores},
        estados=estados, estado=estado, genero=genero, cidade=cidade,
    )


CAMPOS_ITEM = (
    "nome", "genero", "sigla", "estado", "cidade", "zip", "email", "senha",
    "telefone", "nome_completo", "pais", "ssn", "nascimento", "endereco",
)


@app.route("/admin/item", methods=["GET", "POST"])
@login_required("admin")
def admin_item():
    conn = connect()
    item_id = request.args.get("id", type=int)
    item = conn.execute("SELECT * FROM items WHERE id=?", (item_id,)).fetchone() if item_id else None
    if request.method == "POST":
        dados = tuple((request.form.get(campo) or "").strip() for campo in CAMPOS_ITEM)
        arquivo = request.files.get("arquivo")
        nome_arquivo = item["arquivo"] if item else ""
        if arquivo and arquivo.filename:
            nome_arquivo = secure_filename(arquivo.filename)
            arquivo.save(UPLOAD_DIR / nome_arquivo)
        if item:
            conn.execute(
                """UPDATE items SET nome=?,genero=?,sigla=?,estado=?,cidade=?,zip=?,email=?,senha=?,
                   telefone=?,nome_completo=?,pais=?,ssn=?,nascimento=?,endereco=?,arquivo=?
                   WHERE id=?""",
                dados + (nome_arquivo, item["id"]),
            )
        else:
            conn.execute(
                """INSERT INTO items (nome,genero,sigla,estado,cidade,zip,email,senha,telefone,
                   nome_completo,pais,ssn,nascimento,endereco,arquivo)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                dados + (nome_arquivo,),
            )
        conn.commit()
        conn.close()
        flash("Item salvo.")
        return redirect(url_for("admin"))
    conn.close()
    return render_template("admin_item.html", item=item)


COLUNAS = {
    "nome": ("nome", "name", "nome da compra"),
    "genero": ("genero", "sexo", "gender", "gênero"),
    "sigla": ("sigla", "uf", "state", "estado_sigla"),
    "estado": ("estado", "state"),
    "cidade": ("cidade", "city"),
    "zip": ("zip", "cep", "zipcode", "zip_code"),
    "email": ("email", "e-mail", "mail"),
    "senha": ("senha", "password", "pass"),
    "telefone": ("telefone", "phone", "telefone"),
    "nome_completo": ("nome_completo", "nomecompleto", "full name", "fullname"),
    "pais": ("pais", "país", "country"),
    "ssn": ("ssn", "social security", "socialsecurity", "cpf"),
    "nascimento": ("nascimento", "birth", "birthdate", "dob"),
    "endereco": ("endereco", "endereço", "address"),
}


def normalizar_linha(linha):
    chaves = {str(k).strip().lower(): v for k, v in linha.items() if k}
    resultado = {}
    for campo, aliases in COLUNAS.items():
        for alias in aliases:
            if alias in chaves:
                resultado[campo] = (chaves[alias] or "").strip()
                break
        else:
            resultado[campo] = ""
    genero = resultado["genero"].lower()
    if genero.startswith("m"):
        resultado["genero"] = "masculino"
    elif genero.startswith("f"):
        resultado["genero"] = "feminino"
    else:
        resultado["genero"] = "misto"
    return resultado


@app.route("/admin/upload", methods=["POST"])
@login_required("admin")
def admin_upload():
    arquivo = request.files.get("arquivo")
    if not arquivo or not arquivo.filename:
        flash("Selecione um arquivo CSV.")
        return redirect(url_for("admin"))
    nome = secure_filename(arquivo.filename)
    destino = UPLOAD_DIR / nome
    arquivo.save(destino)
    texto = destino.read_text(encoding="utf-8-sig", errors="replace")
    linhas = list(csv.DictReader(io.StringIO(texto)))
    conn = connect()
    inseridos = 0
    for linha in linhas:
        dados = normalizar_linha(linha)
        if not dados["nome"] and not dados["email"]:
            continue
        conn.execute(
            """INSERT INTO items (nome,genero,sigla,estado,cidade,zip,email,senha,telefone,
               nome_completo,pais,ssn,nascimento,endereco,arquivo)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                dados["nome"] or dados["email"], dados["genero"], dados["sigla"],
                dados["estado"], dados["cidade"], dados["zip"], dados["email"],
                dados["senha"], dados["telefone"], dados["nome_completo"],
                dados["pais"] or "Estados Unidos", dados["ssn"], dados["nascimento"],
                dados["endereco"], nome,
            ),
        )
        inseridos += 1
    conn.commit()
    conn.close()
    flash(str(inseridos) + " itens importados do CSV.")
    return redirect(url_for("admin"))


@app.route("/admin/pedido/<int:pedido_id>/entregue", methods=["POST"])
@login_required("admin")
def admin_entregue(pedido_id):
    conn = connect()
    conn.execute("UPDATE orders SET status='entregue' WHERE id=?", (pedido_id,))
    conn.commit()
    conn.close()
    flash("Pedido marcado como entregue.")
    return redirect(url_for("admin"))


@app.route("/admin/vendedor/<int:user_id>/aprovar", methods=["POST"])
@login_required("admin")
def admin_aprovar(user_id):
    conn = connect()
    conn.execute("UPDATE users SET aprovado=1 WHERE id=?", (user_id,))
    conn.commit()
    conn.close()
    flash("Vendedor aprovado.")
    return redirect(url_for("admin"))


@app.route("/uploads/<nome>")
@login_required("admin")
def uploads(nome):
    return send_from_directory(UPLOAD_DIR, nome)


if __name__ == "__main__":
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=5000, debug=debug)
