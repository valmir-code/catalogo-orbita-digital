// ==========================================================================
// APP-BUNDLE.JS - LOJA MODELO DEMONSTRATIVA (ÓRBITA DIGITAL)
// ==========================================================================

const CARRINHO_STORAGE_KEY = 'orbita_demo_carrinho_v1';
const MAX_QTD_POR_ITEM = 50;
let catalogoMemoria = [];

function escapeHTML(str) {
    return window.UnderSecurity.escapeHTML(str);
}

function getLinkContratar() {
    const num = (window.ORBITA_DEMO_CONFIG && window.ORBITA_DEMO_CONFIG.whatsappComercialValmir) || '5585998073964';
    const msg = 'Olá! Testei a Loja Modelo de Catálogo Digital da Órbita Digital no celular e quero saber como colocar na minha loja!';
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

function obterCarrinho() {
    try {
        const raw = localStorage.getItem(CARRINHO_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    try {
        localStorage.setItem(CARRINHO_STORAGE_KEY, JSON.stringify(carrinho));
        atualizarContadorCarrinho();
    } catch {}
}

function adicionarAoCarrinho(produto, tamanhoSelecionado, qtdAdicionar = 1) {
    if (!produto || !produto.id) return;
    const carrinho = obterCarrinho();
    const tamanho = String(tamanhoSelecionado || 'ÚNICO').trim();
    const qtd = Math.max(1, Math.min(MAX_QTD_POR_ITEM, Math.floor(Number(qtdAdicionar) || 1)));

    const idx = carrinho.findIndex(i => String(i.produto.id) === String(produto.id) && i.tamanho === tamanho);
    if (idx > -1) {
        carrinho[idx].quantidade = Math.min(MAX_QTD_POR_ITEM, carrinho[idx].quantidade + qtd);
    } else {
        carrinho.push({
            produto: {
                id: String(produto.id),
                nome: produto.nome,
                preco: Number(produto.preco),
                imagem: produto.imagem,
                produto_fotos: produto.produto_fotos
            },
            tamanho,
            quantidade: qtd
        });
    }

    salvarCarrinho(carrinho);
    abrirSidebarCarrinho();
}

function removerDoCarrinho(produtoId, tamanho) {
    const novo = obterCarrinho().filter(i => !(String(i.produto.id) === String(produtoId) && i.tamanho === tamanho));
    salvarCarrinho(novo);
    renderizarCarrinhoModal();
}

function alterarQuantidade(produtoId, tamanho, delta) {
    const carrinho = obterCarrinho();
    const item = carrinho.find(i => String(i.produto.id) === String(produtoId) && i.tamanho === tamanho);
    if (!item) return;

    const novaQtd = item.quantidade + (delta >= 0 ? 1 : -1);
    if (novaQtd < 1) {
        removerDoCarrinho(produtoId, tamanho);
        return;
    }
    item.quantidade = Math.min(MAX_QTD_POR_ITEM, novaQtd);
    salvarCarrinho(carrinho);
    renderizarCarrinhoModal();
}

function atualizarContadorCarrinho() {
    const total = obterCarrinho().reduce((acc, i) => acc + (Number(i.quantidade) || 0), 0);
    const el = document.getElementById('carrinho-contador');
    if (!el) return;
    if (total > 0) {
        el.textContent = String(total);
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}

function abrirSidebarCarrinho() {
    const sidebar = document.getElementById('carrinho-sidebar');
    const overlay = document.getElementById('carrinho-overlay');
    if (sidebar && overlay) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        renderizarCarrinhoModal();
    }
}

function fecharSidebarCarrinho() {
    const sidebar = document.getElementById('carrinho-sidebar');
    const overlay = document.getElementById('carrinho-overlay');
    if (sidebar && overlay) {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }
}

function renderizarCarrinhoModal() {
    const container = document.getElementById('carrinho-itens');
    const totalEl = document.getElementById('carrinho-total');
    if (!container || !totalEl) return;

    const carrinho = obterCarrinho();
    container.innerHTML = '';

    if (carrinho.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 font-mono text-tema-muted uppercase tracking-widest text-xs">
                Sua sacola está vazia.<br>Escolha uma peça da vitrine para testar!
            </div>
        `;
        totalEl.textContent = 'R$ 0,00';
        return;
    }

    let totalGeral = 0;
    carrinho.forEach(item => {
        const subtotal = Number(item.produto.preco) * item.quantidade;
        totalGeral += subtotal;
        const foto = (item.produto.produto_fotos && item.produto.produto_fotos[0])
            ? item.produto.produto_fotos[0].url
            : item.produto.imagem;
        const placeholder = window.UnderSecurity.gerarPlaceholderModaSVG(item.produto.nome);

        const div = document.createElement('div');
        div.className = 'flex items-center py-4 gap-4';
        div.innerHTML = `
            <img src="${escapeHTML(foto)}" onerror="this.onerror=null;this.src='${placeholder}'" alt="${escapeHTML(item.produto.nome)}" class="w-16 h-20 object-cover border border-tema bg-zinc-900">
            <div class="flex-1">
                <h4 class="font-black uppercase tracking-wide text-xs text-tema-main">${escapeHTML(item.produto.nome)}</h4>
                <p class="font-mono text-[11px] text-tema-muted uppercase mt-0.5">Tam: ${escapeHTML(item.tamanho)}</p>
                <div class="font-mono text-xs font-bold text-tema-main mt-1">${Number(item.produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                <div class="flex items-center gap-3 mt-2">
                    <button type="button" class="btn-qtd-menos px-2 py-0.5 border border-tema bg-tema-elevated text-xs font-mono" data-id="${escapeHTML(item.produto.id)}" data-tamanho="${escapeHTML(item.tamanho)}">-</button>
                    <span class="font-mono text-xs">${Number(item.quantidade)}</span>
                    <button type="button" class="btn-qtd-mais px-2 py-0.5 border border-tema bg-tema-elevated text-xs font-mono" data-id="${escapeHTML(item.produto.id)}" data-tamanho="${escapeHTML(item.tamanho)}">+</button>
                    <button type="button" class="btn-remover text-red-500 hover:text-red-400 text-xs ml-auto font-mono" data-id="${escapeHTML(item.produto.id)}" data-tamanho="${escapeHTML(item.tamanho)}"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });

    totalEl.textContent = totalGeral.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    container.querySelectorAll('.btn-qtd-mais').forEach(b => b.onclick = () => alterarQuantidade(b.dataset.id, b.dataset.tamanho, 1));
    container.querySelectorAll('.btn-qtd-menos').forEach(b => b.onclick = () => alterarQuantidade(b.dataset.id, b.dataset.tamanho, -1));
    container.querySelectorAll('.btn-remover').forEach(b => b.onclick = () => removerDoCarrinho(b.dataset.id, b.dataset.tamanho));
}

function finalizarPedidoWhatsApp(e) {
    e.preventDefault();
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) {
        alert('Adicione pelo menos 1 peça na sacola para testar!');
        return;
    }

    const nome = (document.getElementById('checkout-nome').value || 'Cliente Teste').trim().slice(0, 80);
    const whats = (document.getElementById('checkout-whatsapp').value || '').trim().slice(0, 20);
    const obs = (document.getElementById('checkout-obs').value || '').trim().slice(0, 200);
    const ref = 'PED-' + Date.now().toString(36).toUpperCase().slice(-5);

    let msg = `*NOVO PEDIDO • [NOME DA SUA LOJA]*\n`;
    msg += `*Código:* #${ref}\n\n`;
    msg += `*Cliente:* ${nome}\n`;
    msg += `*WhatsApp:* ${whats}\n`;
    if (obs) msg += `*Obs:* ${obs}\n`;
    msg += `\n*PEÇAS SELECIONADAS:*\n`;

    let total = 0;
    carrinho.forEach((item, idx) => {
        const sub = Number(item.produto.preco) * item.quantidade;
        total += sub;
        msg += `${idx + 1}. *${item.produto.nome}* (Tam: ${item.tamanho}) — ${item.quantidade}x ${Number(item.produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} = ${sub.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
    });
    msg += `\n*TOTAL DO PEDIDO: ${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}*\n`;
    msg += `\n_Olá! Gostaria de confirmar a disponibilidade e receber a chave Pix._`;

    const numDestino = (window.ORBITA_DEMO_CONFIG && window.ORBITA_DEMO_CONFIG.whatsappComercialValmir) || '5585998073964';
    const urlWhats = `https://wa.me/${numDestino}?text=${encodeURIComponent(msg)}`;

    fecharSidebarCarrinho();

    // Abre o modal de demonstração mostrando na tela exatamente o texto que chega para a loja!
    const modalPreview = document.getElementById('modal-preview-whatsapp');
    const preTexto = document.getElementById('texto-preview-whatsapp');
    const btnReal = document.getElementById('btn-abrir-whats-real');
    const btnQuero = document.getElementById('btn-quero-catalogo-modal');

    if (modalPreview && preTexto) {
        preTexto.textContent = msg;
        if (btnReal) btnReal.href = urlWhats;
        if (btnQuero) btnQuero.href = getLinkContratar();
        modalPreview.classList.remove('hidden');
        modalPreview.classList.add('flex');
    } else {
        window.open(urlWhats, '_blank', 'noopener,noreferrer');
    }
}

function criarCardProduto(produto) {
    const placeholder = window.UnderSecurity.gerarPlaceholderModaSVG(produto.nome);
    const fotos = Array.isArray(produto.produto_fotos) && produto.produto_fotos.length > 0
        ? produto.produto_fotos
        : [{ url: produto.imagem || placeholder }];

    const precoFmt = Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const parcelaFmt = (Number(produto.preco) / 3).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const tamanhos = Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0 ? produto.tamanhos : ['ÚNICO'];
    const linkDetalhe = `produto.html?id=${encodeURIComponent(String(produto.id))}`;

    const slidesHtml = fotos.map((f, idx) => `
        <img src="${escapeHTML(f.url)}" onerror="this.onerror=null;this.src='${placeholder}'" alt="${escapeHTML(produto.nome)}" class="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${idx === 0 ? 'opacity-100 active-slide' : 'opacity-0'}" data-index="${idx}">
    `).join('');

    const setasHtml = fotos.length > 1 ? `
        <button type="button" class="absolute left-2 top-1/2 -translate-y-1/2 bg-black/65 hover:bg-black text-white w-8 h-8 flex items-center justify-center text-xs transition-smooth prev-foto z-10" aria-label="Foto anterior">
            <i class="fa-solid fa-chevron-left"></i>
        </button>
        <button type="button" class="absolute right-2 top-1/2 -translate-y-1/2 bg-black/65 hover:bg-black text-white w-8 h-8 flex items-center justify-center text-xs transition-smooth next-foto z-10" aria-label="Próxima foto">
            <i class="fa-solid fa-chevron-right"></i>
        </button>
    ` : '';

    const badgeHtml = produto.badge ? `
        <span class="absolute top-3 left-3 z-10 bg-black/80 text-white text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 border border-white/20">
            ${escapeHTML(produto.badge)}
        </span>
    ` : '';

    const tamanhosHtml = `
        <div class="flex flex-wrap gap-1.5 mb-4">
            ${tamanhos.map((t, idx) => `
                <button type="button" class="tamanho-btn border border-tema px-3 py-1.5 text-xs font-mono uppercase transition-smooth ${idx === 0 ? 'btn-tema-principal font-bold selected' : 'text-tema-muted bg-tema-elevated'}" data-tamanho="${escapeHTML(t)}">
                    ${escapeHTML(t)}
                </button>
            `).join('')}
        </div>
    `;

    return `
        <div class="produto-card group flex flex-col bg-tema-card border border-tema overflow-hidden" data-produto-id="${escapeHTML(produto.id)}">
            <a href="${escapeHTML(linkDetalhe)}" class="block relative w-full aspect-[4/5] bg-zinc-900 overflow-hidden cursor-pointer galeria-container group/img">
                ${badgeHtml}
                ${slidesHtml}
                ${setasHtml}
                <div class="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span class="bg-black/80 text-white text-[11px] font-mono uppercase px-3 py-1.5 tracking-wider">Ver Detalhes</span>
                </div>
            </a>

            <div class="p-5 flex flex-col flex-1 justify-between">
                <div>
                    <a href="${escapeHTML(linkDetalhe)}" class="block hover:opacity-75 transition-smooth">
                        <h4 class="font-black uppercase tracking-wide text-sm md:text-base mb-1 text-tema-main">${escapeHTML(produto.nome)}</h4>
                    </a>
                    <p class="font-mono text-xs text-tema-muted mb-3 line-clamp-2">${escapeHTML(produto.descricao || '')}</p>
                </div>

                <div>
                    <div class="mb-3">
                        <span class="text-lg font-mono font-bold text-tema-main block">${escapeHTML(precoFmt)}</span>
                        <span class="text-[11px] font-mono text-tema-muted">ou 3x de ${escapeHTML(parcelaFmt)} sem juros</span>
                    </div>

                    <span class="block text-[10px] font-mono text-tema-muted uppercase tracking-widest mb-1.5">// Selecione o Tamanho</span>
                    ${tamanhosHtml}

                    <div class="grid grid-cols-2 gap-2">
                        <a href="${escapeHTML(linkDetalhe)}" class="border border-tema hover:opacity-80 text-tema-main text-center font-mono uppercase tracking-wider py-3 text-xs transition-smooth flex items-center justify-center">
                            Detalhes
                        </a>
                        <button type="button" class="add-carrinho-btn btn-tema-principal font-black uppercase tracking-wider py-3 px-3 text-xs transition-smooth flex items-center justify-center gap-1.5">
                            <i class="fa-solid fa-bag-shopping"></i> Adicionar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function inicializarEventosCards(container) {
    container.querySelectorAll('.galeria-container').forEach(galeria => {
        const slides = galeria.querySelectorAll('img');
        if (slides.length <= 1) return;
        let idx = 0;
        const next = galeria.querySelector('.next-foto');
        const prev = galeria.querySelector('.prev-foto');

        const irPara = (novo) => {
            slides[idx].classList.remove('opacity-100', 'active-slide');
            slides[idx].classList.add('opacity-0');
            idx = novo;
            slides[idx].classList.remove('opacity-0');
            slides[idx].classList.add('opacity-100', 'active-slide');
        };

        if (next) next.onclick = (e) => { e.preventDefault(); e.stopPropagation(); irPara((idx + 1) % slides.length); };
        if (prev) prev.onclick = (e) => { e.preventDefault(); e.stopPropagation(); irPara((idx - 1 + slides.length) % slides.length); };
    });

    container.querySelectorAll('.tamanho-btn').forEach(btn => {
        btn.onclick = (e) => {
            const card = e.target.closest('.produto-card');
            card.querySelectorAll('.tamanho-btn').forEach(b => {
                b.classList.remove('btn-tema-principal', 'font-bold', 'selected');
                b.classList.add('text-tema-muted', 'bg-tema-elevated');
            });
            btn.classList.remove('text-tema-muted', 'bg-tema-elevated');
            btn.classList.add('btn-tema-principal', 'font-bold', 'selected');
        };
    });
}

function renderizarProdutos(produtos, categorias, containerElement, filtro = 'todos') {
    if (!containerElement) return;
    containerElement.innerHTML = '';

    if (!produtos || produtos.length === 0) {
        containerElement.innerHTML = `<div class="text-center py-16 font-mono text-tema-muted uppercase text-xs">Nenhuma peça cadastrada nesta categoria.</div>`;
        return;
    }

    if (filtro === 'todos') {
        categorias.forEach(cat => {
            const listaCat = produtos.filter(p => p.categorias && p.categorias.slug === cat.slug);
            if (listaCat.length === 0) return;

            const sec = document.createElement('div');
            sec.className = 'mb-14';
            sec.innerHTML = `
                <div class="flex items-center justify-between mb-6 border-b border-tema pb-3">
                    <h3 class="text-lg md:text-xl font-black uppercase tracking-wider">${escapeHTML(cat.nome)}</h3>
                    <span class="font-mono text-xs text-tema-muted uppercase">${listaCat.length} peça(s)</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                    ${listaCat.map(criarCardProduto).join('')}
                </div>
            `;
            containerElement.appendChild(sec);
        });
    } else {
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7';
        grid.innerHTML = produtos.map(criarCardProduto).join('');
        containerElement.appendChild(grid);
    }

    inicializarEventosCards(containerElement);
}

document.addEventListener('DOMContentLoaded', async () => {
    atualizarContadorCarrinho();

    const linkTopo = document.getElementById('link-contratar-topo');
    if (linkTopo) linkTopo.href = getLinkContratar();

    const btnTema = document.getElementById('btn-trocar-tema');
    if (btnTema) {
        btnTema.onclick = () => window.alternarTemaDemo();
        const label = document.getElementById('label-tema-atual');
        if (label) {
            label.textContent = document.documentElement.classList.contains('tema-claro')
                ? 'Tema: Boutique (Claro)'
                : 'Tema: Urbano (Escuro)';
        }
    }

    const filtrosContainer = document.getElementById('filtros-categorias');
    const produtosWrapper = document.getElementById('produtos-wrapper');

    const categoriasCache = await window.UnderDB.getCategorias();
    const produtosCache = await window.UnderDB.getProdutos('todos');
    catalogoMemoria = produtosCache;

    if (filtrosContainer) {
        filtrosContainer.insertAdjacentHTML('beforeend', categoriasCache.map(cat => `
            <button type="button" class="px-4 py-2 border border-tema text-tema-muted hover:text-tema-main font-mono uppercase tracking-wider transition-smooth filtro-btn bg-tema-card" data-slug="${escapeHTML(cat.slug)}">
                ${escapeHTML(cat.nome)}
            </button>
        `).join(''));
    }

    renderizarProdutos(produtosCache, categoriasCache, produtosWrapper, 'todos');

    document.addEventListener('click', (e) => {
        const filtroBtn = e.target.closest('.filtro-btn[data-slug]');
        if (filtroBtn) {
            const slug = filtroBtn.getAttribute('data-slug');
            document.querySelectorAll('.filtro-btn').forEach(b => {
                if (b.getAttribute('data-slug') === slug) {
                    b.classList.add('btn-tema-principal', 'font-bold');
                    b.classList.remove('text-tema-muted', 'bg-tema-card');
                } else {
                    b.classList.remove('btn-tema-principal', 'font-bold');
                    b.classList.add('text-tema-muted', 'bg-tema-card');
                }
            });
            const filtrados = slug === 'todos'
                ? produtosCache
                : produtosCache.filter(p => p.categorias && p.categorias.slug === slug);
            renderizarProdutos(filtrados, categoriasCache, produtosWrapper, slug);
        }

        const btnAdd = e.target.closest('.add-carrinho-btn');
        if (btnAdd) {
            const card = btnAdd.closest('.produto-card');
            if (!card) return;
            const id = card.getAttribute('data-produto-id');
            const prod = produtosCache.find(p => String(p.id) === String(id));
            if (!prod) return;
            const btnTam = card.querySelector('.tamanho-btn.selected');
            const tam = btnTam ? btnTam.getAttribute('data-tamanho') : (prod.tamanhos[0] || 'ÚNICO');
            adicionarAoCarrinho(prod, tam, 1);
        }
    });

    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) menuToggle.onclick = () => mobileMenu.classList.remove('-translate-x-full');
    if (menuClose && mobileMenu) menuClose.onclick = () => mobileMenu.classList.add('-translate-x-full');
    document.querySelectorAll('.mobile-link').forEach(l => l.onclick = () => mobileMenu && mobileMenu.classList.add('-translate-x-full'));

    const carrinhoBtn = document.getElementById('carrinho-btn');
    const carrinhoFechar = document.getElementById('carrinho-fechar');
    const carrinhoOverlay = document.getElementById('carrinho-overlay');
    const formCheckout = document.getElementById('form-checkout');

    if (carrinhoBtn) carrinhoBtn.onclick = abrirSidebarCarrinho;
    if (carrinhoFechar) carrinhoFechar.onclick = fecharSidebarCarrinho;
    if (carrinhoOverlay) carrinhoOverlay.onclick = fecharSidebarCarrinho;
    if (formCheckout) formCheckout.onsubmit = finalizarPedidoWhatsApp;

    const modalPreview = document.getElementById('modal-preview-whatsapp');
    const fecharPreview = document.getElementById('fechar-preview-whatsapp');
    if (fecharPreview && modalPreview) {
        fecharPreview.onclick = () => {
            modalPreview.classList.add('hidden');
            modalPreview.classList.remove('flex');
        };
    }
});
