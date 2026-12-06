"use strict";

function iniciar_carrinho() {
    const painel = document.querySelector("#carrinho");
    const pedido = document.querySelector("#pedido");
    if (!pedido || typeof painel?.showModal !== "function") {
        return;
    }

    const sabores = new Map([
        ["morango", { nome: "Morango", preco: 2000 }],
        ["maracuja", { nome: "Maracujá", preco: 2000 }],
        ["ninho", { nome: "Leite Ninho", preco: 2000 }],
        ["pacoca", { nome: "Paçoca", preco: 2000 }],
        ["ovomaltine", { nome: "Ovomaltine", preco: 2200 }]
    ]);
    const taxas = {
        400: ["Juca Rosa", "Rosa Neto", "Vila Olímpica", "Alegria", "Sapucaia", "Corrida de Cavalo", "Nova Eunápolis", "Ariovaldo Reis"],
        500: ["Alicrim 1", "Estrela Reis"],
        600: ["Alicrim 2", "Arnaldão", "Minas Gerais", "Centro", "Gusmão", "Santa Lúcia", "Itapuã", "Moisés Reis"],
        700: ["Pequi", "Motor", "Dina Borges", "Auto da Boa Vista", "Ubiis 3", "Ubis 1 e 2", "Renovação", "Antares", "Jardim de Eunápolis"],
        800: ["Santa Isabel", "Jardim América 1", "Jardim América 2"],
        1000: ["Roça do Povo"]
    };
    const bairros = new Map(Object.entries(taxas).flatMap(([taxa, nomes]) =>
        nomes.map((nome) => [nome, Number(taxa)])
    ));
    const preco_base = 2000;
    const preco_nutella = 700;
    const limite_item = 99;
    const chave = "shakemix_carrinho";
    const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    const itens = new Map();

    const nutella = pedido.elements.nutella;
    const valor = document.querySelector("#pedido_valor");
    const adicionar = document.querySelector("#pedido_adicionar");
    const atalho_escolher = document.querySelector("#pedido_fixo_escolher");
    const atalho_carrinho = document.querySelector("#pedido_fixo_carrinho");
    const atalho_legenda = document.querySelector("#pedido_fixo_legenda");
    const atalho_valor = document.querySelector("#pedido_fixo_valor");
    const contadores = document.querySelectorAll("[data-carrinho-quantidade]");
    const lista = painel.querySelector("#carrinho_itens");
    const vazio = painel.querySelector("#carrinho_vazio");
    const quantidade = painel.querySelector("#carrinho_quantidade");
    const aviso = painel.querySelector("#carrinho_aviso");
    const modelo = document.querySelector("#carrinho_item_modelo");
    const bairro = painel.querySelector("#carrinho_bairro");
    const sugestoes = painel.querySelector("#carrinho_bairros");
    const busca_status = painel.querySelector("#carrinho_busca_status");
    const subtotal = painel.querySelector("#carrinho_subtotal");
    const frete = painel.querySelector("#carrinho_frete");
    const total = painel.querySelector("#carrinho_total");
    const envio = painel.querySelector("#carrinho_envio");
    const mensagem = painel.querySelector("#carrinho_mensagem");
    const enviar = envio.querySelector('button[type="submit"]');
    const continuar = painel.querySelector(".carrinho_continuar");
    const tela_estreita = window.matchMedia("(max-width: 760px)");
    const viewport = window.visualViewport;

    function formatar(centavos) {
        return moeda.format(centavos / 100);
    }

    function normalizar_bairro(nome) {
        return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim().replace(/\s+/g, " ");
    }

    const indice_bairros = new Map(Array.from(bairros.keys(), (nome) => [normalizar_bairro(nome), nome]));
    const bairros_ordenados = Array.from(indice_bairros).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
    let sugestao_ativa = -1;

    function obter_bairro() {
        return indice_bairros.get(normalizar_bairro(bairro.value)) ?? "";
    }

    function validar_bairro() {
        const nome = obter_bairro();
        bairro.setCustomValidity(bairro.value && !nome ? "Escolha um bairro da lista de sugestões." : "");
        return nome;
    }

    function fechar_sugestoes() {
        sugestoes.hidden = true;
        busca_status.hidden = true;
        bairro.setAttribute("aria-expanded", "false");
        bairro.removeAttribute("aria-activedescendant");
        sugestao_ativa = -1;
    }

    function mostrar_sugestoes() {
        const busca = normalizar_bairro(bairro.value);
        const encontrados = bairros_ordenados.filter(([chave_bairro]) => chave_bairro.includes(busca));
        const opcoes = document.createDocumentFragment();

        encontrados.forEach(([, nome], posicao) => {
            const opcao = document.createElement("li");
            const rotulo = document.createElement("span");
            const taxa = document.createElement("span");
            opcao.id = `carrinho_bairro_opcao_${posicao}`;
            opcao.dataset.bairro = nome;
            opcao.setAttribute("role", "option");
            opcao.setAttribute("aria-selected", "false");
            rotulo.textContent = nome;
            taxa.textContent = formatar(bairros.get(nome));
            opcao.append(rotulo, taxa);
            opcoes.append(opcao);
        });

        fechar_sugestoes();
        sugestoes.replaceChildren(opcoes);
        sugestoes.scrollTop = 0;
        if (encontrados.length === 0) {
            busca_status.hidden = false;
            busca_status.textContent = "Nenhum bairro encontrado.";
            return;
        }
        sugestoes.hidden = false;
        bairro.setAttribute("aria-expanded", "true");
    }

    function selecionar_bairro(nome) {
        bairro.value = nome;
        bairro.removeAttribute("aria-invalid");
        validar_bairro();
        fechar_sugestoes();
        salvar();
        atualizar_resumo();
    }

    function obter_sabor() {
        return pedido.elements.sabor.value;
    }

    function preco_unitario(sabor, com_nutella) {
        return (sabores.get(sabor)?.preco ?? preco_base) + (com_nutella ? preco_nutella : 0);
    }

    function guardar_item(sabor, com_nutella, unidades) {
        const id = `${sabor}_${com_nutella ? "nutella" : "simples"}`;
        const atual = itens.get(id)?.unidades ?? 0;
        const novas_unidades = Math.min(limite_item, atual + unidades);
        itens.set(id, { sabor, com_nutella, unidades: novas_unidades });
        return novas_unidades > atual;
    }

    let armazenamento;
    try {
        armazenamento = window.localStorage;
        const salvo = JSON.parse(armazenamento.getItem(chave) ?? "null");
        if (Array.isArray(salvo?.itens)) {
            salvo.itens.forEach((item) => {
                if (sabores.has(item?.sabor) && typeof item.com_nutella === "boolean" && Number.isInteger(item.unidades) && item.unidades > 0) {
                    guardar_item(item.sabor, item.com_nutella, item.unidades);
                }
            });
        }
        if (bairros.has(salvo?.bairro)) {
            bairro.value = salvo.bairro;
        }
    } catch {
        console.warn("Não foi possível recuperar o carrinho salvo.");
    }

    function salvar() {
        try {
            armazenamento?.setItem(chave, JSON.stringify({ itens: Array.from(itens.values()), bairro: obter_bairro() }));
        } catch {
            armazenamento = undefined;
            console.warn("O carrinho funciona nesta aba, mas não pôde ser salvo no navegador.");
        }
    }

    function calcular() {
        let unidades = 0;
        let parcial = 0;
        itens.forEach((item) => {
            unidades += item.unidades;
            parcial += preco_unitario(item.sabor, item.com_nutella) * item.unidades;
        });
        const nome_bairro = obter_bairro();
        return { unidades, parcial, nome_bairro, taxa: bairros.get(nome_bairro) };
    }

    function atualizar_resumo() {
        const { unidades, parcial, taxa } = calcular();
        const garrafa = preco_unitario(obter_sabor(), nutella.checked);
        const tem_itens = unidades > 0;
        const tem_taxa = taxa !== undefined;
        const valor_final = parcial + (taxa ?? 0);

        valor.textContent = formatar(garrafa);
        subtotal.textContent = formatar(parcial);
        frete.textContent = tem_taxa ? formatar(taxa) : "A calcular";
        total.textContent = tem_itens && tem_taxa ? formatar(valor_final) : "—";
        vazio.hidden = tem_itens;
        quantidade.textContent = tem_itens ? `${unidades} ${unidades === 1 ? "garrafa" : "garrafas"}` : "Nenhuma garrafa";
        enviar.disabled = !tem_itens;

        contadores.forEach((contador) => { contador.textContent = String(unidades); });
        atalho_escolher.hidden = tem_itens;
        atalho_carrinho.hidden = !tem_itens;
        atalho_legenda.textContent = tem_itens ? (tem_taxa ? "Total com entrega" : "Subtotal do pedido") : "Garrafa · 500 ml";
        atalho_valor.textContent = formatar(tem_itens ? valor_final : garrafa);
    }

    function atualizar_itens() {
        const selecionado = document.activeElement?.closest(".carrinho_item");
        const posicao = selecionado ? Array.from(lista.children).indexOf(selecionado) : -1;
        const acao = document.activeElement?.dataset.acao;
        const conteudo = document.createDocumentFragment();

        itens.forEach((item, id) => {
            const linha = modelo.content.firstElementChild.cloneNode(true);
            const nome = sabores.get(item.sabor).nome;
            const descricao = item.com_nutella ? "500 ml · Com Nutella" : "500 ml · Sem Nutella";
            linha.dataset.item = id;
            linha.querySelector(".carrinho_item_nome").textContent = nome;
            linha.querySelector(".carrinho_item_desc").textContent = descricao;
            linha.querySelector(".carrinho_item_numero").textContent = String(item.unidades);
            linha.querySelector(".carrinho_item_valor").textContent = formatar(preco_unitario(item.sabor, item.com_nutella) * item.unidades);
            linha.querySelector('[data-acao="diminuir"]').disabled = item.unidades === 1;
            linha.querySelector('[data-acao="aumentar"]').disabled = item.unidades === limite_item;
            linha.querySelectorAll("[data-acao]").forEach((botao) => {
                const operacao = { aumentar: "Aumentar quantidade de", diminuir: "Diminuir quantidade de", remover: "Remover" }[botao.dataset.acao];
                botao.setAttribute("aria-label", `${operacao} ${nome}, ${descricao.toLowerCase()}`);
            });
            conteudo.append(linha);
        });

        lista.replaceChildren(conteudo);
        if (posicao >= 0) {
            const linha = lista.children[Math.min(posicao, lista.children.length - 1)];
            const botao = linha?.querySelector(`[data-acao="${acao}"]:not(:disabled)`) ?? linha?.querySelector("button:not(:disabled)");
            (botao ?? continuar).focus({ preventScroll: true });
        }
        atualizar_resumo();
    }

    function abrir() {
        if (!painel.open) {
            painel.showModal();
            document.documentElement.classList.add("carrinho_aberto");
            ajustar_painel();
        }
    }

    function ajustar_painel() {
        if (!painel.open || !tela_estreita.matches || !viewport || viewport.scale !== 1) {
            painel.style.removeProperty("--carrinho_recuo");
            painel.style.removeProperty("--carrinho_altura_visivel");
            painel.classList.remove("carrinho_teclado");
            return;
        }
        const recuo = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
        painel.style.setProperty("--carrinho_recuo", `${recuo}px`);
        painel.style.setProperty("--carrinho_altura_visivel", `${viewport.height}px`);
        const editando = document.activeElement === bairro;
        painel.classList.toggle("carrinho_teclado", editando && (recuo > 120 || viewport.height < 420));
    }

    pedido.addEventListener("change", atualizar_resumo);
    pedido.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const sabor = obter_sabor();
        if (!sabores.has(sabor)) {
            return;
        }

        const adicionado = guardar_item(sabor, nutella.checked, 1);
        aviso.textContent = adicionado ? `${sabores.get(sabor).nome} adicionado ao carrinho.` : "Esse item já tem a quantidade máxima.";
        if (adicionado) {
            pedido.reset();
            salvar();
        }
        atualizar_itens();
        abrir();
    });

    lista.addEventListener("click", (evento) => {
        const botao = evento.target.closest("button[data-acao]");
        if (!botao || botao.disabled) {
            return;
        }
        const id = botao.closest(".carrinho_item").dataset.item;
        const item = itens.get(id);
        if (!item) {
            return;
        }
        switch (botao.dataset.acao) {
            case "remover": itens.delete(id); break;
            case "diminuir": item.unidades -= 1; break;
            case "aumentar": item.unidades += 1; break;
        }
        salvar();
        atualizar_itens();
    });

    bairro.addEventListener("input", () => {
        bairro.removeAttribute("aria-invalid");
        validar_bairro();
        mostrar_sugestoes();
        salvar();
        atualizar_resumo();
    });

    bairro.addEventListener("focus", () => {
        mostrar_sugestoes();
        ajustar_painel();
    });
    bairro.addEventListener("blur", () => {
        const nome = validar_bairro();
        if (nome) {
            bairro.value = nome;
        }
        fechar_sugestoes();
        ajustar_painel();
    });
    bairro.addEventListener("invalid", () => bairro.setAttribute("aria-invalid", "true"));
    bairro.addEventListener("keydown", (evento) => {
        if (evento.isComposing) {
            return;
        }
        if (evento.key === "Escape" && !sugestoes.hidden) {
            evento.preventDefault();
            evento.stopPropagation();
            fechar_sugestoes();
        }
        if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
            if (sugestoes.hidden) {
                mostrar_sugestoes();
            }
            if (sugestoes.hidden) {
                return;
            }
            evento.preventDefault();
            sugestoes.children[sugestao_ativa]?.setAttribute("aria-selected", "false");
            const direcao = evento.key === "ArrowDown" ? 1 : -1;
            const ultimo = sugestoes.children.length - 1;
            const proximo = sugestao_ativa === -1 && direcao < 0 ? ultimo : sugestao_ativa + direcao;
            sugestao_ativa = Math.max(0, Math.min(ultimo, proximo));
            const ativa = sugestoes.children[sugestao_ativa];
            ativa.setAttribute("aria-selected", "true");
            bairro.setAttribute("aria-activedescendant", ativa.id);
            ativa.scrollIntoView({ block: "nearest" });
        }
        if (evento.key === "Enter") {
            evento.preventDefault();
            const destaque = sugestoes.children[sugestao_ativa]?.dataset.bairro;
            const unico = !sugestoes.hidden && sugestoes.children.length === 1 ? sugestoes.firstElementChild.dataset.bairro : "";
            const nome = destaque || obter_bairro() || unico;
            if (nome) {
                selecionar_bairro(nome);
            }
        }
    });

    // Mantém o foco no campo até o clique escolher a sugestão.
    sugestoes.addEventListener("mousedown", (evento) => evento.preventDefault());
    sugestoes.addEventListener("click", (evento) => {
        const opcao = evento.target.closest("[data-bairro]");
        if (opcao) {
            selecionar_bairro(opcao.dataset.bairro);
            if (window.matchMedia("(pointer: coarse)").matches) {
                bairro.blur();
            }
        }
    });

    envio.action = `https://wa.me/${contato.telefone}`;
    envio.addEventListener("submit", (evento) => {
        const { unidades, parcial, nome_bairro, taxa } = calcular();
        if (unidades === 0 || taxa === undefined) {
            evento.preventDefault();
            return;
        }

        const produtos = Array.from(itens.values(), (item) => {
            const adicional = item.com_nutella ? "com Nutella" : "sem Nutella";
            const valor_item = preco_unitario(item.sabor, item.com_nutella) * item.unidades;
            return `${item.unidades} × ${sabores.get(item.sabor).nome} (500 ml, ${adicional}) — ${formatar(valor_item)}`;
        });
        mensagem.value = [
            "Olá, Shake Mix! Gostaria de fazer este pedido:", "", ...produtos, "",
            `Subtotal: ${formatar(parcial)}`, `Entrega em ${nome_bairro}: ${formatar(taxa)}`,
            `Total: ${formatar(parcial + taxa)}`, "",
            "Pode confirmar a disponibilidade e combinar o endereço e o pagamento?"
        ].join("\n");
    });

    document.querySelectorAll("[data-abrir-carrinho]").forEach((botao) => {
        botao.addEventListener("click", abrir);
    });
    painel.querySelectorAll("[data-fechar-carrinho]").forEach((controle) => {
        controle.addEventListener("click", () => painel.close());
    });
    painel.addEventListener("click", (evento) => {
        if (evento.target === painel) {
            painel.close();
        }
    });
    painel.addEventListener("close", () => {
        if (!painel.open) {
            fechar_sugestoes();
            ajustar_painel();
            document.documentElement.classList.remove("carrinho_aberto");
        }
    });

    viewport?.addEventListener("resize", ajustar_painel);
    viewport?.addEventListener("scroll", ajustar_painel);
    tela_estreita.addEventListener("change", ajustar_painel);

    atualizar_itens();
    pedido.querySelector(".pedido_sabores").disabled = false;
    nutella.disabled = false;
    adicionar.hidden = false;
    document.querySelector("#pedido_direto").hidden = true;
    document.querySelector(".cabecalho_btn").hidden = true;
    document.querySelector(".cabecalho_carrinho").hidden = false;
}

iniciar_carrinho();
