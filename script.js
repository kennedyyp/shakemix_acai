"use strict";

const contato = {
    telefone: "5573981666018",
    mensagens: {
        geral: "Olá, Shake Mix! Quero fazer um pedido de açaí. Pode me enviar o cardápio?",
        cardapio: "Olá, Shake Mix! Gostaria de consultar os sabores, tamanhos e valores disponíveis.",
        atendimento: "Olá, Shake Mix! Quais são os horários de atendimento e as regiões de entrega?"
    }
};

document.querySelectorAll("[data-pedido]").forEach((link) => {
    const mensagem = contato.mensagens[link.getAttribute("data-pedido")] || contato.mensagens.geral;
    link.href = `https://wa.me/${contato.telefone}?text=${encodeURIComponent(mensagem)}`;
});

const menu_btn = document.querySelector(".menu_btn");
const navegacao = document.querySelector("#navegacao");

if (menu_btn && navegacao) {
    document.documentElement.classList.add("js");
    menu_btn.hidden = false;

    function atualizar_menu(aberto) {
        menu_btn.setAttribute("aria-expanded", String(aberto));
        menu_btn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
        navegacao.classList.toggle("menu_aberto", aberto);
    }

    menu_btn.addEventListener("click", () => {
        atualizar_menu(menu_btn.getAttribute("aria-expanded") !== "true");
    });

    navegacao.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => atualizar_menu(false));
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && menu_btn.getAttribute("aria-expanded") === "true") {
            atualizar_menu(false);
            menu_btn.focus();
        }
    });

    document.addEventListener("click", (evento) => {
        if (!navegacao.contains(evento.target) && !menu_btn.contains(evento.target)) {
            atualizar_menu(false);
        }
    });

    window.matchMedia("(max-width: 760px)").addEventListener("change", () => atualizar_menu(false));
}

const movimento_reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

function iniciar_pedido() {
    const pedido = document.querySelector("#pedido");
    const sabores = document.querySelector(".pedido_sabores");
    const nutella = document.querySelector("#pedido_nutella");
    const valor = document.querySelector("#pedido_valor");
    const enviar = document.querySelector("#pedido_enviar");
    const fixo = document.querySelector("#pedido_fixo_btn");
    const fixo_valor = document.querySelector("#pedido_fixo_valor");

    if (!pedido || !sabores || !nutella || !valor || !enviar || !fixo || !fixo_valor) {
        return;
    }

    const opcoes = [
        { id: "morango", nome: "Morango" },
        { id: "maracuja", nome: "Maracujá" },
        { id: "ninho", nome: "Leite Ninho" },
        { id: "pacoca", nome: "Paçoca" },
        { id: "ovomaltine", nome: "Ovomaltine", preco: 2200, rotulo: "Sabor" }
    ];
    const preco_base = 2000;
    const preco_nutella = 700;
    const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

    function atualizar_pedido() {
        const selecionado = pedido.querySelector('input[name="sabor"]:checked');
        const sabor = opcoes.find((opcao) => opcao.id === selecionado?.value);
        const total = (sabor?.preco ?? preco_base) + (nutella.checked ? preco_nutella : 0);
        const total_formatado = moeda.format(total / 100);
        valor.textContent = total_formatado;
        fixo_valor.textContent = total_formatado;

        if (!sabor) {
            enviar.href = `https://wa.me/${contato.telefone}?text=${encodeURIComponent(contato.mensagens.cardapio)}`;
            fixo.href = "#cardapio";
            fixo.removeAttribute("target");
            fixo.removeAttribute("rel");
            fixo.textContent = "Escolher meu açaí";
            return false;
        }

        const adicional = nutella.checked ? `Nutella (+ ${moeda.format(preco_nutella / 100)})` : "Sem Nutella";
        const mensagem = `Olá, Shake Mix! Quero fazer este pedido:\n\n1 garrafa de açaí — 500 ml\n${sabor.rotulo ?? "Musse"}: ${sabor.nome}\nAdicional: ${adicional}\nValor dos itens: ${total_formatado}\n\nPode confirmar a disponibilidade, a taxa de entrega e o valor total?`;
        const url = `https://wa.me/${contato.telefone}?text=${encodeURIComponent(mensagem)}`;
        enviar.href = url;
        fixo.href = url;
        fixo.target = "_blank";
        fixo.rel = "noopener noreferrer";
        fixo.textContent = "Pedir no WhatsApp";
        return true;
    }

    pedido.addEventListener("change", atualizar_pedido);
    enviar.addEventListener("click", (evento) => {
        if (!pedido.reportValidity() || !atualizar_pedido()) {
            evento.preventDefault();
        }
    });
    pedido.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (pedido.reportValidity()) {
            enviar.click();
        }
    });
    fixo.addEventListener("click", atualizar_pedido);
    window.addEventListener("pageshow", atualizar_pedido);
    sabores.disabled = false;
    nutella.disabled = false;
    atualizar_pedido();
}

iniciar_pedido();

function iniciar_orbita() {
    const inicio = document.querySelector("#inicio");
    const hero = document.querySelector(".hero");
    const visual = document.querySelector("#orbita");
    const roda = document.querySelector(".orbita_roda");
    const controles = document.querySelector(".hero_controles");
    const pausa = document.querySelector(".orbita_pausa");
    const estado = document.querySelector("#orbita_estado");

    if (!inicio || !hero || !visual || !roda || !controles || !estado) {
        return;
    }

    const produtos = [
        { id: "ovomaltine", titulo: "OVOMALTINE", nome: "Ovomaltine", escala: 0.52, cor_titulo: "#f5c28f", cor_mancha: "#9c4e3b", imagem: "assets/garrafa_ovomaltine_arte_480.webp" },
        { id: "morango", titulo: "MORANGO", nome: "musse de morango", escala: 0.7, cor_titulo: "#ff88c2", cor_mancha: "#9b235f", imagem: "assets/garrafa_rosa_480.webp" },
        { id: "maracuja", titulo: "MARACUJÁ", nome: "musse de maracujá", escala: 0.63, cor_titulo: "#f0c171", cor_mancha: "#b78336", imagem: "assets/garrafa_dourada_480.webp" },
        { id: "ninho", titulo: "LEITE NINHO", nome: "musse de leite Ninho", escala: 0.52, cor_titulo: "#f4dfc7", cor_mancha: "#987898", imagem: "assets/garrafa_acai_480.webp" },
        { id: "pacoca", titulo: "PAÇOCA", nome: "musse de paçoca", escala: 0.8, cor_titulo: "#dfac83", cor_mancha: "#98633f", imagem: "assets/garrafa_dourada_480.webp" }
    ];
    const posicoes = Array.from(roda.querySelectorAll(".orbita_posicao"));
    const titulos = Array.from(visual.querySelectorAll(".hero_titulo"));
    const fundos = Array.from(inicio.querySelectorAll(".hero_fundo"));
    const pontos = Array.from(controles.querySelectorAll(".orbita_ponto"));
    const anterior = controles.querySelector(".orbita_anterior");
    const proximo = controles.querySelector(".orbita_proximo");
    const botoes = controles.querySelectorAll("button");

    if (!anterior || !proximo || [posicoes, titulos, fundos, pontos].some((itens) => itens.length !== produtos.length)) {
        console.error("A estrutura do carrossel não corresponde às apresentações configuradas.");
        return;
    }

    const intervalo_automatico = 5000;
    const limite_scroll = produtos.length - 1;
    const passo = 360 / produtos.length;
    let indice = 0;
    let rotacao = 0;
    let animando = false;
    let temporizador = null;
    let arrasto = null;
    let temporizador_automatico = null;
    let automatico_pausado = false;
    let etapa_scroll = 0;
    let acumulado_scroll = 0;
    let ultima_rolagem = 0;
    let bloqueio_inicio = 0;
    let origem_troca = "manual";

    produtos.forEach((produto, numero) => {
        posicoes[numero].style.setProperty("--angulo", `${225 - numero * passo}deg`);
        posicoes[numero].querySelector("img").src = produto.imagem;
        titulos[numero].textContent = produto.titulo;
        titulos[numero].style.setProperty("--titulo_cor", produto.cor_titulo);
        titulos[numero].style.setProperty("--titulo_escala", String(produto.escala));
    });

    function em_exibicao() {
        const area = visual.getBoundingClientRect();
        return area.bottom > window.innerHeight * 0.2 && area.top < window.innerHeight * 0.8;
    }

    function agendar_automatico() {
        window.clearTimeout(temporizador_automatico);
        temporizador_automatico = null;
        const ativo = document.activeElement;
        const foco_no_hero = hero.contains(ativo) && ativo !== pausa && ativo.matches(":focus-visible");
        if (automatico_pausado || movimento_reduzido.matches || document.hidden || animando || foco_no_hero || !em_exibicao()) {
            return;
        }
        temporizador_automatico = window.setTimeout(() => {
            temporizador_automatico = null;
            avancar(1, "automatico");
        }, intervalo_automatico);
    }

    function bloquear(bloqueado) {
        animando = bloqueado;
        if (bloqueado) {
            bloqueio_inicio = Date.now();
            window.clearTimeout(temporizador_automatico);
            temporizador_automatico = null;
        }
        visual.setAttribute("aria-busy", String(bloqueado));
        botoes.forEach((botao) => { botao.disabled = bloqueado; });
    }

    function finalizar() {
        window.clearTimeout(temporizador);
        titulos.forEach((titulo, numero) => {
            titulo.hidden = numero !== indice;
            titulo.classList.remove("titulo_entrada", "titulo_saida");
        });
        inicio.classList.remove("hero_animando");
        bloquear(false);
        estado.setAttribute("aria-live", origem_troca === "automatico" ? "off" : "polite");
        estado.textContent = `Apresentação ${indice + 1} de ${produtos.length}: ${produtos[indice].nome}.`;
        agendar_automatico();
    }

    async function trocar(destino, deslocamento, origem = "manual") {
        if (animando || destino === indice || destino < 0 || destino >= produtos.length) {
            return;
        }

        bloquear(true);
        const imagem = posicoes[destino].querySelector("img");

        try {
            if (!imagem.complete) {
                if (typeof imagem.decode === "function") {
                    await imagem.decode();
                } else {
                    await new Promise((resolve, reject) => {
                        function limpar() {
                            imagem.removeEventListener("load", carregada);
                            imagem.removeEventListener("error", falhou);
                        }
                        function carregada() { limpar(); resolve(); }
                        function falhou() { limpar(); reject(new Error("Falha ao carregar a imagem do produto.")); }
                        imagem.addEventListener("load", carregada);
                        imagem.addEventListener("error", falhou);
                    });
                }
            }
            if (!imagem.naturalWidth) {
                throw new Error("A imagem do produto não está disponível.");
            }
        } catch (erro) {
            bloquear(false);
            etapa_scroll = limite_scroll;
            estado.setAttribute("aria-live", "polite");
            estado.textContent = "Não foi possível carregar essa apresentação. Tente novamente ou consulte a loja pelo WhatsApp.";
            console.error("Falha ao carregar uma apresentação do carrossel.", erro);
            agendar_automatico();
            return;
        }

        const anterior_indice = indice;
        origem_troca = origem;
        indice = destino;
        if (origem === "scroll") {
            etapa_scroll = Math.max(0, Math.min(limite_scroll, etapa_scroll + deslocamento));
        }
        rotacao += deslocamento * passo;
        inicio.style.setProperty("--titulo_direcao", deslocamento > 0 ? "1" : "-1");
        inicio.style.setProperty("--hero_mancha", produtos[indice].cor_mancha);
        inicio.style.setProperty("--orbita_rotacao", `${rotacao}deg`);

        fundos.forEach((fundo, numero) => fundo.classList.toggle("ativo", numero === indice));
        posicoes.forEach((posicao, numero) => {
            posicao.classList.toggle("ativo", numero === indice);
            posicao.setAttribute("aria-hidden", String(numero !== indice));
        });
        pontos.forEach((ponto, numero) => {
            ponto.classList.toggle("ativo", numero === indice);
            if (numero === indice) {
                ponto.setAttribute("aria-current", "true");
            } else {
                ponto.removeAttribute("aria-current");
            }
        });

        if (movimento_reduzido.matches) {
            finalizar();
            return;
        }

        inicio.classList.add("hero_animando");
        titulos[anterior_indice].classList.add("titulo_saida");
        titulos[indice].hidden = false;
        titulos[indice].classList.add("titulo_entrada");

        // O temporizador também libera os controles se o navegador cancelar a transição.
        const duracao_css = window.getComputedStyle(inicio).getPropertyValue("--orbita_duracao").trim();
        const duracao = parseFloat(duracao_css) * (duracao_css.endsWith("ms") ? 1 : 1000);
        temporizador = window.setTimeout(finalizar, (Number.isFinite(duracao) ? duracao : 1000) + 100);
    }

    function avancar(direcao, origem = "manual") {
        const destino = (indice + direcao + produtos.length) % produtos.length;
        trocar(destino, direcao, origem);
    }

    anterior.addEventListener("click", () => avancar(-1));
    proximo.addEventListener("click", () => avancar(1));

    pontos.forEach((ponto, destino) => {
        ponto.addEventListener("click", () => {
            let deslocamento = (destino - indice + produtos.length) % produtos.length;
            if (deslocamento > produtos.length / 2) {
                deslocamento -= produtos.length;
            }
            trocar(destino, deslocamento);
        });
    });

    hero.addEventListener("keydown", (evento) => {
        if (evento.altKey || evento.ctrlKey || evento.metaKey || !["ArrowLeft", "ArrowRight"].includes(evento.key)) {
            return;
        }
        evento.preventDefault();
        avancar(evento.key === "ArrowRight" ? 1 : -1);
    });

    window.addEventListener("wheel", (evento) => {
        if (movimento_reduzido.matches || evento.ctrlKey || evento.defaultPrevented || !evento.cancelable || Math.abs(evento.deltaX) > Math.abs(evento.deltaY)) {
            return;
        }
        const area = visual.getBoundingClientRect();
        const centro = area.top + area.height / 2;
        if (centro < window.innerHeight * 0.15 || centro > window.innerHeight * 0.85 || document.hidden) {
            return;
        }
        const unidade = evento.deltaMode === 1 ? 16 : evento.deltaMode === 2 ? window.innerHeight : 1;
        const deslocamento = evento.deltaY * unidade;
        if (Math.abs(deslocamento) < 0.5) {
            return;
        }
        if (animando) {
            // Uma imagem lenta não deve manter a rolagem presa indefinidamente.
            if (Date.now() - bloqueio_inicio < 1600) {
                evento.preventDefault();
            }
            return;
        }
        const direcao = Math.sign(deslocamento);
        if ((direcao > 0 && etapa_scroll >= limite_scroll) || (direcao < 0 && etapa_scroll <= 0)) {
            acumulado_scroll = 0;
            return;
        }
        evento.preventDefault();
        const agora = Date.now();
        if (agora - ultima_rolagem > 180 || Math.sign(acumulado_scroll) !== direcao) {
            acumulado_scroll = 0;
        }
        ultima_rolagem = agora;
        acumulado_scroll += deslocamento;
        agendar_automatico();
        if (Math.abs(acumulado_scroll) >= 80) {
            acumulado_scroll = 0;
            avancar(direcao, "scroll");
        }
    }, { passive: false });

    window.addEventListener("scroll", agendar_automatico, { passive: true });
    window.addEventListener("resize", agendar_automatico, { passive: true });
    document.addEventListener("visibilitychange", agendar_automatico);
    hero.addEventListener("focusin", agendar_automatico);
    hero.addEventListener("focusout", () => window.setTimeout(agendar_automatico, 0));

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            etapa_scroll = limite_scroll;
            acumulado_scroll = 0;
        }
    });

    if (pausa) {
        pausa.hidden = movimento_reduzido.matches;
        pausa.addEventListener("click", () => {
            automatico_pausado = !automatico_pausado;
            pausa.setAttribute("aria-pressed", String(automatico_pausado));
            pausa.textContent = automatico_pausado ? "Retomar animação" : "Pausar animação";
            agendar_automatico();
        });
    }

    visual.addEventListener("pointerdown", (evento) => {
        if (animando || evento.button !== 0 || evento.isPrimary === false) {
            return;
        }
        arrasto = { x: evento.clientX, y: evento.clientY, id: evento.pointerId };
        visual.setPointerCapture(evento.pointerId);
    });

    visual.addEventListener("pointermove", (evento) => {
        if (arrasto && evento.pointerId === arrasto.id) {
            const horizontal = Math.abs(evento.clientX - arrasto.x);
            const vertical = Math.abs(evento.clientY - arrasto.y);
            visual.classList.toggle("hero_arrastando", horizontal > 8 && horizontal > vertical);
        }
    }, { passive: true });

    visual.addEventListener("pointerup", (evento) => {
        if (!arrasto || evento.pointerId !== arrasto.id) {
            return;
        }
        const horizontal = evento.clientX - arrasto.x;
        const vertical = evento.clientY - arrasto.y;
        arrasto = null;
        visual.classList.remove("hero_arrastando");
        if (visual.hasPointerCapture(evento.pointerId)) {
            visual.releasePointerCapture(evento.pointerId);
        }
        if (Math.abs(horizontal) >= 48 && Math.abs(horizontal) > Math.abs(vertical) * 1.3) {
            avancar(horizontal < 0 ? 1 : -1);
        }
    });

    ["pointercancel", "lostpointercapture"].forEach((evento) => {
        visual.addEventListener(evento, () => {
            arrasto = null;
            visual.classList.remove("hero_arrastando");
        });
    });

    roda.addEventListener("transitionend", (evento) => {
        if (evento.target === roda && evento.propertyName === "transform" && inicio.classList.contains("hero_animando")) {
            finalizar();
        }
    });

    movimento_reduzido.addEventListener("change", () => {
        if (movimento_reduzido.matches && inicio.classList.contains("hero_animando")) {
            finalizar();
        }
        if (pausa) {
            pausa.hidden = movimento_reduzido.matches;
        }
        agendar_automatico();
    });

    inicio.classList.add("orbita_pronta");
    controles.hidden = true;
    agendar_automatico();
}

iniciar_orbita();

if ("IntersectionObserver" in window && !movimento_reduzido.matches) {
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("revela_visivel");
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".revela").forEach((elemento) => {
        elemento.classList.add("revela_aguarda");
        observador.observe(elemento);
    });
}
