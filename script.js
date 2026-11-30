
// ========================================
// 1. CONFIGURAÇÃO DO ENVIO
// ========================================

// Cole aqui a URL do seu Google Apps Script quando estiver configurado.
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbxdGa5qvdQVGV_0lggD8i4R0A63APSwrOnKQmoFSxGNWcAlBPo16SyqB_hRozBK7rXn_g/exec";

// ========================================
// 2. ELEMENTOS DO HTML
// ========================================

const formulario = document.getElementById("form-lead");
const botaoEnviar = document.getElementById("botao-enviar");

const mensagensErro = document.getElementById("mensagens-erro");

const formularioConteudo = document.getElementById("formulario-conteudo");
const mensagemSucesso = document.getElementById("mensagem-sucesso");

const campoWhatsApp = document.getElementById("whatsapp");
const campoCaptcha = document.getElementById("captcha-resposta");

const perguntaCaptcha = document.getElementById("captcha-pergunta");

const campoHoneypot = document.getElementById("website");

// ========================================
// 3. ANO AUTOMÁTICO NO RODAPÉ
// ========================================

document.getElementById("ano-atual").textContent =
    new Date().getFullYear();

// ========================================
// 4. CAPTCHA DE SOMA
// ========================================

// Gera dois números aleatórios entre 1 e 9.
let numero1;
let numero2;

function gerarCaptcha() {
    numero1 = Math.floor(Math.random() * 9) + 1;
    numero2 = Math.floor(Math.random() * 9) + 1;

    perguntaCaptcha.textContent = `${numero1} + ${numero2} =`;

    campoCaptcha.value = "";
}

// Cria o primeiro CAPTCHA quando a página abre.
gerarCaptcha();

// ========================================
// 5. MÁSCARA DO WHATSAPP
// ========================================

campoWhatsApp.addEventListener("input", function () {

    // Permite somente números.
    let numeros = this.value.replace(/\D/g, "");

    // Limita a quantidade de dígitos.
    numeros = numeros.substring(0, 11);

    // Aplica a máscara conforme a digitação.
    if (numeros.length > 10) {

        this.value = numeros.replace(
            /^(\d{2})(\d{5})(\d{0,4})$/,
            "($1) $2-$3"
        );

    } else if (numeros.length > 6) {

        this.value = numeros.replace(
            /^(\d{2})(\d{4})(\d{0,4})$/,
            "($1) $2-$3"
        );

    } else if (numeros.length > 2) {

        this.value = numeros.replace(
            /^(\d{2})(\d{0,5})$/,
            "($1) $2"
        );

    } else {

        this.value = numeros ? `(${numeros}` : "";

    }

});

// ========================================
// 6. FUNÇÃO DE MENSAGEM DE SUCESSO
// ========================================

function mostrarSucesso() {

    // Esconde o formulário.
    formularioConteudo.hidden = true;

    // Mostra a mensagem de sucesso e o botão de download.
    mensagemSucesso.hidden = false;

    // Leva o visitante até a mensagem.
    mensagemSucesso.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// ========================================
// 7. VALIDAÇÃO DO FORMULÁRIO
// ========================================

function validarFormulario() {

    const erros = [];

    const nome = document.getElementById("nome").value.trim();

    const email = document.getElementById("email").value.trim();

    const whatsapp = campoWhatsApp.value.trim();

    const respostaCaptcha = campoCaptcha.value.trim();

    const consentimento =
        document.getElementById("consentimento").checked;

    // Verifica se o nome foi preenchido.
    if (nome.length < 2) {
        erros.push("Informe seu nome corretamente.");
    }

    // Exige pelo menos um contato.
    if (!email && !whatsapp) {
        erros.push("Informe seu e-mail ou WhatsApp.");
    }

    // Verifica o formato do e-mail quando informado.
    if (email) {

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email)) {
            erros.push("Informe um endereço de e-mail válido.");
        }

    }

    // Verifica a quantidade de números do WhatsApp.
    if (whatsapp) {

        const numerosWhatsApp = whatsapp.replace(/\D/g, "");

        if (
            numerosWhatsApp.length !== 10 &&
            numerosWhatsApp.length !== 11
        ) {
            erros.push("Informe um WhatsApp válido com DDD.");
        }

    }

    // Verifica o CAPTCHA.
    if (
        respostaCaptcha === "" ||
        Number(respostaCaptcha) !== numero1 + numero2
    ) {
        erros.push("A resposta da soma está incorreta.");
    }

    // Verifica o consentimento.
    if (!consentimento) {
        erros.push("É necessário aceitar a política de privacidade.");
    }

    return erros;

}

// ========================================
// 8. ENVIO DO FORMULÁRIO
// ========================================

formulario.addEventListener("submit", async function (evento) {

    // Impede o recarregamento da página.
    evento.preventDefault();

    // Limpa as mensagens anteriores.
    mensagensErro.innerHTML = "";

    // ====================================
    // HONEYPOT
    // ====================================

    // Se o campo escondido estiver preenchido,
    // simula o sucesso sem enviar os dados.
    if (campoHoneypot.value.trim() !== "") {

        mostrarSucesso();
        return;

    }

    // ====================================
    // VALIDAÇÃO
    // ====================================

    const erros = validarFormulario();

    if (erros.length > 0) {

        mensagensErro.innerHTML = erros
            .map(erro => `<p>• ${erro}</p>`)
            .join("");

        return;

    }

    // ====================================
    // CAPTURA DOS DADOS
    // ====================================

    const nome = document.getElementById("nome").value.trim();

    const email = document.getElementById("email").value.trim();

    const whatsapp = campoWhatsApp.value.trim();

    // ====================================
    // ESTADO DE ENVIO
    // ====================================

    botaoEnviar.disabled = true;

    botaoEnviar.innerHTML = "Enviando...";

    try {

        // ====================================
        // MODO TESTE
        // ====================================

        // Se a URL estiver vazia, não realiza
        // nenhuma requisição externa.
        if (!URL_APPS_SCRIPT) {

            console.log("MODO DE TESTE - LEAD RECEBIDO:");

            console.log({
                nome,
                email,
                whatsapp
            });

            // Simula o recebimento dos dados.
            mostrarSucesso();

            return;

        }

        // ====================================
        // MODO DE PRODUÇÃO
        // ====================================

        // Envia os dados para o Google Apps Script.
        await fetch(URL_APPS_SCRIPT, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                nome,
                email,
                whatsapp
            })
        });

        // Mostra o sucesso após a requisição.
        // Com no-cors, não é possível verificar a
        // resposta real do servidor pelo navegador.
        mostrarSucesso();

    } catch (erro) {

        // Exibe uma mensagem caso ocorra uma falha
        // na tentativa de envio.
        console.error("Erro ao enviar os dados:", erro);

        mensagensErro.innerHTML =
            "<p>Não foi possível enviar seus dados. " +
            "Verifique sua conexão e tente novamente.</p>";

        // Libera o botão para uma nova tentativa.
        botaoEnviar.disabled = false;

        botaoEnviar.innerHTML =
            'QUERO MEU E-BOOK GRATUITO <span>→</span>';

        // Gera um novo CAPTCHA.
        gerarCaptcha();

    }

});
