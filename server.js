const express = require("express");
const app = express();
const port = 7000;
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.use(express.json());

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Norb@2025",
  database: "SistemaDeUsuarios", // use o mesmo nome do banco
});

connection.connect((err) => {
  if (err) {
    console.error("Erro ao conectar", err);
  } else {
    console.log("Conectado ao MySQL");
  }
});

// GET
app.get("/usuarios", (req, res) => {
  connection.query("SELECT * FROM Usuarios", (err, results) => {
    if (err) return res.status(500).send("Erro na consulta");
    res.status(200).json(results);
  });
});

app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha)
    return res.status(400).json({ erro: "Preencha todos os campos" });

  try {
    const hash = await bcrypt.hash(senha, 8);
    connection.query(
      "INSERT INTO Usuarios (nome, email, senha) VALUES (?, ?, ?)",
      [nome, email, hash],
      (err, result) =>
        res.json(
          err
            ? {
                erro:
                  err.code === "ER_DUP_ENTRY"
                    ? "Email já cadastrado"
                    : err.message,
              }
            : {
                mensagem: "Usuário criado",
                id_usuario: result.insertId,
                nome,
                email,
              }
        )
    );
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

// DELETE
app.delete("/usuarios/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM Usuarios WHERE id_Usuarios = ?";
  connection.query(sql, [id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Erro na consulta");
    }
    if (results.affectedRows === 0)
      return res.status(404).send("Usuário não encontrado");
    res.send("Usuário deletado com sucesso");
  });
});

// PUT
app.put("/usuarios/:id", (req, res) => {
  const { id } = req.params;
  const { nome, email, senha } = req.body;
  const sql =
    "UPDATE Usuarios SET nome = ?, email = ?, senha = ? WHERE id_Usuarios = ?";
  connection.query(sql, [nome, email, senha, id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Erro na consulta");
    }
    if (results.affectedRows === 0)
      return res.status(404).send("Usuário não encontrado");
    res.send("Usuário atualizado com sucesso");
  });
});

app.post("/login", (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    res.status(400).json({ erro: "Email ou senha incorreta" });
  }

  const sql = "SELECT * FROM Usuarios WHERE email = ?";
  const values = [email];
  connection.query(sql, values, async (err, results) => {
    if (err) {
      return res.status(400).json({ erro: "Usuario nao encontrado" });
    }

    if (results.length == 0) {
      res.status(404).json({ erro: "Email nao encontrado" });
    }

    const usuario = results[0];

    const isSenhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (isSenhaCorreta) {
      const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        "meu-segredo",
        { expiresIn: "1h" }
      );
      
      res.status(200);
      res.json({ data: "Usuario logado com sucesso", token });
    } else {
      res.json({ data: "Usuario nao foi logado" });
    }
  });
});

app.listen(port, () => {
  console.log("👀✔ Aplicação rodando na porta 7000 ✔👀");
});
