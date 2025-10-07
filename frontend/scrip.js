// Desenvolver a lógica de envio da requisição.
async function login(event) {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
        const resposta = await fetch("172.30.0.245:5000/login",
            {
                method: "POST",
                headers: { "content-Type": "application/json" },
                body: JSON.stringify({ email, senha })
            });
            
            if (resposta.ok) {
                window.alert("Login bem sucedido");
            } else {
                window.alert("Email ou senha inválido");
            }
    } catch (err) {
        if (err) {
            window.alert(err)
            console.log("Erro no login");
        }
    }
}
