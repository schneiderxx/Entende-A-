const SUPABASE_URL = "https://frhunwgecsbfwpcqbjyb.supabase.co";
const SUPABASE_KEY = "sb_publishable_kvn3BewW57WWjOC0sf7iDw_R1BKbcUX";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const nomesMeses = [
    "Janeiro", "Fevereiro", "Março", "Abril",
    "Maio", "Junho", "Julho", "Agosto",
    "Setembro", "Outubro", "Novembro", "Dezembro"
];

const diasSemana = [
    "Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"
];

const chavePreferenciasApp =
    "entendeai:preferencias:";

const temasApp = {
    azul: {
        nome: "Azul",
        principal: "#5548e8",
        escuro: "#4338c9",
        claro: "#eeedff",
        rgb: "85, 72, 232"
    },
    rosa: {
        nome: "Rosa",
        principal: "#be185d",
        escuro: "#9d174d",
        claro: "#fce7f3",
        rgb: "217, 70, 143"
    },
    preto: {
        nome: "Preto",
        principal: "#6b7280",
        escuro: "#4b5563",
        claro: "#e5e7eb",
        rgb: "107, 114, 128"
    },
    vermelho: {
        nome: "Vermelho",
        principal: "#dc3545",
        escuro: "#b42332",
        claro: "#fde8ea",
        rgb: "220, 53, 69"
    },
    verde: {
        nome: "Verde",
        principal: "#198754",
        escuro: "#146c43",
        claro: "#e4f4eb",
        rgb: "25, 135, 84"
    },
    laranja: {
        nome: "Laranja",
        principal: "#c2410c",
        escuro: "#9a3412",
        claro: "#ffedd5",
        rgb: "234, 88, 12"
    },
    amarelo: {
        nome: "Amarelo",
        principal: "#a16207",
        escuro: "#854d0e",
        claro: "#fef9c3",
        rgb: "161, 98, 7"
    },
    turquesa: {
        nome: "Turquesa",
        principal: "#0f766e",
        escuro: "#115e59",
        claro: "#ccfbf1",
        rgb: "15, 118, 110"
    },
    ciano: {
        nome: "Ciano",
        principal: "#0369a1",
        escuro: "#075985",
        claro: "#e0f2fe",
        rgb: "2, 132, 199"
    },
    roxo: {
        nome: "Roxo",
        principal: "#7c3aed",
        escuro: "#6d28d9",
        claro: "#ede9fe",
        rgb: "124, 58, 237"
    }
};

const configuracaoEntendeMais = {
    precoMensal: null,
    precoAnual: null
};

const nomesMaterias = {
    fisica: "Física",
    matematica: "Matemática",
    portugues: "Português",
    informatica: "Informática",
    quimica: "Química",
    biologia: "Biologia"
};

const iconesMaterias = {
    fisica:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>`,
    matematica:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5zM8 12h8M12 8v8"/></svg>`,
    portugues:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h6M8 16h5"/></svg>`,
    informatica:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
    quimica:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v7l-5 8a2 2 0 0 0 1.7 3h12.6A2 2 0 0 0 20 18l-5-8V3M8 3h8M7 16h10"/></svg>`,
    biologia:
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20c-4-2-7-5-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-3 7-7 9Z"/><path d="M12 9c-1 3-1 6 0 11"/></svg>`
};

let usuarioAtual = null;
let materiaAtual = "fisica";
let filtroAtual = "pendentes";

let dataSelecionada = new Date();
let aplicativoCarregado = false;

let canalComunidade = null;

let tarefasCache = [];
let comunicadosCache = [];
let mensagensComunidadeCache = [];

let imagemAnexoComunidade = "";
let anexoIA = null;
let iaProcessando = false;
let urlPreviewComunicado = null;
let analisandoComunicado = false;


function $(id) {
    return document.getElementById(id);
}


function mostrar(id, ativo = true) {
    const elemento = $(id);

    if (elemento) {
        elemento.style.display =
            ativo ? "" : "none";
    }
}


function escaparHTML(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function dataISO(data) {
    if (!data) return "";

    const d = data instanceof Date
        ? data
        : new Date(data);

    if (Number.isNaN(d.getTime())) {
        return "";
    }

    const ano = d.getFullYear();

    const mes =
        String(d.getMonth() + 1)
            .padStart(2, "0");

    const dia =
        String(d.getDate())
            .padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}


function textoData(data) {
    if (!data) return "";

    const partes =
        String(data).split("-");

    if (partes.length !== 3) {
        return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


function nomeUsuario() {
    return (
        usuarioAtual?.user_metadata?.full_name ||
        usuarioAtual?.user_metadata?.name ||
        usuarioAtual?.email?.split("@")[0] ||
        "Estudante"
    );
}


function mostrarErroSupabase(
    error,
    elementoId = null
) {
    console.error(error);

    const mensagem =
        error?.message ||
        "Ocorreu um erro inesperado.";

    if (
        elementoId &&
        $(elementoId)
    ) {
        $(elementoId).textContent =
            mensagem;

        return;
    }

    console.error(mensagem);
}


function hojeISO() {
    return dataISO(new Date());
}


function diasAte(data) {
    if (!data) return null;

    const hoje = new Date();

    hoje.setHours(
        0,
        0,
        0,
        0
    );

    const destino =
        new Date(`${data}T00:00:00`);

    if (Number.isNaN(destino.getTime())) {
        return null;
    }

    return Math.ceil(
        (destino - hoje) / 86400000
    );
}


/* =====================================================
   LOGIN
===================================================== */

async function entrar() {
    const email =
        $("loginEmail")?.value.trim();

    const senha =
        $("loginSenha")?.value;

    const mensagem =
        $("mensagemLogin");

    if (mensagem) {
        mensagem.textContent = "";
    }

    if (!email || !senha) {
        if (mensagem) {
            mensagem.textContent =
                "Preencha e-mail e senha.";
        }

        return;
    }

    const {
        data,
        error
    } =
        await supabaseClient.auth
            .signInWithPassword({
                email,
                password: senha
            });

    if (error) {
        console.error(error);

        const erroTexto =
            error.message
                ?.toLowerCase() || "";

        if (
            erroTexto.includes(
                "invalid login"
            ) ||
            erroTexto.includes(
                "invalid credentials"
            )
        ) {
            if (mensagem) {
                mensagem.textContent =
                    "E-mail ou senha incorretos.";
            }
        } else {
            if (mensagem) {
                mensagem.textContent =
                    "Não foi possível entrar. Tente novamente.";
            }
        }

        return;
    }

    usuarioAtual =
        data.user;

    await iniciarAplicativo();
}


/* =====================================================
   GOOGLE
===================================================== */

async function loginGoogle() {
    const {
        error
    } =
        await supabaseClient.auth
            .signInWithOAuth({
                provider: "google",

                options: {
                    redirectTo:
                        window.location.origin +
                        window.location.pathname
                }
            });

    if (error) {
        mostrarErroSupabase(
            error,
            "mensagemLogin"
        );
    }
}


/* =====================================================
   CADASTRO
===================================================== */

function mostrarCadastro() {
    mostrar(
        "telaLogin",
        false
    );

    mostrar(
        "telaCadastro",
        true
    );

    if ($("mensagemCadastro")) {
        $("mensagemCadastro")
            .textContent = "";
    }
}


function voltarLogin() {
    mostrar(
        "telaCadastro",
        false
    );

    mostrar(
        "telaRecuperacao",
        false
    );

    mostrar(
        "telaNovaSenha",
        false
    );

    mostrar(
        "telaLogin",
        true
    );

    if ($("mensagemLogin")) {
        $("mensagemLogin")
            .textContent = "";
    }
}


async function cadastrar() {
    const nome =
        $("cadastroNome")
            ?.value.trim();

    const email =
        $("cadastroEmail")
            ?.value.trim();

    const senha =
        $("cadastroSenha")
            ?.value;

    const mensagem =
        $("mensagemCadastro");

    if (mensagem) {
        mensagem.textContent = "";
    }

    if (
        !nome ||
        !email ||
        !senha
    ) {
        if (mensagem) {
            mensagem.textContent =
                "Preencha todos os campos.";
        }

        return;
    }

    if (senha.length < 6) {
        if (mensagem) {
            mensagem.textContent =
                "A senha precisa ter pelo menos 6 caracteres.";
        }

        return;
    }

    const {
        data,
        error
    } =
        await supabaseClient.auth
            .signUp({
                email,
                password: senha,

                options: {
                    data: {
                        full_name: nome,
                        name: nome
                    }
                }
            });

    if (error) {
        console.error(error);

        const erroTexto =
            error.message
                ?.toLowerCase() || "";

        if (
            erroTexto.includes(
                "already registered"
            )
        ) {
            if (mensagem) {
                mensagem.textContent =
                    "Este e-mail já está cadastrado.";
            }
        } else {
            if (mensagem) {
                mensagem.textContent =
                    "Não foi possível criar a conta.";
            }
        }

        return;
    }

    if (data.user) {
        const {
            error: erroPerfil
        } =
            await supabaseClient
                .from("perfis")
                .upsert({
                    id: data.user.id,
                    nome: nome,
                    email: email
                });

        if (erroPerfil) {
            console.error(
                "Erro ao criar perfil:",
                erroPerfil
            );
        }
    }

    if (mensagem) {
        mensagem.textContent =
            "Cadastro realizado! Verifique seu e-mail se necessário.";
    }

    setTimeout(() => {
        voltarLogin();
    }, 1500);
}


/* =====================================================
   RECUPERAÇÃO DE SENHA
===================================================== */

function abrirRecuperacaoSenha() {
    mostrar(
        "telaLogin",
        false
    );

    mostrar(
        "telaRecuperacao",
        true
    );

    if ($("mensagemRecuperacao")) {
        $("mensagemRecuperacao")
            .textContent = "";
    }
}


async function enviarRecuperacaoSenha() {
    const email =
        $("recuperarEmail")
            ?.value.trim();

    const mensagem =
        $("mensagemRecuperacao");

    if (mensagem) {
        mensagem.textContent = "";
    }

    if (!email) {
        if (mensagem) {
            mensagem.textContent =
                "Digite seu e-mail.";
        }

        return;
    }

    const redirectTo =
        window.location.origin +
        window.location.pathname;

    const {
        error
    } =
        await supabaseClient.auth
            .resetPasswordForEmail(
                email,
                {
                    redirectTo
                }
            );

    if (error) {
        console.error(error);

        if (mensagem) {
            mensagem.textContent =
                "Não foi possível enviar o e-mail de recuperação.";
        }

        return;
    }

    if (mensagem) {
        mensagem.textContent =
            "E-mail de recuperação enviado. Verifique sua caixa de entrada.";
    }
}


function voltarRecuperacao() {
    mostrar(
        "telaRecuperacao",
        false
    );

    mostrar(
        "telaLogin",
        true
    );
}


function voltarLoginRecuperacao() {
    voltarRecuperacao();
}


async function salvarNovaSenha() {
    const novaSenha =
        $("novaSenha")
            ?.value;

    const confirmarSenha =
        $("confirmarNovaSenha")
            ?.value;

    const mensagem =
        $("mensagemNovaSenha");

    if (mensagem) {
        mensagem.textContent = "";
    }

    if (
        !novaSenha ||
        !confirmarSenha
    ) {
        if (mensagem) {
            mensagem.textContent =
                "Preencha os dois campos.";
        }

        return;
    }

    if (novaSenha.length < 6) {
        if (mensagem) {
            mensagem.textContent =
                "A senha precisa ter pelo menos 6 caracteres.";
        }

        return;
    }

    if (
        novaSenha !==
        confirmarSenha
    ) {
        if (mensagem) {
            mensagem.textContent =
                "As senhas não coincidem.";
        }

        return;
    }

    const {
        error
    } =
        await supabaseClient.auth
            .updateUser({
                password: novaSenha
            });

    if (error) {
        console.error(error);

        if (mensagem) {
            mensagem.textContent =
                "Não foi possível alterar a senha.";
        }

        return;
    }

    if (mensagem) {
        mensagem.textContent =
            "Senha alterada com sucesso.";
    }

    setTimeout(() => {
        mostrar(
            "telaNovaSenha",
            false
        );

        mostrar(
            "telaLogin",
            true
        );
    }, 1200);
}


/* =====================================================
   SESSÃO
===================================================== */

async function verificarSessao() {
    const {
        data,
        error
    } =
        await supabaseClient.auth
            .getSession();

    if (error) {
        console.error(error);
        return;
    }

    usuarioAtual =
        data.session?.user || null;

    if (usuarioAtual) {
        await iniciarAplicativo();
    } else {
        mostrar(
            "app",
            false
        );

        mostrar(
            "telaLogin",
            true
        );

        mostrar(
            "telaCadastro",
            false
        );

        mostrar(
            "telaRecuperacao",
            false
        );

        mostrar(
            "telaNovaSenha",
            false
        );
    }
}


async function sair() {
    const {
        error
    } =
        await supabaseClient.auth
            .signOut();

    if (error) {
        console.error(error);
        return;
    }

    usuarioAtual = null;
    aplicativoCarregado = false;

    tarefasCache = [];
    comunicadosCache = [];
    mensagensComunidadeCache = [];

    if (canalComunidade) {
        try {
            await supabaseClient
                .removeChannel(
                    canalComunidade
                );
        } catch (erro) {
            console.error(erro);
        }

        canalComunidade = null;
    }

    mostrar(
        "app",
        false
    );

    mostrar(
        "telaCadastro",
        false
    );

    mostrar(
        "telaRecuperacao",
        false
    );

    mostrar(
        "telaNovaSenha",
        false
    );

    mostrar(
        "telaLogin",
        true
    );

    if ($("loginSenha")) {
        $("loginSenha").value = "";
    }
}


function configurarAuth() {
    supabaseClient.auth
        .onAuthStateChange(
            async (
                evento,
                sessao
            ) => {

                usuarioAtual =
                    sessao?.user ||
                    null;

                if (
                    evento ===
                        "SIGNED_IN" &&
                    usuarioAtual &&
                    !aplicativoCarregado
                ) {
                    await iniciarAplicativo();
                }

                if (
                    evento ===
                    "PASSWORD_RECOVERY"
                ) {
                    mostrar(
                        "telaLogin",
                        false
                    );

                    mostrar(
                        "telaRecuperacao",
                        false
                    );

                    mostrar(
                        "telaNovaSenha",
                        true
                    );
                }

                if (
                    evento ===
                    "SIGNED_OUT"
                ) {
                    usuarioAtual = null;
                    aplicativoCarregado = false;

                    mostrar(
                        "app",
                        false
                    );

                    mostrar(
                        "telaLogin",
                        true
                    );
                }
            }
        );
}


/* =====================================================
   INICIAR APLICATIVO
===================================================== */

async function iniciarAplicativo() {
    if (!usuarioAtual) {
        return;
    }

    aplicativoCarregado = true;

    mostrar(
        "telaLogin",
        false
    );

    mostrar(
        "telaCadastro",
        false
    );

    mostrar(
        "telaRecuperacao",
        false
    );

    mostrar(
        "telaNovaSenha",
        false
    );

    mostrar(
        "app",
        true
    );

    await Promise.all([
        carregarPerfil(),
        carregarTarefas(),
        carregarComunicados()
    ]);

    carregarMaterias();

    configurarCanalComunidade();

    carregarPreferenciasPerfil();

    renderizarCalendario();

    atualizarInicio();

    abrirTela("inicio");
}


/* =====================================================
   NAVEGAÇÃO
===================================================== */

function abrirTela(nomeTela) {
    document
        .querySelectorAll(".tela")
        .forEach(tela => {
            tela.classList.remove(
                "ativa"
            );
        });

    const telaSelecionada =
        $(`tela-${nomeTela}`) ||
        $(nomeTela);

    if (telaSelecionada) {
        telaSelecionada.classList.add(
            "ativa"
        );
    }

    document
        .querySelectorAll(".menu-item")
        .forEach(item => {

            item.classList.remove(
                "ativo"
            );

            const destino =
                item.dataset.tela ||
                item.getAttribute(
                    "data-tela"
                );

            if (
                destino ===
                nomeTela
            ) {
                item.classList.add(
                    "ativo"
                );
            }
        });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (
        nomeTela ===
        "inicio"
    ) {
        atualizarInicio();
    }

    if (
        nomeTela ===
        "tarefas"
    ) {
        renderizarTarefas();
    }

    if (
        nomeTela ===
        "calendario"
    ) {
        renderizarCalendario();
    }

    if (
        nomeTela ===
        "comunicados"
    ) {
        renderizarComunicados();
    }

    if (
        nomeTela ===
        "comunidade"
    ) {
        voltarMaterias();
    }

    if (
        nomeTela ===
        "perfil"
    ) {
        fecharPerfilOpcao();
        carregarPreferenciasPerfil();
        carregarPerfil();
    }
}


function configurarNavegacao() {
    document
        .querySelectorAll(".menu-item")
        .forEach(item => {

            item.addEventListener(
                "click",
                () => {

                    const destino =
                        item.dataset.tela ||
                        item.getAttribute(
                            "data-tela"
                        );

                    if (destino) {
                        abrirTela(
                            destino
                        );
                    }
                }
            );
        });
}


/* =====================================================
   INÍCIO
===================================================== */

function atualizarInicio() {
    const nome =
        nomeUsuario();

    if ($("saudacaoUsuario")) {
        $("saudacaoUsuario")
            .textContent =
            `Olá, ${nome}`;
    }

    renderizarResumoTarefas();

    renderizarTarefasInicio();

    renderizarComunicadoRecente();
}


function renderizarResumoTarefas() {
    const hoje =
        hojeISO();

    const pendentes =
        tarefasCache.filter(
            tarefa =>
                !tarefa.concluida &&
                (
                    !tarefa.data_entrega ||
                    tarefa.data_entrega >= hoje
                )
        );

    const proximas =
        tarefasCache.filter(
            tarefa => {

                if (
                    tarefa.concluida ||
                    !tarefa.data_entrega
                ) {
                    return false;
                }

                const dias =
                    diasAte(
                        tarefa.data_entrega
                    );

                return (
                    dias !== null &&
                    dias >= 0 &&
                    dias <= 7
                );
            }
        );

    const concluidas =
        tarefasCache.filter(
            tarefa =>
                Boolean(
                    tarefa.concluida
                )
        );

    if ($("numeroPendentes")) {
        $("numeroPendentes")
            .textContent =
            pendentes.length;
    }

    if ($("numeroProximas")) {
        $("numeroProximas")
            .textContent =
            proximas.length;
    }

    if ($("numeroConcluidas")) {
        $("numeroConcluidas")
            .textContent =
            concluidas.length;
    }
}


function renderizarTarefasInicio() {
    const container =
        $("tarefasInicio");

    if (!container) {
        return;
    }

    const tarefas =
        tarefasCache
            .filter(
                tarefa =>
                    !tarefa.concluida
            )
            .sort(
                (a, b) =>
                    String(
                        a.data_entrega ||
                        ""
                    ).localeCompare(
                        String(
                            b.data_entrega ||
                            ""
                        )
                    )
            )
            .slice(0, 3);

    if (!tarefas.length) {
        container.innerHTML = `
            <div class="estado-vazio">
                <p>
                    Você não tem tarefas pendentes.
                </p>
            </div>
        `;

        return;
    }

    container.innerHTML =
        tarefas.map(
            tarefa => `
                <div class="item-tarefa-inicio">

                    <div>

                        <strong>
                            ${escaparHTML(
                                tarefa.titulo ||
                                "Tarefa"
                            )}
                        </strong>

                        ${
                            tarefa.data_entrega
                                ? `
                                    <small>
                                        Entrega:
                                        ${textoData(
                                            tarefa.data_entrega
                                        )}
                                    </small>
                                `
                                : ""
                        }

                    </div>

                    <button
                        type="button"
                        onclick="alternarTarefa(${tarefa.id})"
                        aria-label="Concluir tarefa">

                        ✓

                    </button>

                </div>
            `
        ).join("");
}


function abrirNotificacoes() {
    const pendentes =
        tarefasCache.filter(
            tarefa =>
                !tarefa.concluida
        );

    const comunicados =
        comunicadosCache.filter(
            comunicado =>
                diasAte(
                    comunicado.prazo
                ) !== null &&
                diasAte(
                    comunicado.prazo
                ) >= 0
        );

    if (
        !pendentes.length &&
        !comunicados.length
    ) {
        alert(
            "Você não tem novas notificações."
        );

        return;
    }

    let mensagem =
        "Você tem:\n\n";

    if (pendentes.length) {
        mensagem +=
            `${pendentes.length} tarefa(s) pendente(s).\n`;
    }

    if (comunicados.length) {
        mensagem +=
            `${comunicados.length} comunicado(s) com data futura.`;
    }

    alert(mensagem);
}


function configurarAtalhosInicio() {
    document
        .querySelectorAll(
            "[data-abrir-tela]"
        )
        .forEach(botao => {

            botao.addEventListener(
                "click",
                () => {

                    const tela =
                        botao.dataset
                            .abrirTela;

                    if (tela) {
                        abrirTela(
                            tela
                        );
                    }
                }
            );
        });
}


/* =====================================================
   TAREFAS
===================================================== */

async function carregarTarefas() {
    if (!usuarioAtual) {
        return;
    }

    const {
        data,
        error
    } =
        await supabaseClient
            .from("tarefas")
            .select("*")
            .eq(
                "user_id",
                usuarioAtual.id
            )
            .order(
                "data_entrega",
                {
                    ascending: true
                }
            );

    if (error) {
        console.error(
            "Erro ao carregar tarefas:",
            error
        );

        tarefasCache = [];

        return;
    }

    tarefasCache =
        data || [];

    renderizarTarefas();

    renderizarResumoTarefas();

    renderizarTarefasInicio();

    renderizarCalendario();
}


function renderizarTarefas() {
    const container =
        $("listaTarefas");

    if (!container) {
        return;
    }

    let tarefas =
        [...tarefasCache];

    if (
        filtroAtual ===
        "pendentes"
    ) {
        tarefas =
            tarefas.filter(
                tarefa =>
                    !tarefa.concluida
            );
    }

    if (
        filtroAtual ===
        "proximas"
    ) {
        tarefas =
            tarefas.filter(
                tarefa => {

                    if (
                        tarefa.concluida ||
                        !tarefa.data_entrega
                    ) {
                        return false;
                    }

                    const dias =
                        diasAte(
                            tarefa.data_entrega
                        );

                    return (
                        dias !== null &&
                        dias >= 0 &&
                        dias <= 7
                    );
                }
            );
    }

    if (
        filtroAtual ===
        "concluidas"
    ) {
        tarefas =
            tarefas.filter(
                tarefa =>
                    Boolean(
                        tarefa.concluida
                    )
            );
    }

    if (!tarefas.length) {
        container.innerHTML = `
            <div class="estado-vazio">
                <p>
                    Nenhuma tarefa encontrada.
                </p>
            </div>
        `;

        return;
    }

    container.innerHTML =
        tarefas.map(
            tarefa => `
                <article
                    class="
                        item-tarefa
                        ${
                            tarefa.concluida
                                ? "concluida"
                                : ""
                        }
                    ">

                    <div class="check-tarefa">

                        <button
                            type="button"
                            onclick="alternarTarefa(${tarefa.id})"
                            aria-label="${
                                tarefa.concluida
                                    ? "Marcar como pendente"
                                    : "Concluir tarefa"
                            }">

                            ${
                                tarefa.concluida
                                    ? "✓"
                                    : ""
                            }

                        </button>

                    </div>

                    <div class="dados-tarefa">

                        <strong>
                            ${escaparHTML(
                                tarefa.titulo ||
                                "Tarefa"
                            )}
                        </strong>

                        ${
                            tarefa.descricao
                                ? `
                                    <p>
                                        ${escaparHTML(
                                            tarefa.descricao
                                        )}
                                    </p>
                                `
                                : ""
                        }

                        ${
                            tarefa.data_entrega
                                ? `
                                    <small>
                                        Entrega:
                                        ${textoData(
                                            tarefa.data_entrega
                                        )}
                                    </small>
                                `
                                : ""
                        }

                    </div>

                    <button
                        type="button"
                        class="botao-excluir"
                        onclick="excluirTarefa(${tarefa.id})"
                        aria-label="Excluir tarefa">

                        ×

                    </button>

                </article>
            `
        ).join("");
}


function configurarFiltros() {
    document
        .querySelectorAll(
            ".filtro-tarefa"
        )
        .forEach(botao => {

            botao.addEventListener(
                "click",
                () => {

                    document
                        .querySelectorAll(
                            ".filtro-tarefa"
                        )
                        .forEach(item =>
                            item.classList
                                .remove(
                                    "ativo"
                                )
                        );

                    botao.classList.add(
                        "ativo"
                    );

                    filtroAtual =
                        botao.dataset
                            .filtro ||
                        "pendentes";

                    renderizarTarefas();
                }
            );
        });
}


async function alternarTarefa(id) {
    const tarefa =
        tarefasCache.find(
            item =>
                String(item.id) ===
                String(id)
        );

    if (
        !tarefa ||
        !usuarioAtual
    ) {
        return;
    }

    const novaSituacao =
        !Boolean(
            tarefa.concluida
        );

    const {
        error
    } =
        await supabaseClient
            .from("tarefas")
            .update({
                concluida:
                    novaSituacao
            })
            .eq("id", id)
            .eq(
                "user_id",
                usuarioAtual.id
            );

    if (error) {
        console.error(
            "Erro ao atualizar tarefa:",
            error
        );

        alert(
            "Não foi possível atualizar a tarefa."
        );

        return;
    }

    tarefa.concluida =
        novaSituacao;

    renderizarTarefas();

    renderizarResumoTarefas();

    renderizarTarefasInicio();

    renderizarCalendario();
}


async function excluirTarefa(id) {
    if (!usuarioAtual) {
        return;
    }

    const confirmar =
        confirm(
            "Deseja realmente excluir esta tarefa?"
        );

    if (!confirmar) {
        return;
    }

    const {
        error
    } =
        await supabaseClient
            .from("tarefas")
            .delete()
            .eq("id", id)
            .eq(
                "user_id",
                usuarioAtual.id
            );

    if (error) {
        console.error(
            "Erro ao excluir tarefa:",
            error
        );

        alert(
            "Não foi possível excluir a tarefa."
        );

        return;
    }

    tarefasCache =
        tarefasCache.filter(
            tarefa =>
                String(tarefa.id) !==
                String(id)
        );

    renderizarTarefas();

    renderizarResumoTarefas();

    renderizarTarefasInicio();

    renderizarCalendario();
}


function abrirAdicionarTarefa() {
    const modal =
        $("modalAdicionar");

    if (!modal) {
        return;
    }

    modal.style.display =
        "flex";

    const titulo =
        $("tituloTarefa");

    const descricao =
        $("descricaoTarefa");

    const prazo =
        $("prazoTarefa");

    if (titulo) {
        titulo.value = "";
    }

    if (descricao) {
        descricao.value = "";
    }

    if (prazo) {
        prazo.value = "";
    }
}
function renderizarComunicadoRecente() {
    const container =
        $("comunicadoRecente");

    if (!container) return;

    if (!comunicadosCache.length) {
        container.innerHTML = `
            <div class="estado-vazio">
                <p>Nenhum comunicado recente.</p>
            </div>
        `;
        return;
    }

    const comunicado =
        [...comunicadosCache]
            .sort((a, b) =>
                String(a.prazo || "")
                    .localeCompare(
                        String(b.prazo || "")
                    )
            )[0];

    container.innerHTML = `
        <article class="card-comunicado-recente">

            <div>
                <span class="etiqueta-comunicado">
                    Comunicado
                </span>

                <h3>
                    ${escaparHTML(comunicado.titulo)}
                </h3>

                <p>
                    ${escaparHTML(comunicado.explicacao)}
                </p>

                <small>
                    Data importante:
                    ${textoData(comunicado.prazo)}
                </small>
            </div>

        </article>
    `;
}

function configurarModalComunicado() {
    const modal = $("modalComunicado");

    if (!modal) return;

    modal.addEventListener("click", evento => {
        if (evento.target === modal) {
            fecharFormularioComunicado();
        }
    });
}

function configurarModalTarefa() {
    const modal = $("modalAdicionar");

    if (!modal) return;

    modal.addEventListener("click", evento => {
        if (evento.target === modal) {
            fecharAdicionarTarefa();
        }
    });
}

function configurarBotoesCalendario() {
    const anterior = $("mesAnterior");
    const proximo = $("proximoMes");
    const hoje = $("irParaHoje");

    if (anterior) {
        anterior.addEventListener(
            "click",
            mesAnterior
        );
    }

    if (proximo) {
        proximo.addEventListener(
            "click",
            proximoMes
        );
    }

    if (hoje) {
        hoje.addEventListener(
            "click",
            irParaHoje
        );
    }
}

function fecharAdicionarTarefa() {
    const modal = $("modalAdicionar");

    if (modal) {
        modal.style.display = "none";
    }
}

async function salvarTarefa() {
    if (!usuarioAtual) return;

    const titulo = $("tituloTarefa")?.value.trim();

    const descricao =
        $("descricaoTarefa")?.value.trim() || "";

    const prazo =
        $("prazoTarefa")?.value || null;

    if (!titulo) {
        alert("Digite o título da tarefa.");
        return;
    }

    const tarefa = {
        user_id: usuarioAtual.id,
        titulo,
        descricao,
        data_entrega: prazo,
        concluida: false
    };

    const { data, error } =
        await supabaseClient
            .from("tarefas")
            .insert(tarefa)
            .select()
            .single();

    if (error) {
        console.error(
            "Erro ao salvar tarefa:",
            error
        );

        alert(
            "Não foi possível salvar a tarefa."
        );

        return;
    }

    tarefasCache.push(data);

    tarefasCache.sort((a, b) =>
        String(a.data_entrega || "")
            .localeCompare(
                String(b.data_entrega || "")
            )
    );

    fecharAdicionarTarefa();

    renderizarTarefas();
    renderizarResumoTarefas();
    renderizarTarefasInicio();
    renderizarCalendario();
}


function selecionarDataCalendario(iso) {
    const partes = iso.split("-");

    if (partes.length !== 3) return;

    dataSelecionada = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        Number(partes[2])
    );

    renderizarCalendario();
}


function renderizarCalendario() {
    const grade = $("numerosCalendario");
    const titulo = $("mesAno");

    if (!grade || !titulo) return;

    const ano =
        dataSelecionada.getFullYear();

    const mes =
        dataSelecionada.getMonth();

    titulo.textContent =
        `${nomesMeses[mes]} ${ano}`;

    const primeiroDia =
        new Date(ano, mes, 1);

    const ultimoDia =
        new Date(ano, mes + 1, 0);

    const primeiroDiaSemana =
        $("inicioSemanaCalendario")?.value === "0"
            ? 0
            : 1;

    const inicio =
        (primeiroDia.getDay() - primeiroDiaSemana + 7) % 7;

    atualizarDiasSemanaCalendario(primeiroDiaSemana);

    const hoje = new Date();

    hoje.setHours(
        0,
        0,
        0,
        0
    );

    grade.innerHTML = "";

    for (let i = 0; i < inicio; i++) {
        grade.innerHTML += `
            <span class="dia-vazio"></span>
        `;
    }

    for (
        let dia = 1;
        dia <= ultimoDia.getDate();
        dia++
    ) {
        const data =
            new Date(ano, mes, dia);

        const iso = dataISO(data);

        const ehHoje =
            dataISO(hoje) === iso;

        const selecionado =
            dataISO(dataSelecionada) === iso;

        const temTarefa =
            tarefasCache.some(
                tarefa =>
                    tarefa.data_entrega === iso
            );

        const temComunicado =
            comunicadosCache.some(
                comunicado =>
                    comunicado.prazo === iso
            );

        const temEvento =
            temTarefa || temComunicado;

        grade.innerHTML += `
            <button
                type="button"
                class="dia-calendario
                    ${ehHoje ? "hoje" : ""}
                    ${selecionado ? "selecionado" : ""}"
                onclick="selecionarDataCalendario('${iso}')">

                <span>${dia}</span>

                ${
                    temEvento
                        ? `<small class="ponto-evento"></small>`
                        : ""
                }

            </button>
        `;
    }

    mostrarEventosDoDia();
}


function mostrarEventosDoDia() {
    const container =
        $("eventosDoDia");

    if (!container) return;

    const iso =
        dataISO(dataSelecionada);

    const tarefas =
        tarefasCache.filter(
            tarefa =>
                tarefa.data_entrega === iso
        );

    const comunicados =
        comunicadosCache.filter(
            comunicado =>
                comunicado.prazo === iso
        );

    if (
        !tarefas.length &&
        !comunicados.length
    ) {
        container.innerHTML = `
            <div class="estado-vazio">
                <p>Nenhum evento neste dia.</p>
            </div>
        `;

        return;
    }

    const itens = [];

    tarefas.forEach(tarefa => {
        itens.push(`
            <div class="evento-calendario">

                <strong>
                    ${escaparHTML(tarefa.titulo)}
                </strong>

                <small>
                    Tarefa
                </small>

            </div>
        `);
    });

    comunicados.forEach(comunicado => {
        itens.push(`
            <div class="evento-calendario">

                <strong>
                    ${escaparHTML(comunicado.titulo)}
                </strong>

                <small>
                    Comunicado
                </small>

            </div>
        `);
    });

    container.innerHTML =
        itens.join("");
}


function mesAnterior() {
    dataSelecionada.setMonth(
        dataSelecionada.getMonth() - 1
    );

    renderizarCalendario();
}


function proximoMes() {
    dataSelecionada.setMonth(
        dataSelecionada.getMonth() + 1
    );

    renderizarCalendario();
}


function irParaHoje() {
    dataSelecionada = new Date();

    renderizarCalendario();
}


function configurarCalendario() {
    renderizarCalendario();
}


/* =====================================================
   COMUNICADOS
===================================================== */

async function carregarComunicados() {
    if (!usuarioAtual) return;

    const {
        data,
        error
    } =
        await supabaseClient
            .from("comunicados")
            .select("*")
            .eq(
                "user_id",
                usuarioAtual.id
            )
            .order(
                "prazo",
                {
                    ascending: true
                }
            );

    if (error) {
        console.error(
            "Erro ao carregar comunicados:",
            error
        );

        comunicadosCache = [];

        return;
    }

    comunicadosCache =
        data || [];

    renderizarComunicados();

    renderizarComunicadoRecente();

    renderizarCalendario();
}


function renderizarComunicados() {
    const container =
        $("listaComunicados");

    if (!container) return;

    if (!comunicadosCache.length) {
        container.innerHTML = `
            <div class="estado-vazio">
                <p>Nenhum comunicado cadastrado.</p>
            </div>
        `;

        return;
    }

    const comunicados =
        [...comunicadosCache]
            .sort((a, b) =>
                String(a.prazo || "")
                    .localeCompare(
                        String(b.prazo || "")
                    )
            );

    container.innerHTML =
        comunicados.map(
            comunicado => `
                <article class="item-comunicado">

                    <div class="dados-comunicado">

                        <strong>
                            ${escaparHTML(
                                comunicado.titulo
                            )}
                        </strong>

                        <small>
                            Data importante:
                            ${textoData(
                                comunicado.prazo
                            )}
                        </small>

                        <p>
                            ${escaparHTML(
                                comunicado.explicacao
                            )}
                        </p>

                    </div>

                    <button
                        type="button"
                        class="botao-excluir"
                        onclick="excluirComunicado(${comunicado.id})"
                        aria-label="Excluir comunicado">

                        ×

                    </button>

                </article>
            `
        ).join("");
}


function abrirAdicionarComunicado() {
    abrirFormularioComunicado();
}


function abrirFormularioComunicado() {
    const modal =
        $("modalComunicado");

    if (!modal) return;

    modal.style.display =
        "flex";

    if ($("tituloComunicado")) {
        $("tituloComunicado").value = "";
    }

    if ($("prazoComunicado")) {
        $("prazoComunicado").value = "";
    }

    if ($("explicacaoComunicado")) {
        $("explicacaoComunicado").value = "";
    }

    const status = $("statusAnaliseComunicado");

    if (status) {
        status.textContent = "";
    }

    limparPreviewComunicado();
}


function fecharFormularioComunicado() {
    const modal =
        $("modalComunicado");

    if (modal) {
        modal.style.display =
            "none";
    }

    limparPreviewComunicado();
}


function limparPreviewComunicado() {
    const preview =
        $("previewComunicado");

    if (urlPreviewComunicado) {
        URL.revokeObjectURL(urlPreviewComunicado);
        urlPreviewComunicado = null;
    }

    if (preview) {
        preview.innerHTML = "";
        preview.style.display =
            "none";
    }

    const input =
        $("inputImagemComunicado");

    if (input) {
        input.value = "";
    }
}


function mostrarPreviewComunicado(arquivo) {
    const preview =
        $("previewComunicado");

    if (!preview || !arquivo) return;

    if (
        !arquivo.type.startsWith(
            "image/"
        )
    ) {
        preview.innerHTML = `
            <p>
                O arquivo selecionado não é uma imagem.
            </p>
        `;

        preview.style.display = "";
        return;
    }

    if (urlPreviewComunicado) {
        URL.revokeObjectURL(urlPreviewComunicado);
    }

    const url =
        URL.createObjectURL(arquivo);
    urlPreviewComunicado = url;

    preview.innerHTML = `
        <div class="preview-arquivo">

            <img
                src="${url}"
                alt="Prévia do comunicado">

            <div>

                <strong>
                    ${escaparHTML(
                        arquivo.name
                    )}
                </strong>

                <button
                    type="button"
                    onclick="limparPreviewComunicado()">

                    Remover

                </button>

            </div>

        </div>
    `;

    preview.style.display =
        "";
}


function configurarInputComunicado() {
    const input =
        $("inputImagemComunicado");

    if (!input) return;

    input.addEventListener(
        "change",
        evento => {

            const arquivo =
                evento.target.files?.[0];

            if (!arquivo) {
                limparPreviewComunicado();
                return;
            }

            const status = $("statusAnaliseComunicado");

            if (!arquivo.type.startsWith("image/")) {
                limparPreviewComunicado();

                if (status) {
                    status.textContent =
                        "Escolha um arquivo de imagem para analisar o comunicado.";
                }

                return;
            }

            if (status) {
                status.textContent = "";
            }

            mostrarPreviewComunicado(
                arquivo
            );

            analisarComunicadoComIA();
        }
    );
}

function normalizarDataExtraidaComunicado(valor) {
    const data =
        String(valor || "").trim();

    const iso =
        data.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    const brasileira =
        data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    const partes = iso
        ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
        : brasileira
            ? [Number(brasileira[3]), Number(brasileira[2]), Number(brasileira[1])]
            : null;

    if (!partes) return "";

    const [ano, mes, dia] = partes;
    const dataVerificada = new Date(Date.UTC(ano, mes - 1, dia));

    if (
        dataVerificada.getUTCFullYear() !== ano ||
        dataVerificada.getUTCMonth() !== mes - 1 ||
        dataVerificada.getUTCDate() !== dia
    ) {
        return "";
    }

    return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}


async function analisarComunicadoComIA() {
    if (analisandoComunicado) return;

    const arquivo =
        $("inputImagemComunicado")?.files?.[0];
    const status =
        $("statusAnaliseComunicado");
    const input =
        $("inputImagemComunicado");

    if (!arquivo || !arquivo.type.startsWith("image/")) {
        if (status) {
            status.textContent =
                "Escolha primeiro uma foto do comunicado.";
        }
        return;
    }

    if (arquivo.size > 12 * 1024 * 1024) {
        if (status) {
            status.textContent =
                "A foto precisa ter no máximo 12 MB.";
        }
        return;
    }

    if (!window.ENTENDE_AI_ENDPOINT) {
        if (status) {
            status.textContent =
                "O preenchimento automático não está disponível no momento. Você pode preencher os campos manualmente.";
        }
        return;
    }

    analisandoComunicado = true;

    if (input) {
        input.disabled = true;
    }

    if (status) {
        status.textContent =
            "Lendo a foto e preenchendo os dados do comunicado...";
    }

    try {
        const resultado =
            await chamarIA(
                "Leia a imagem anexada como um comunicado escolar. Extraia o título/assunto, a data ou prazo mais importante no formato YYYY-MM-DD e explique em português simples o que o estudante precisa fazer, levar ou apresentar. Dê atenção a rematrícula, matrícula, feriados, reuniões e documentos. Não invente informações que não estejam legíveis; se não houver data explícita, retorne prazo vazio. Responda como JSON com os campos tipo (\"comunicado\"), titulo, prazo, explicacao e resposta. Em explicacao, inclua os detalhes e itens solicitados.",
                arquivo
            );

        if (
            !resultado ||
            typeof resultado !== "object" ||
            resultado.tipo !== "comunicado"
        ) {
            if (status) {
                status.textContent =
                    resultado?.resposta ||
                    "Não foi possível identificar os dados do comunicado. Tente enviar uma foto mais nítida ou preencha os campos manualmente.";
            }
            return;
        }

        const titulo =
            String(resultado.titulo || "").trim();
        const explicacao =
            String(resultado.explicacao || resultado.resposta || "").trim();
        const prazo =
            normalizarDataExtraidaComunicado(resultado.prazo);

        if ($("tituloComunicado")) {
            $("tituloComunicado").value = titulo;
        }

        if ($("prazoComunicado")) {
            $("prazoComunicado").value = prazo;
        }

        if ($("explicacaoComunicado")) {
            $("explicacaoComunicado").value = explicacao;
        }

        if (status) {
            status.textContent =
                titulo && explicacao && prazo
                    ? "Os campos foram preenchidos. Confira as informações, ajuste se necessário ou continue editando manualmente antes de salvar."
                    : "Preenchi o que consegui identificar. Confira e complete os campos que ficaram faltando manualmente.";
        }
    } catch (erro) {
        console.error(
            "Erro ao analisar a foto do comunicado:",
            erro
        );

        if (status) {
            status.textContent =
                "Não foi possível preencher os dados a partir da foto. Tente novamente ou preencha os campos manualmente.";
        }
    } finally {
        analisandoComunicado = false;

        if (input) {
            input.disabled = false;
        }
    }
}


async function salvarComunicado() {
    if (!usuarioAtual) return;

    const titulo =
        $("tituloComunicado")
            ?.value.trim();

    const prazo =
        $("prazoComunicado")
            ?.value;

    const explicacao =
        $("explicacaoComunicado")
            ?.value.trim();

    if (
        !titulo ||
        !prazo ||
        !explicacao
    ) {
        alert(
            "Preencha título, data principal e explicação."
        );

        return;
    }

    const novoComunicado = {
        user_id:
            usuarioAtual.id,

        titulo,

        prazo,

        explicacao
    };

    const {
        data,
        error
    } =
        await supabaseClient
            .from("comunicados")
            .insert(
                novoComunicado
            )
            .select()
            .single();

    if (error) {
        console.error(
            "Erro ao salvar comunicado:",
            error
        );

        alert(
            "Não foi possível salvar o comunicado."
        );

        return;
    }

    comunicadosCache.push(data);

    comunicadosCache.sort(
        (a, b) =>
            String(
                a.prazo || ""
            ).localeCompare(
                String(
                    b.prazo || ""
                )
            )
    );

    fecharFormularioComunicado();

    renderizarComunicados();

    renderizarComunicadoRecente();

    renderizarCalendario();

    atualizarInicio();
}


async function excluirComunicado(id) {
    if (!usuarioAtual) return;

    const confirmar =
        confirm(
            "Deseja realmente excluir este comunicado?"
        );

    if (!confirmar) return;

    const {
        error
    } =
        await supabaseClient
            .from("comunicados")
            .delete()
            .eq("id", id)
            .eq(
                "user_id",
                usuarioAtual.id
            );

    if (error) {
        console.error(
            "Erro ao excluir comunicado:",
            error
        );

        alert(
            "Não foi possível excluir o comunicado."
        );

        return;
    }

    comunicadosCache =
        comunicadosCache.filter(
            comunicado =>
                String(
                    comunicado.id
                ) !==
                String(id)
        );

    renderizarComunicados();

    renderizarComunicadoRecente();

    renderizarCalendario();

    atualizarInicio();
}


/* =====================================================
   COMUNIDADE
===================================================== */

function chaveMateriasPersonalizadas() {
    return `${chavePreferenciasApp}${usuarioAtual.id}:materiasPersonalizadas`;
}


function carregarMateriasPersonalizadas() {
    if (!usuarioAtual) return [];

    try {
        const dados = localStorage.getItem(
            chaveMateriasPersonalizadas()
        );

        if (!dados) return [];

        const materias = JSON.parse(dados);

        if (!Array.isArray(materias)) {
            throw new Error(
                "A lista de matérias salvas não é válida."
            );
        }

        return materias.filter(
            materia =>
                materia &&
                typeof materia.codigo === "string" &&
                materia.codigo.startsWith(
                    `pessoal_${usuarioAtual.id}_`
                ) &&
                typeof materia.nome === "string"
        );
    } catch (erro) {
        console.error(
            "Não foi possível carregar as matérias pessoais:",
            erro
        );

        const status =
            $("statusMateriaPersonalizada");

        if (status) {
            status.textContent =
                "Não foi possível carregar suas matérias salvas neste dispositivo.";
        }

        return [];
    }
}


function criarCartaoMateria(codigo, nome, icone, pessoal = false) {
    const iconePadrao = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/>
            <path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/>
            <path d="M8 7h8M8 10h6"/>
        </svg>
    `;

    return `
        <button
            type="button"
            class="materia${pessoal ? " materia-pessoal" : ""}"
            data-materia="${escaparHTML(codigo)}">

            <span class="materia-icone">
                ${icone || iconePadrao}
            </span>

            <span class="materia-texto">
                <strong>${escaparHTML(nome)}</strong>
                <small>
                    ${pessoal ? "Matéria pessoal · só você" : "Bate-papo compartilhado"}
                </small>
            </span>

            <svg
                class="materia-seta"
                viewBox="0 0 24 24"
                aria-hidden="true">
                <path d="m9 18 6-6-6-6"/>
            </svg>
        </button>
    `;
}


async function carregarMaterias() {
    const container =
        $("materiasGrid");

    if (!container) return;

    const materiasOficiais =
        Object.entries(nomesMaterias).map(
            ([codigo, nome]) =>
                criarCartaoMateria(
                    codigo,
                    nome,
                    iconesMaterias[codigo]
                )
        );

    const materiasPessoais =
        carregarMateriasPersonalizadas().map(
            materia =>
                criarCartaoMateria(
                    materia.codigo,
                    materia.nome,
                    "",
                    true
                )
        );

    container.innerHTML =
        [...materiasOficiais, ...materiasPessoais]
            .join("");
}


function configurarMateriasPersonalizadas() {
    const formulario =
        $("formularioMateria");

    const botaoAbrir =
        $("abrirFormularioMateria");

    const campo =
        $("nomeMateriaPersonalizada");

    const status =
        $("statusMateriaPersonalizada");

    if (!formulario || !botaoAbrir || !campo) {
        return;
    }

    botaoAbrir.addEventListener("click", () => {
        formulario.hidden = !formulario.hidden;
        botaoAbrir.setAttribute(
            "aria-expanded",
            String(!formulario.hidden)
        );

        if (!formulario.hidden) {
            campo.focus();
        }
    });

    $("cancelarMateriaPersonalizada")
        ?.addEventListener("click", () => {
            formulario.hidden = true;
            botaoAbrir.setAttribute(
                "aria-expanded",
                "false"
            );
            campo.value = "";

            if (status) {
                status.textContent = "";
            }
        });

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        if (!usuarioAtual) {
            if (status) {
                status.textContent =
                    "Entre na sua conta para adicionar matérias pessoais.";
            }

            return;
        }

        const nome =
            campo.value.trim().replace(/\s+/g, " ");

        if (!nome) {
            if (status) {
                status.textContent =
                    "Digite o nome da matéria.";
            }

            campo.focus();
            return;
        }

        const nomeNormalizado =
            nome.toLocaleLowerCase("pt-BR");

        const nomeOficial =
            Object.values(nomesMaterias).some(
                materia =>
                    materia.toLocaleLowerCase("pt-BR") ===
                    nomeNormalizado
            );

        const materiasPersonalizadas =
            carregarMateriasPersonalizadas();

        const nomeDuplicado =
            materiasPersonalizadas.some(
                materia =>
                    materia.nome.toLocaleLowerCase("pt-BR") ===
                    nomeNormalizado
            );

        if (nomeOficial || nomeDuplicado) {
            if (status) {
                status.textContent =
                    "Essa matéria já está na sua lista.";
            }

            campo.focus();
            return;
        }

        const slug = nome
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "");

        if (!slug) {
            if (status) {
                status.textContent =
                    "Use letras ou números no nome da matéria.";
            }

            campo.focus();
            return;
        }

        const materia = {
            codigo: `pessoal_${usuarioAtual.id}_${slug}`,
            nome
        };

        materiasPersonalizadas.push(materia);

        try {
            localStorage.setItem(
                chaveMateriasPersonalizadas(),
                JSON.stringify(materiasPersonalizadas)
            );
        } catch (erro) {
            console.error(
                "Não foi possível salvar a matéria pessoal:",
                erro
            );

            if (status) {
                status.textContent =
                    "Não foi possível salvar. Verifique o espaço disponível neste navegador.";
            }

            return;
        }

        campo.value = "";
        formulario.hidden = true;
        botaoAbrir.setAttribute(
            "aria-expanded",
            "false"
        );

        if (status) {
            status.textContent =
                "Matéria pessoal adicionada. Ela aparece somente na sua conta.";
        }

        carregarMaterias();
    });
}


function abrirComunidade(
    materia = "fisica"
) {
    materiaAtual =
        materia;

    const tela =
        $("tela-comunidade");

    const materiasArea =
        $("materiasArea");

    const chat =
        $("chatComunidade");

    if (tela) {
        tela.classList.add(
            "ativa"
        );
    }

    if (materiasArea) {
        materiasArea.style.display =
            "none";
    }

    if (chat) {
        chat.style.display =
            "block";
    }

    fecharAnexos();

    const iconeMateria =
        $("iconeMateriaChat");

    if (iconeMateria) {
        iconeMateria.innerHTML =
            iconesMaterias[materia] ||
            `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg>`;
    }

    if ($("tituloMateria")) {
        $("tituloMateria")
            .textContent =
            nomesMaterias[materia] ||
            carregarMateriasPersonalizadas().find(
                item => item.codigo === materia
            )?.nome ||
            materia;
    }

    carregarMensagensComunidade();
}


function voltarMaterias() {
    const materiasArea =
        $("materiasArea");

    const chat =
        $("chatComunidade");

    if (chat) {
        chat.style.display =
            "none";
    }

    if (materiasArea) {
        materiasArea.style.display =
            "block";
    }

    carregarMaterias();
}


async function carregarMensagensComunidade() {
    if (!usuarioAtual) return;

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "mensagens_comunidade"
            )
            .select("*")
            .eq(
                "materia",
                materiaAtual
            )
            .order(
                "criado_em",
                {
                    ascending: true
                }
            );

    if (error) {
        console.error(
            "Erro ao carregar mensagens:",
            error
        );

        mensagensComunidadeCache =
            [];

        renderizarMensagensComunidade();

        return;
    }

    mensagensComunidadeCache =
        data || [];

    renderizarMensagensComunidade();
}


function renderizarMensagensComunidade() {
    const container =
        $("listaMensagens");

    if (!container) return;

    if (
        !mensagensComunidadeCache.length
    ) {
        container.innerHTML = `
            <div class="estado-vazio">

                <p>
                    Ainda não há mensagens nesta matéria.
                </p>

            </div>
        `;

        return;
    }

    let fotoPerfil = "";

    if (usuarioAtual) {
        try {
            fotoPerfil =
                localStorage.getItem(
                    chavePreferenciaPerfil("fotoPerfil")
                ) || "";
        } catch (erro) {
            console.error(
                "Não foi possível carregar a foto de perfil para o chat:",
                erro
            );
        }
    }

    const fotoPerfilValida =
        /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/i
            .test(fotoPerfil);

    container.innerHTML =
        mensagensComunidadeCache
            .map(mensagem => {
                const ehMinha =
                    mensagem.user_id === usuarioAtual?.id;
                const nome =
                    String(mensagem.nome_usuario || "Estudante").trim();
                const mensagemOriginal =
                    String(mensagem.mensagem || "");
                const imagemAnexada =
                    mensagemOriginal.match(
                        /\[\[EA_IMAGEM:(data:image\/jpeg;base64,[A-Za-z0-9+/]+=*)\]\]/
                    )?.[1] || "";
                const texto =
                    mensagemOriginal
                        .replace(
                            /\[\[EA_IMAGEM:data:image\/jpeg;base64,[A-Za-z0-9+/]+=*\]\]/,
                            ""
                        )
                        .trim();
                const avatar =
                    ehMinha && fotoPerfilValida
                        ? `<img src="${fotoPerfil}" alt="">`
                        : `<span>${escaparHTML(
                            nome.charAt(0).toLocaleUpperCase("pt-BR") || "E"
                        )}</span>`;

                return `
                    <div class="mensagem-linha${ehMinha ? " minha-mensagem" : ""}">
                        <div class="avatar-mensagem" aria-hidden="true">
                            ${avatar}
                        </div>
                        <div class="mensagem-comunidade${ehMinha ? " minha-mensagem" : ""}">
                            <strong>${escaparHTML(nome)}</strong>
                            ${texto ? `<p>${escaparHTML(texto)}</p>` : ""}
                            ${imagemAnexada
                                ? `<img class="mensagem-imagem" src="${imagemAnexada}" alt="Imagem enviada por ${escaparHTML(nome)}">`
                                : ""}
                        </div>
                    </div>
                `;
            })
            .join("");

    container.scrollTop =
        container.scrollHeight;
}


async function enviarMensagem() {
    if (!usuarioAtual) return;

    const input =
        $("mensagem");

    if (!input) return;

    const texto =
        input.value.trim();

    if (
        !texto &&
        !anexoComunidade
    ) {
        return;
    }

    let mensagemFinal =
        texto;

    if (anexoComunidade) {
        if (mensagemFinal) {
            mensagemFinal +=
                "\n\n";
        }

        mensagemFinal += imagemAnexoComunidade
            ? `[[EA_IMAGEM:${imagemAnexoComunidade}]]`
            : `[Arquivo selecionado: ${anexoComunidade.name}]`;
    }

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "mensagens_comunidade"
            )
            .insert({
                user_id:
                    usuarioAtual.id,

                nome_usuario:
                    nomeUsuario(),

                materia:
                    materiaAtual,

                mensagem:
                    mensagemFinal
            })
            .select()
            .single();

    if (error) {
        console.error(
            "Erro ao enviar mensagem:",
            error
        );

        alert(
            "Não foi possível enviar a mensagem."
        );

        return;
    }

    mensagensComunidadeCache.push(
        data
    );

    input.value = "";

    limparAnexoComunidade();

    renderizarMensagensComunidade();
}


function configurarCanalComunidade() {
    if (!usuarioAtual) return;

    if (canalComunidade) {
        supabaseClient.removeChannel(
            canalComunidade
        );
    }

    canalComunidade =
        supabaseClient
            .channel(
                "comunidade-global"
            )
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "mensagens_comunidade"
                },
                payload => {

                    const mensagem =
                        payload.new;

                    if (
                        mensagem.materia !==
                        materiaAtual
                    ) {
                        return;
                    }

                    const existe =
                        mensagensComunidadeCache
                            .some(
                                item =>
                                    item.id ===
                                    mensagem.id
                            );

                    if (!existe) {
                        mensagensComunidadeCache.push(
                            mensagem
                        );

                        renderizarMensagensComunidade();
                    }
                }
            )
            .subscribe();
}
/* =====================================================
   ANEXOS DA COMUNIDADE
===================================================== */

function abrirAnexos() {
    const menu =
        $("menuAnexos");

    if (!menu) return;

    menu.style.display =
        menu.style.display === "none" ||
        !menu.style.display
            ? "flex"
            : "none";
}


function fecharAnexos() {
    const menu =
        $("menuAnexos");

    if (menu) {
        menu.style.display =
            "none";
    }
}


async function selecionarAnexo(arquivo) {
    if (!arquivo) return;

    if (arquivo.type.startsWith("image/")) {
        if (arquivo.size > 12 * 1024 * 1024) {
            alert("A foto precisa ter no máximo 12 MB.");
            return;
        }

        try {
            imagemAnexoComunidade =
                await comprimirImagemChat(arquivo);
        } catch (erro) {
            console.error(
                "Não foi possível preparar a imagem para o chat:",
                erro
            );
            alert(
                "Não foi possível preparar essa imagem. Tente escolher outra foto."
            );
            return;
        }
    } else {
        imagemAnexoComunidade = "";
    }

    anexoComunidade =
        arquivo;

    mostrarPreviewAnexoComunidade(
        arquivo,
        imagemAnexoComunidade
    );

    fecharAnexos();
}

function comprimirImagemChat(arquivo) {
    return new Promise((resolve, reject) => {
        const url =
            URL.createObjectURL(arquivo);
        const imagem =
            new Image();

        imagem.onload = () => {
            try {
                let escala =
                    Math.min(1, 1280 / Math.max(imagem.width, imagem.height));
                let resultado = "";

                for (let tentativa = 0; tentativa < 6; tentativa++) {
                    const canvas =
                        document.createElement("canvas");

                    canvas.width =
                        Math.max(1, Math.round(imagem.width * escala));
                    canvas.height =
                        Math.max(1, Math.round(imagem.height * escala));

                    const contexto =
                        canvas.getContext("2d");

                    if (!contexto) {
                        throw new Error(
                            "Não foi possível preparar a imagem."
                        );
                    }

                    contexto.drawImage(
                        imagem,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    const qualidade =
                        [0.82, 0.74, 0.66, 0.58, 0.5, 0.42][tentativa];

                    resultado =
                        canvas.toDataURL("image/jpeg", qualidade);

                    if (resultado.length <= 400_000) {
                        break;
                    }

                    escala *= 0.8;
                }

                URL.revokeObjectURL(url);

                if (resultado.length > 400_000) {
                    reject(
                        new Error(
                            "A imagem continua muito grande após a compressão."
                        )
                    );
                    return;
                }

                resolve(resultado);
            } catch (erro) {
                URL.revokeObjectURL(url);
                reject(erro);
            }
        };

        imagem.onerror = () => {
            URL.revokeObjectURL(url);
            reject(
                new Error("O navegador não conseguiu abrir a imagem.")
            );
        };

        imagem.src = url;
    });
}


function mostrarPreviewAnexoComunidade(
    arquivo,
    imagemBase64 = ""
) {
    const preview =
        $("previewComunidade");

    if (!preview) return;

    if (imagemBase64) {
        preview.innerHTML = `
            <div class="preview-anexo-conteudo">
                <img
                    src="${imagemBase64}"
                    alt="Imagem selecionada">

                <div class="preview-anexo-info">
                    <strong>${escaparHTML(arquivo.name)}</strong>
                    <button
                        type="button"
                        onclick="limparAnexoComunidade()">Remover</button>
                </div>
            </div>
        `;
    } else {
        preview.innerHTML = `
            <div class="preview-anexo-conteudo">
                <div class="preview-arquivo-icone" aria-hidden="true">📎</div>
                <div class="preview-anexo-info">
                    <strong>${escaparHTML(arquivo.name)}</strong>
                    <button
                        type="button"
                        onclick="limparAnexoComunidade()">Remover</button>
                </div>
            </div>
        `;
    }

    preview.style.display =
        "";
}


function limparAnexoComunidade() {
    anexoComunidade =
        null;
    imagemAnexoComunidade = "";

    const preview =
        $("previewComunidade");

    if (preview) {
        preview.innerHTML = "";
        preview.style.display =
            "none";
    }

    [
        "inputCamera",
        "inputImagem",
        "inputArquivo"
    ].forEach(id => {

        const input =
            $(id);

        if (input) {
            input.value = "";
        }

    });
}


function tirarFoto() {
    const input =
        $("inputCamera");

    if (input) {
        input.click();
    }
}


function adicionarImagem() {
    const input =
        $("inputImagem");

    if (input) {
        input.click();
    }
}


function adicionarArquivo() {
    const input =
        $("inputArquivo");

    if (input) {
        input.click();
    }
}


function configurarInputsArquivos() {
    const inputCamera =
        $("inputCamera");

    const inputImagem =
        $("inputImagem");

    const inputArquivo =
        $("inputArquivo");

    if (inputCamera) {
        inputCamera.addEventListener(
            "change",
            evento => {

                const arquivo =
                    evento.target.files?.[0];

                if (arquivo) {
                    selecionarAnexo(
                        arquivo
                    );
                }

            }
        );
    }

    if (inputImagem) {
        inputImagem.addEventListener(
            "change",
            evento => {

                const arquivo =
                    evento.target.files?.[0];

                if (arquivo) {
                    selecionarAnexo(
                        arquivo
                    );
                }

            }
        );
    }

    if (inputArquivo) {
        inputArquivo.addEventListener(
            "change",
            evento => {

                const arquivo =
                    evento.target.files?.[0];

                if (arquivo) {
                    selecionarAnexo(
                        arquivo
                    );
                }

            }
        );
    }
}


/* =====================================================
   INTELIGÊNCIA ARTIFICIAL
===================================================== */

function abrirAjudaIA() {
    const tela =
        $("ajudaIA");

    if (!tela) return;

    tela.style.display =
        "flex";

    const input =
        $("mensagemIA");

    if (input) {
        setTimeout(
            () => input.focus(),
            100
        );
    }
}


function fecharAjudaIA() {
    const tela =
        $("ajudaIA");

    if (tela) {
        tela.style.display =
            "none";
    }
}


function adicionarMensagemIA(
    mensagem,
    tipo = "ia"
) {
    const lista =
        $("listaMensagensIA");

    if (!lista) return;

    const div =
        document.createElement(
            "div"
        );

    div.className =
        `mensagem-ia ${tipo}`;

    div.textContent =
        mensagem;

    lista.appendChild(div);

    lista.scrollTop =
        lista.scrollHeight;
}


function mostrarCarregandoIA() {
    const lista =
        $("listaMensagensIA");

    if (!lista) {
        return null;
    }

    const div =
        document.createElement(
            "div"
        );

    div.className =
        "mensagem-ia carregando";

    div.textContent =
        "Analisando...";

    lista.appendChild(div);

    lista.scrollTop =
        lista.scrollHeight;

    return div;
}


function configurarInputsIA() {
    const input =
        $("inputArquivoIA");

    if (!input) return;

    input.addEventListener(
        "change",
        evento => {

            const arquivo =
                evento.target.files?.[0];

            if (!arquivo) return;

            anexoIA =
                arquivo;

            const nome =
                $("nomeAnexoIA");

            if (nome) {
                nome.textContent =
                    arquivo.name;
            }

            const preview =
                $("previewIA");

            if (preview) {
                preview.style.display =
                    "block";
            }

        }
    );
}


async function enviarMensagemIA() {
    if (iaProcessando) return;

    const input =
        $("mensagemIA");

    const texto =
        input?.value.trim() || "";

    if (
        !texto &&
        !anexoIA
    ) {
        return;
    }

    iaProcessando =
        true;

    if (texto) {
        adicionarMensagemIA(
            texto,
            "usuario"
        );
    }

    if (input) {
        input.value = "";
    }

    const carregando =
        mostrarCarregandoIA();

    try {

        /*
         * IMPORTANTE:
         * A chamada real da IA deve ser feita
         * por um backend seguro.
         *
         * Não coloque uma chave de API
         * diretamente neste arquivo.
         */

        const resultado =
            await chamarIA(
                texto,
                anexoIA
            );

        anexoIA =
            null;

        const inputArquivo =
            $("inputArquivoIA");

        if (inputArquivo) {
            inputArquivo.value =
                "";
        }

        const preview =
            $("previewIA");

        if (preview) {
            preview.style.display =
                "none";
        }

        if (carregando) {
            carregando.remove();
        }

        if (
            resultado &&
            typeof resultado ===
                "object"
        ) {
            adicionarMensagemIA(
                resultado.resposta ||
                "Não consegui gerar uma resposta."
            );

            await processarResultadoIA(
                resultado
            );
        } else {
            adicionarMensagemIA(
                String(resultado)
            );
        }

    } catch (error) {

        console.error(
            "Erro na IA:",
            error
        );

        if (carregando) {
            carregando.remove();
        }

        adicionarMensagemIA(
            "Não consegui processar isso agora. " +
            "Tente novamente."
        );

    } finally {

        iaProcessando =
            false;

    }
}


async function chamarIA(
    texto,
    arquivo
) {
    /*
     * Substitua esta URL pelo endpoint
     * seguro da sua IA quando o backend
     * estiver configurado.
     */

    const endpoint =
        window.ENTENDE_AI_ENDPOINT;

    if (!endpoint) {
        return {
            resposta:
                "A IA ainda não está conectada ao servidor. " +
                "A interface está pronta, mas falta configurar " +
                "o endpoint seguro da inteligência artificial."
        };
    }

    const formData =
        new FormData();

    formData.append(
        "mensagem",
        texto || ""
    );

    if (arquivo) {
        formData.append(
            "arquivo",
            arquivo
        );
    }

    const resposta =
        await fetch(
            endpoint,
            {
                method: "POST",
                body: formData,
                headers: {
                    Authorization:
                        `Bearer ${await obterToken()}`
                }
            }
        );

    if (!resposta.ok) {
        throw new Error(
            `Erro HTTP ${resposta.status}`
        );
    }

    return await resposta.json();
}


async function obterToken() {
    const {
        data
    } =
        await supabaseClient.auth
            .getSession();

    return (
        data?.session?.access_token ||
        ""
    );
}


async function processarResultadoIA(
    resultado
) {
    if (
        !resultado ||
        !usuarioAtual
    ) {
        return;
    }

    if (
        resultado.tipo === "tarefa" &&
        resultado.titulo
    ) {
        const {
            data,
            error
        } =
            await supabaseClient
                .from("tarefas")
                .insert({
                    user_id:
                        usuarioAtual.id,

                    titulo:
                        resultado.titulo,

                    descricao:
                        resultado.descricao ||
                        "",

                    data_entrega:
                        resultado.prazo ||
                        null,

                    concluida:
                        false
                })
                .select()
                .single();

        if (!error && data) {

            tarefasCache.push(
                data
            );

            renderizarTarefas();

            renderizarResumoTarefas();

            renderizarTarefasInicio();

            renderizarCalendario();
        }
    }

    if (
        resultado.tipo ===
            "comunicado" &&
        resultado.titulo &&
        resultado.prazo
    ) {
        const {
            data,
            error
        } =
            await supabaseClient
                .from("comunicados")
                .insert({
                    user_id:
                        usuarioAtual.id,

                    titulo:
                        resultado.titulo,

                    prazo:
                        resultado.prazo,

                    explicacao:
                        resultado.explicacao ||
                        resultado.resposta ||
                        ""
                })
                .select()
                .single();

        if (!error && data) {

            comunicadosCache.push(
                data
            );

            renderizarComunicados();

            renderizarComunicadoRecente();

            renderizarCalendario();

            atualizarInicio();
        }
    }
}


/* =====================================================
   PERFIL
===================================================== */

async function carregarPerfil() {
    if (!usuarioAtual) return;

    const {
        data,
        error
    } =
        await supabaseClient
            .from("perfis")
            .select("*")
            .eq(
                "id",
                usuarioAtual.id
            )
            .maybeSingle();

    if (error) {
        console.error(
            "Erro ao carregar perfil:",
            error
        );
    }

    const nome =
        data?.nome ||
        nomeUsuario();

    const email =
        data?.email ||
        usuarioAtual.email ||
        "";

    if ($("nomePerfil")) {
        $("nomePerfil").textContent =
            nome;
    }

    renderizarIniciaisAvatar(nome);

    if ($("emailPerfil")) {
        $("emailPerfil").textContent =
            email;
    }

    if ($("perfilNome")) {
        $("perfilNome").value =
            nome;
    }

    if ($("perfilEmail")) {
        $("perfilEmail").value =
            email;
    }
}


async function salvarPerfil() {
    if (!usuarioAtual) return;

    const nome =
        $("perfilNome")
            ?.value.trim();

    if (!nome) {
        alert(
            "Digite seu nome."
        );

        return;
    }

    const {
        error
    } =
        await supabaseClient
            .from("perfis")
            .upsert({
                id:
                    usuarioAtual.id,

                nome,

                email:
                    usuarioAtual.email
            });

    if (error) {
        console.error(
            "Erro ao salvar perfil:",
            error
        );

        alert(
            "Não foi possível salvar o perfil."
        );

        return;
    }

    await supabaseClient.auth
        .updateUser({
            data: {
                full_name:
                    nome,

                name:
                    nome
            }
        });

    await carregarPerfil();

    alert(
        "Perfil atualizado."
    );
}


function abrirPerfilOpcao(
    opcao
) {
    const telas = {
        perfilVisaoEstudante: "perfilVisaoEstudanteSub",
        perfilInformacoes: "perfilInformacoesSub",
        perfilNotificacoes: "perfilNotificacoesSub",
        perfilPrivacidade: "perfilPrivacidadeSub",
        perfilPlus: "perfilPlusSub",
        perfilConfiguracoes: "perfilConfiguracoesSub"
    };

    const tela = telas[opcao];

    if (!tela) {
        return;
    }

    mostrar("perfilResumo", false);
    mostrar("perfilOpcoes", false);

    Object.values(telas).forEach(id => {
        mostrar(id, false);
    });

    const painel = $(tela);

    if (painel) {
        painel.style.display = "block";
    }
}


function fecharPerfilOpcao() {
    [
        "perfilVisaoEstudanteSub",
        "perfilInformacoesSub",
        "perfilNotificacoesSub",
        "perfilPrivacidadeSub",
        "perfilPlusSub",
        "perfilConfiguracoesSub"
    ].forEach(id => {
        mostrar(id, false);
    });

    mostrar("perfilResumo", true);
    mostrar("perfilOpcoes", true);
}


function configurarOpcoesPerfil() {
    [
        "perfilVisaoEstudante",
        "perfilInformacoes",
        "perfilNotificacoes",
        "perfilPrivacidade",
        "perfilPlus",
        "perfilConfiguracoes"
    ].forEach(id => {
        const botao = $(id);

        if (!botao) return;

        botao.addEventListener("click", () => {
            abrirPerfilOpcao(id);
        });
    });

    const botaoSair = $("sair");

    if (botaoSair) {
        botaoSair.addEventListener("click", sair);
    }
}


function chavePreferenciaPerfil(nome) {
    const usuarioId =
        usuarioAtual?.id || "anonimo";

    return `${chavePreferenciasApp}${usuarioId}:${nome}`;
}


function atualizarDiasSemanaCalendario(primeiroDiaSemana) {
    const cabecalho =
        document.querySelector(".dias-semana");

    if (!cabecalho) return;

    cabecalho.innerHTML = Array.from(
        { length: diasSemana.length },
        (_, indice) => {
            const dia =
                (primeiroDiaSemana + indice) % diasSemana.length;

            return `<span>${diasSemana[dia]}</span>`;
        }
    ).join("");
}


function carregarPreferenciasPerfil() {
    const aparencia =
        $("aparenciaAplicativo");
    const inicioSemana =
        $("inicioSemanaCalendario");

    const reduzirAnimacoes =
        $("reduzirAnimacoes");

    const notificacaoTarefas =
        $("notificacaoTarefas");

    const notificacaoComunicados =
        $("notificacaoComunicados");

    try {
        const temaSalvo =
            localStorage.getItem(
                chavePreferenciaPerfil("temaApp")
            ) || "azul";

        aplicarTemaAplicativo(
            temaSalvo
        );

        const aparenciaSalva =
            localStorage.getItem(
                chavePreferenciaPerfil("aparencia")
            ) || (
                temaSalvo === "preto"
                    ? "escuro"
                    : "claro"
            );

        aplicarAparenciaAplicativo(
            aparenciaSalva
        );

        if (aparencia) {
            aparencia.value =
                aparenciaSalva === "escuro"
                    ? "escuro"
                    : "claro";
        }

        aplicarTemaBaloes(
            localStorage.getItem(
                chavePreferenciaPerfil("temaBaloes")
            ) || "azul"
        );

        if (inicioSemana) {
            inicioSemana.value =
                localStorage.getItem(
                    chavePreferenciaPerfil("inicioSemana")
                ) || "1";
        }

        if (reduzirAnimacoes) {
            reduzirAnimacoes.checked =
                localStorage.getItem(
                    chavePreferenciaPerfil("reduzirAnimacoes")
                ) === "true";
        }

        if (notificacaoTarefas) {
            notificacaoTarefas.checked =
                localStorage.getItem(
                    chavePreferenciaPerfil("notificacaoTarefas")
                ) === "true";
        }

        if (notificacaoComunicados) {
            notificacaoComunicados.checked =
                localStorage.getItem(
                    chavePreferenciaPerfil("notificacaoComunicados")
                ) === "true";
        }

        document.body.classList.toggle(
            "reduzir-animacoes",
            Boolean(reduzirAnimacoes?.checked)
        );

        atualizarDiasSemanaCalendario(
            inicioSemana?.value === "0" ? 0 : 1
        );

        atualizarFotoPerfil(
            localStorage.getItem(
                chavePreferenciaPerfil("fotoPerfil")
            )
        );
    } catch (erro) {
        console.error(
            "Não foi possível carregar as preferências:",
            erro
        );

        const status = $("statusPreferencias");

        if (status) {
            status.textContent =
                "Não foi possível carregar as preferências salvas neste dispositivo.";
        }
    }
}


function atualizarOpcoesTema(grupo, corSelecionada) {
    const tema =
        temasApp[corSelecionada] || temasApp.azul;

    document
        .querySelectorAll(
            `[data-tema-grupo="${grupo}"]`
        )
        .forEach(botao => {
            const selecionado =
                botao.dataset.temaCor === corSelecionada;

            if (selecionado) {
                botao.style.backgroundColor =
                    corSelecionada === "preto"
                        ? tema.principal
                        : tema.claro;
                botao.style.borderColor =
                    tema.principal;
                botao.style.color =
                    corSelecionada === "preto"
                        ? "#ffffff"
                        : tema.escuro;
            } else {
                botao.style.removeProperty("background-color");
                botao.style.removeProperty("border-color");
                botao.style.removeProperty("color");
            }

            botao.setAttribute(
                "aria-pressed",
                String(selecionado)
            );
        });
}


function aplicarTemaAplicativo(cor) {
    const nomeTema =
        Object.prototype.hasOwnProperty.call(temasApp, cor)
            ? cor
            : "azul";
    const tema = temasApp[nomeTema];
    const raiz = document.documentElement;

    raiz.style.setProperty("--ea-primary", tema.principal);
    raiz.style.setProperty("--ea-primary-dark", tema.escuro);
    raiz.style.setProperty("--ea-primary-light", tema.claro);
    raiz.style.setProperty("--ea-primary-rgb", tema.rgb);
    raiz.style.setProperty("--azul", tema.principal);
    raiz.style.setProperty("--azul-escuro", tema.escuro);
    raiz.style.setProperty("--azul-claro", tema.claro);
    document.body.dataset.temaApp = nomeTema;

    [
        "--ea-background",
        "--ea-surface",
        "--ea-text",
        "--ea-text-soft",
        "--ea-border",
        "--texto",
        "--texto-secundario",
        "--borda",
        "--fundo",
        "--branco"
    ].forEach(propriedade =>
        raiz.style.removeProperty(propriedade)
    );

    aplicarAparenciaAplicativo(
        document.body.dataset.aparencia || "claro"
    );

    atualizarOpcoesTema("app", nomeTema);
    return true;
}

function aplicarAparenciaAplicativo(aparencia) {
    const modo =
        aparencia === "escuro"
            ? "escuro"
            : "claro";
    const raiz =
        document.documentElement;

    document.body.dataset.aparencia =
        modo;

    if (modo === "escuro") {
        raiz.style.setProperty("--ea-background", "#12151d");
        raiz.style.setProperty("--ea-surface", "#1c222e");
        raiz.style.setProperty("--ea-text", "#eef1f6");
        raiz.style.setProperty("--ea-text-soft", "#adb5c3");
        raiz.style.setProperty("--ea-border", "#343b49");
        raiz.style.setProperty("--texto", "#eef1f6");
        raiz.style.setProperty("--texto-secundario", "#adb5c3");
        raiz.style.setProperty("--borda", "#343b49");
        raiz.style.setProperty("--fundo", "#12151d");
        raiz.style.setProperty("--branco", "#1c222e");
        return true;
    }

    [
        "--ea-background",
        "--ea-surface",
        "--ea-text",
        "--ea-text-soft",
        "--ea-border",
        "--texto",
        "--texto-secundario",
        "--borda",
        "--fundo",
        "--branco"
    ].forEach(propriedade =>
        raiz.style.removeProperty(propriedade)
    );

    return true;
}


function aplicarTemaBaloes(cor) {
    const nomeTema =
        Object.prototype.hasOwnProperty.call(temasApp, cor)
            ? cor
            : "azul";
    const tema = temasApp[nomeTema];
    const raiz = document.documentElement;
    const fundoBalao =
        nomeTema === "preto"
            ? tema.principal
            : tema.claro;
    const bordaBalao =
        nomeTema === "preto"
            ? tema.escuro
            : tema.principal;
    const texto =
        nomeTema === "preto" ? "#ffffff" : tema.escuro;

    raiz.style.setProperty("--ea-bubble-background", fundoBalao);
    raiz.style.setProperty("--ea-bubble-border", bordaBalao);
    raiz.style.setProperty("--ea-bubble-text", texto);
    atualizarOpcoesTema("baloes", nomeTema);
    return true;
}


function atualizarFotoPerfil(foto) {
    const imagem = $("avatarImagem");
    const iniciais = $("avatarIniciais");
    const botao = $("avatarPerfil");
    const fotoValida =
        typeof foto === "string" &&
        /^data:image\/(?:jpeg|webp|png);base64,/i.test(foto);

    if (imagem) {
        if (fotoValida) {
            imagem.src = foto;
        } else {
            imagem.removeAttribute("src");
        }

        imagem.hidden = !fotoValida;
    }

    if (iniciais) {
        iniciais.hidden = fotoValida;
    }

    if (botao) {
        botao.setAttribute(
            "aria-label",
            fotoValida
                ? "Alterar foto de perfil"
                : "Escolher foto de perfil"
        );
    }
}


function renderizarIniciaisAvatar(nome) {
    const iniciais =
        $("avatarIniciais");

    if (!iniciais) return;

    iniciais.textContent =
        String(nome || "E")
            .trim()
            .charAt(0)
            .toLocaleUpperCase("pt-BR") || "E";
}


function processarFotoPerfil(arquivo) {
    const status = $("statusFotoPerfil");

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
        if (status) {
            status.textContent =
                "Escolha um arquivo de imagem.";
        }

        return;
    }

    if (arquivo.size > 10 * 1024 * 1024) {
        if (status) {
            status.textContent =
                "A imagem deve ter no máximo 10 MB.";
        }

        return;
    }

    const urlTemporaria =
        URL.createObjectURL(arquivo);

    const imagem = new Image();

    imagem.onload = () => {
        URL.revokeObjectURL(urlTemporaria);

        const lado = Math.min(
            imagem.naturalWidth,
            imagem.naturalHeight
        );

        if (!lado) {
            if (status) {
                status.textContent =
                    "Não foi possível ler essa imagem.";
            }

            return;
        }

        const canvas = document.createElement("canvas");
        const tamanho = Math.min(lado, 384);
        canvas.width = tamanho;
        canvas.height = tamanho;

        let foto;

        try {
            const contexto = canvas.getContext("2d");

            if (!contexto) {
                throw new Error(
                    "Canvas 2D não está disponível."
                );
            }

            const x = (imagem.naturalWidth - lado) / 2;
            const y = (imagem.naturalHeight - lado) / 2;

            contexto.drawImage(
                imagem,
                x,
                y,
                lado,
                lado,
                0,
                0,
                tamanho,
                tamanho
            );

            foto =
                canvas.toDataURL("image/jpeg", 0.82);
        } catch (erro) {
            console.error(
                "Não foi possível preparar a foto de perfil:",
                erro
            );

            if (status) {
                status.textContent =
                    "Não foi possível preparar essa imagem neste navegador.";
            }

            return;
        }

        if (foto.length > 600_000) {
            if (status) {
                status.textContent =
                    "A imagem ficou grande demais. Tente uma foto menor.";
            }

            return;
        }

        try {
            localStorage.setItem(
                chavePreferenciaPerfil("fotoPerfil"),
                foto
            );

            atualizarFotoPerfil(foto);

            if (status) {
                status.textContent =
                    "Foto de perfil salva neste dispositivo.";
            }
        } catch (erro) {
            console.error(
                "Não foi possível salvar a foto de perfil:",
                erro
            );

            if (status) {
                status.textContent =
                    "Não foi possível salvar a foto. Tente uma imagem menor.";
            }
        }
    };

    imagem.onerror = () => {
        URL.revokeObjectURL(urlTemporaria);

        if (status) {
            status.textContent =
                "Não foi possível abrir essa imagem.";
        }
    };

    imagem.src = urlTemporaria;
}


function removerFotoPerfil() {
    try {
        localStorage.removeItem(
            chavePreferenciaPerfil("fotoPerfil")
        );

        atualizarFotoPerfil(null);

        const status = $("statusFotoPerfil");

        if (status) {
            status.textContent =
                "Foto de perfil removida.";
        }
    } catch (erro) {
        console.error(
            "Não foi possível remover a foto de perfil:",
            erro
        );

        const status = $("statusFotoPerfil");

        if (status) {
            status.textContent =
                "Não foi possível remover a foto salva.";
        }
    }
}


function salvarPreferenciaPerfil(nome, valor) {
    try {
        localStorage.setItem(
            chavePreferenciaPerfil(nome),
            valor
        );

        const status = $(
            nome.startsWith("notificacao")
                ? "statusNotificacoes"
                : "statusPreferencias"
        );

        if (status) {
            status.textContent =
                "Preferência salva neste dispositivo.";
        }

        return true;
    } catch (erro) {
        console.error(
            `Não foi possível salvar a preferência "${nome}":`,
            erro
        );

        const status = $(
            nome.startsWith("notificacao")
                ? "statusNotificacoes"
                : "statusPreferencias"
        );

        if (status) {
            status.textContent =
                "Não foi possível salvar. Verifique as permissões do navegador.";
        }

        return false;
    }
}


function configurarPreferenciasPerfil() {
    ["opcoesTemaApp", "opcoesTemaBaloes"].forEach(id => {
        const grupo = $(id);

        grupo?.addEventListener("click", evento => {
            const botao = evento.target.closest(
                "button[data-tema-grupo][data-tema-cor]"
            );

            if (!botao || !grupo.contains(botao)) return;

            const temaGrupo =
                botao.dataset.temaGrupo;

            const temaCor =
                botao.dataset.temaCor;

            if (
                !Object.prototype.hasOwnProperty.call(
                    temasApp,
                    temaCor
                )
            ) {
                return;
            }

            const nomePreferencia =
                temaGrupo === "app"
                    ? "temaApp"
                    : "temaBaloes";

            const aplicou =
                temaGrupo === "app"
                    ? aplicarTemaAplicativo(temaCor)
                    : aplicarTemaBaloes(temaCor);

            if (aplicou !== false) {
                if (
                    salvarPreferenciaPerfil(
                        nomePreferencia,
                        temaCor
                    )
                ) {
                    const status = $("statusPreferencias");

                    if (status) {
                        status.textContent =
                            `Tema ${temasApp[temaCor].nome.toLowerCase()} salvo neste dispositivo.`;
                    }
                }
            }
        });
    });

    const aparencia =
        $("aparenciaAplicativo");

    aparencia?.addEventListener("change", () => {
        if (
            !aplicarAparenciaAplicativo(aparencia.value)
        ) {
            return;
        }

        salvarPreferenciaPerfil(
            "aparencia",
            aparencia.value
        );
    });

    const entradaFoto = $("fotoPerfilInput");

    entradaFoto?.addEventListener("change", () => {
        processarFotoPerfil(
            entradaFoto.files?.[0]
        );

        entradaFoto.value = "";
    });

    $("removerFotoPerfil")?.addEventListener(
        "click",
        removerFotoPerfil
    );

    const inicioSemana =
        $("inicioSemanaCalendario");

    inicioSemana?.addEventListener("change", () => {
        if (
            salvarPreferenciaPerfil(
                "inicioSemana",
                inicioSemana.value
            )
        ) {
            renderizarCalendario();
        }
    });

    const reduzirAnimacoes =
        $("reduzirAnimacoes");

    reduzirAnimacoes?.addEventListener("change", () => {
        if (
            salvarPreferenciaPerfil(
                "reduzirAnimacoes",
                String(reduzirAnimacoes.checked)
            )
        ) {
            document.body.classList.toggle(
                "reduzir-animacoes",
                reduzirAnimacoes.checked
            );
        }
    });

    [
        ["notificacaoTarefas", "notificacaoTarefas"],
        ["notificacaoComunicados", "notificacaoComunicados"]
    ].forEach(([id, nome]) => {
        const controle = $(id);

        controle?.addEventListener("change", () => {
            salvarPreferenciaPerfil(
                nome,
                String(controle.checked)
            );
        });
    });
}


function renderizarPrecosEntendeMais() {
    const planos = [
        ["plusPrecoMensal", configuracaoEntendeMais.precoMensal],
        ["plusPrecoAnual", configuracaoEntendeMais.precoAnual]
    ];

    planos.forEach(([id, preco]) => {
        const elemento = $(id);

        if (!elemento) return;

        elemento.textContent =
            Number.isFinite(preco) && preco > 0
                ? new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                }).format(preco)
                : "Preço em definição";
    });
}


async function alterarSenha() {
    const senha =
        prompt(
            "Digite a nova senha:"
        );

    if (!senha) return;

    if (senha.length < 6) {
        alert(
            "A senha precisa ter pelo menos 6 caracteres."
        );

        return;
    }

    const {
        error
    } =
        await supabaseClient.auth
            .updateUser({
                password: senha
            });

    if (error) {
        console.error(error);

        alert(
            "Não foi possível alterar a senha."
        );

        return;
    }

    alert(
        "Senha alterada com sucesso."
    );
}


function mostrarSobre() {
    alert(
        "Entende Aí\n\n" +
        "Entendeu. Organizou. Não esqueceu.\n\n" +
        "Um assistente para ajudar estudantes " +
        "a entender, organizar e lembrar " +
        "das informações escolares."
    );
}


/* =====================================================
   PESQUISA DE MATÉRIAS
===================================================== */

function configurarPesquisaMaterias() {
    const pesquisa =
        $("pesquisaMateria");

    if (!pesquisa) return;

    pesquisa.addEventListener(
        "input",
        () => {

            const termo =
                pesquisa.value
                    .trim()
                    .toLowerCase();

            document
                .querySelectorAll(
                    ".materia"
                )
                .forEach(
                    botao => {

                        const nome =
                            botao.textContent
                                .trim()
                                .toLowerCase();

                        botao.style.display =
                            !termo ||
                            nome.includes(
                                termo
                            )
                                ? ""
                                : "none";
                    }
                );
        }
    );
}


function configurarBotoesMaterias() {
    const container =
        $("materiasGrid");

    if (!container) return;

    container.addEventListener(
        "click",
        evento => {

            const botao =
                evento.target.closest(
                    ".materia"
                );

            if (!botao) return;

            abrirComunidade(
                botao.dataset
                    .materia
            );
        }
    );
}
/* =====================================================
   TECLA ENTER
===================================================== */

function configurarEnter() {
    const mensagem =
        $("mensagem");

    if (mensagem) {
        mensagem.addEventListener(
            "keydown",
            evento => {

                if (
                    evento.key ===
                        "Enter" &&
                    !evento.shiftKey
                ) {
                    evento.preventDefault();

                    enviarMensagem();
                }

            }
        );
    }

    const mensagemIA =
        $("mensagemIA");

    if (mensagemIA) {
        mensagemIA.addEventListener(
            "keydown",
            evento => {

                if (
                    evento.key ===
                        "Enter" &&
                    !evento.shiftKey
                ) {
                    evento.preventDefault();

                    enviarMensagemIA();
                }

            }
        );
    }
}


/* =====================================================
   FECHAMENTO DOS MODAIS
===================================================== */

function configurarFechamentoModais() {
    document.addEventListener(
        "click",
        evento => {

            const modalAdicionar =
                $("modalAdicionar");

            if (
                modalAdicionar &&
                evento.target ===
                    modalAdicionar
            ) {
                fecharAdicionarTarefa();
            }

            const modalComunicado =
                $("modalComunicado");

            if (
                modalComunicado &&
                evento.target ===
                    modalComunicado
            ) {
                fecharFormularioComunicado();
            }

        }
    );
}


/* =====================================================
   EVENTOS GERAIS
===================================================== */

function configurarTodosEventos() {

    configurarNavegacao();

    configurarMateriasPersonalizadas();

    configurarOpcoesPerfil();

    configurarPreferenciasPerfil();

    renderizarPrecosEntendeMais();

    configurarFiltros();

    configurarCalendario();

    configurarBotoesCalendario();

    configurarPesquisaMaterias();

    configurarBotoesMaterias();

    configurarInputsArquivos();

    configurarInputsIA();

    configurarInputComunicado();

    configurarEnter();

    configurarAtalhosInicio();

    configurarFechamentoModais();

    configurarModalComunicado();

    configurarModalTarefa();

    carregarMaterias();
}


/* =====================================================
   INICIALIZAÇÃO
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        configurarTodosEventos();

        await verificarSessao();

        configurarAuth();

    }
);