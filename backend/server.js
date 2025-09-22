const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const PORT = 5001;

const SECRECT_KEY = "12345678910";

app.use(cors());
app.use(express.json());

const localDDados = path.join(__dirname, "./data/usuarios.json")

const consultarUsuarios = () => {
    const data = fs.readFileSync(localDDados, "utf-8");
    return JSON.parse(data);
};

const salvarUsuarios = (users) => {
    fs.writeFileSync(localDDados, JSON.stringify(users, null, 2));
};

app.post("/register", async (req, res) => {
    const { email, senha } = req.body;
    if (!email || !senha) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios" });
    }
    
    const users = consultarUsuarios();
    if (users.find(user => user.email === email)) {
        return res.status(400).json({ message: "Email já cadastrado" });
    };
    
    const hashSenha = await bcrypt.hash(senha, 10);
    const novoUsuario = { id: Date.now(), email: email, senha: hashSenha };
    users.push(novoUsuario);
    salvarUsuarios(users);
    return res.status(201).json({ message: "Usuário cadastrado com sucesso" })
});

app.post("/login", async (req, res) => {
    const { email, senha } = req.body;
    const users = consultarUsuarios;
    const user = users.find(user => user.email === email);

    if (!user) {
        return res.status(404).json({ message: "Usuario/Senha inválidos" });
    };

    const senhaValida = bcrypt.compare(senha, user.senha);
    if (!senhaValida) {
        return res.status(400).json({ message: "Senha inválida" });
    };

    const token = jwt.sign({ id: user.id, email: user.email }, SECRECT_KEY, { expiresIn: "10m" });
    return res.status(200).json({ message: "Login realizado com sucesso", token: token });
})

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));