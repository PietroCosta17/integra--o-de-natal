
const form = document.getElementById("formulario-endereco");
const campoCep = document.getElementById("campo-cep");
const mensagemStatus = document.getElementById("mensagem-status");
const campoLogradouro = document.getElementById("campo-logradouro");
const campoBairro = document.getElementById("campo-bairro");
const campoCidade = document.getElementById("campo-cidade");
const campoEstado = document.getElementById("campo-estado");
const campoNumero = document.getElementById("campo-numero");
const botaoBuscar = document.getElementById("botao-buscar");
const botaoConcluir = document.querySelector(".botao-sucesso");

let cepConsultado = false;

async function buscarCep() {
    mensagemStatus.textContent = "";
    mensagemStatus.className = "mensagem";

    const cepLimpo = campoCep.value.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
        exibirMensagem("O CEP informado deve conter exatamente 8 dígitos.", "erro");
        limparCamposEndereco();
        cepConsultado = false;
        return;
    }

    cepConsultado = false;
    limparCamposEndereco();

    const url = `https://viacep.com.br/ws/${cepLimpo}/json/`;

    try {
        exibirMensagem("Consultando CEP nos servidores...", "carregando");

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error(`A API respondeu com status ${resposta.status}.`);
        }

        const dados = await resposta.json();

        if (dados.erro) {
            exibirMensagem("CEP não encontrado na base de dados nacional.", "erro");
            limparCamposEndereco();
            return;
        }

        campoLogradouro.value = dados.logradouro;
        campoBairro.value = dados.bairro;
        campoCidade.value = dados.localidade;
        campoEstado.value = dados.uf;

        cepConsultado = true;
        mensagemStatus.textContent = "";
        campoNumero.focus();

    } catch (erro) {
        console.error("Falha de conexão com a API:", erro);

        exibirMensagem(
            "Falha de conexão ao buscar o CEP. Verifique sua rede.",
            "erro"
        );

        limparCamposEndereco();
        cepConsultado = false;
    }
}

botaoBuscar.addEventListener("click", (evento) => {
    evento.preventDefault();
    buscarCep();
});

campoCep.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        evento.preventDefault();
        buscarCep();
    }
});

botaoConcluir.addEventListener("click", () => {
    if (!form.reportValidity()) {
        return;
    }

    if (!cepConsultado) {
        exibirMensagem(
            "Busque um CEP válido antes de concluir o cadastro.",
            "erro"
        );

        campoCep.focus();
        return;
    }

    exibirMensagem("Cadastro concluído com sucesso.", "sucesso");
});

function limparCamposEndereco() {
    campoLogradouro.value = "";
    campoBairro.value = "";
    campoCidade.value = "";
    campoEstado.value = "";
}

function exibirMensagem(texto, tipo) {
    mensagemStatus.textContent = texto;
    mensagemStatus.className = `mensagem ${tipo}`;
}
