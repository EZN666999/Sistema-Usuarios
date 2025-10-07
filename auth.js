function autenticarToken(req, res, next) {
    const authHeader = req.header["authorization"];
    
    const token = authHeader && authHeader.split("")[1];

    if(!token) {
        return res.status(401).json({erro: "Usuario nao autnticado"})

    }

    jwt.verify(token, "meu-segredo", (erro, usuario) => {
        if (erro) {
            res.json({ erro: "Seu token nao e valido"});
            
        }

        req.usuario = usuario;
        next();
    })
};