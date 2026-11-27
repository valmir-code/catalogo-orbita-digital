// =============================================================
// PRODUTO.JS - PÁGINA DE DETALHES DEMO (ÓRBITA DIGITAL)
// =============================================================

const CARRINHO_STORAGE_KEY = 'orbita_demo_carrinho_v1';
const MAX_QTD_POR_ITEM = 50;

let produtoAtual = null;
let tamanhoSelecionado = 'P';
let quantidadeSelecionada = 1;
let slideAtualIndex = 0;

function escapeHTML(str) {
    return window.UnderSecurity.escapeHTML(str);
}

function getLinkContratar() {
    const num = (window.ORBITA_DEMO_CONFIG && window.ORBITA_DEMO_CONFIG.whatsappComercialValmir) || '5585998073964';
    const msg = 'Olá! Vi a demonstração do Catálogo Digital da Órbita Digital e quero colocar na minha loja!';
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

function obterCarrinho() {
    try {
        const raw = localStorage.getItem(CARRINHO_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function salvarCarrinho(c) {
    try {
        localStorage.setItem(CARRINHO_STORAGE_KEY, JSON.stringify(c));
        const total = c.reduce((acc, i) => acc + (Number(i.quantidade) || 0), 0);
        const el = document.getElementById('carrinho-contador');
        if (el) {
            el.textContent = String(total);
            el.classList.toggle('hidden', total <= 0);
        }
    } catch {}
}

function abrirSidebarCarrinho() {
    document.getElementById('carrinho-sidebar')?.classList.remove('translate-x-full');
    document.getElementById('carrinho-overlay')?.classList.remove('hidden');
    renderizarCarrinhoModal();
}

function fecharSidebarCarrinho() {
    document.getElementById('carrinho-sidebar')?.classList.add('translate-x-full');
    document.getElementById('carrinho-overlay')?.classList.add('hidden');
}

function renderizarCarrinhoModal() {
    const container = document.getElementById('carrinho-itens');
    const totalEl = document.getElementById('carrinho-total');
    if (!container || !totalEl) return;

    const carrinho = obterCarrinho();
    container.innerHTML = '';
    if (carrinho.length === 0) {
        container.innerHTML = `<div class="text-center py-12 font-mono text-tema-muted uppercase text-xs">Sua sacola está vazia</div>`;
        totalEl.textContent = 'R$ 0,00';
        return;
    }

    let total = 0;
    carrinho.forEach(item => {
        total += Number(item.produto.preco) * item.quantidade;
        const foto = item.produto.produto_fotos && item.produto.produto_fotos[0] ? item.produto.produto_fotos[0].url : item.produto.imagem;
        const ph = window.UnderSecurity.gerarPlaceholderModaSVG(item.produto.nome);
        const div = document.createElement('div');
        div.className = 'flex items-center py-4 gap-4';
        div.innerHTML = `
            <img src="${escapeHTML(foto)}" onerror="this.onerror=null;this.src='${ph}'" class="w-16 h-20 object-cover border border-tema">
            <div class="flex-1">
                <h4 class="font-black uppercase text-xs">${escapeHTML(item.produto.nome)}</h4>
                <p class="font-mono text-[11px] text-tema-muted uppercase">Tam: ${escapeHTML(item.tamanho)} • Qtd: ${Number(item.quantidade)}</p>
                <div class="font-mono text-xs font-bold mt-1">${Number(item.produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
            <button type="button" class="text-red-500 text-xs btn-rm" data-id="${escapeHTML(item.produto.id)}" data-tam="${escapeHTML(item.tamanho)}"><i class="fa-solid fa-trash"></i></button>
        `;
        container.appendChild(div);
    });
    totalEl.textContent = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    container.querySelectorAll('.btn-rm').forEach(b => {
        b.onclick = () => {
            const novo = obterCarrinho().filter(i => !(String(i.produto.id) === b.dataset.id && i.tamanho === b.dataset.tam));
            salvarCarrinho(novo);
            renderizarCarrinhoModal();
        };
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    salvarCarrinho(obterCarrinho());

    const btnTema = document.getElementById('btn-trocar-tema');
    if (btnTema) btnTema.onclick = () => window.alternarTemaDemo();

    document.getElementById('btn-carrinho')?.addEventListener('click', abrirSidebarCarrinho);
    document.getElementById('carrinho-fechar')?.addEventListener('click', fecharSidebarCarrinho);
    document.getElementById('carrinho-overlay')?.addEventListener('click', fecharSidebarCarrinho);
    document.getElementById('fechar-preview-whatsapp')?.addEventListener('click', () => {
        const m = document.getElementById('modal-preview-whatsapp');
        m?.classList.add('hidden');
        m?.classList.remove('flex');
    });

    document.querySelectorAll('.acordeon-trigger').forEach(t => {
        t.onclick = () => {
            const c = t.nextElementSibling;
            const i = t.querySelector('.acordeon-icon');
            const abriu = c.classList.toggle('hidden');
            if (i) i.textContent = abriu ? '+' : '-';
        };
    });

    document.getElementById('btn-menos-qtd')?.addEventListener('click', () => {
        quantidadeSelecionada = Math.max(1, quantidadeSelecionada - 1);
        document.getElementById('qtd-contador').textContent = String(quantidadeSelecionada);
    });
    document.getElementById('btn-mais-qtd')?.addEventListener('click', () => {
        quantidadeSelecionada = Math.min(MAX_QTD_POR_ITEM, quantidadeSelecionada + 1);
        document.getElementById('qtd-contador').textContent = String(quantidadeSelecionada);
    });

    const produtos = await window.UnderDB.getProdutos('todos');
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    produtoAtual = (id ? produtos.find(p => String(p.id) === String(id)) : produtos[0]) || produtos[0];

    if (!produtoAtual) return;

    document.title = `${produtoAtual.nome} • Loja Modelo`;
    document.getElementById('prod-categoria-bread').textContent = produtoAtual.categorias ? produtoAtual.categorias.nome : 'Coleção';
    document.getElementById('prod-nome-bread').textContent = produtoAtual.nome;
    document.getElementById('prod-nome-destaque').textContent = produtoAtual.nome;
    document.getElementById('prod-preco-destaque').textContent = Number(produtoAtual.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('prod-parcelas').textContent = `ou 3x de ${(Number(produtoAtual.preco) / 3).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} sem juros`;
    document.getElementById('prod-descricao-texto').textContent = produtoAtual.descricao || '';

    const fotos = (produtoAtual.produto_fotos && produtoAtual.produto_fotos.length > 0)
        ? produtoAtual.produto_fotos.map(f => f.url)
        : [produtoAtual.imagem];
    const ph = window.UnderSecurity.gerarPlaceholderModaSVG(produtoAtual.nome);

    const strip = document.getElementById('galeria-strip');
    strip.innerHTML = fotos.map((u, idx) => `
        <div class="min-w-full sm:min-w-[60%] h-[480px] md:h-[640px] flex items-center justify-center p-4 border-r border-tema snap-start">
            <img src="${escapeHTML(u)}" onerror="this.onerror=null;this.src='${ph}'" alt="Foto ${idx + 1}" class="max-h-full max-w-full object-contain">
        </div>
    `).join('');

    const ind = document.getElementById('galeria-indicador');
    if (ind) ind.textContent = `1 / ${fotos.length}`;
    document.getElementById('btn-galeria-prev').onclick = () => {
        slideAtualIndex = Math.max(0, slideAtualIndex - 1);
        strip.children[slideAtualIndex]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        if (ind) ind.textContent = `${slideAtualIndex + 1} / ${fotos.length}`;
    };
    document.getElementById('btn-galeria-next').onclick = () => {
        slideAtualIndex = Math.min(fotos.length - 1, slideAtualIndex + 1);
        strip.children[slideAtualIndex]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        if (ind) ind.textContent = `${slideAtualIndex + 1} / ${fotos.length}`;
    };

    const tamanhos = produtoAtual.tamanhos || ['ÚNICO'];
    tamanhoSelecionado = tamanhos[0];
    document.getElementById('tamanho-selecionado-label').textContent = tamanhoSelecionado;
    const grade = document.getElementById('grade-tamanhos');
    grade.innerHTML = '';
    tamanhos.forEach((t, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `border border-tema py-3 text-xs font-mono uppercase transition-smooth ${idx === 0 ? 'btn-tema-principal font-bold' : 'bg-tema-elevated text-tema-muted'}`;
        b.textContent = t;
        b.onclick = () => {
            grade.querySelectorAll('button').forEach(x => {
                x.className = 'border border-tema py-3 text-xs font-mono uppercase transition-smooth bg-tema-elevated text-tema-muted';
            });
            b.className = 'border border-tema py-3 text-xs font-mono uppercase transition-smooth btn-tema-principal font-bold';
            tamanhoSelecionado = t;
            document.getElementById('tamanho-selecionado-label').textContent = t;
        };
        grade.appendChild(b);
    });

    document.getElementById('btn-comprar-destaque').onclick = () => {
        const carrinho = obterCarrinho();
        const i = carrinho.findIndex(x => String(x.produto.id) === String(produtoAtual.id) && x.tamanho === tamanhoSelecionado);
        if (i > -1) {
            carrinho[i].quantidade += quantidadeSelecionada;
        } else {
            carrinho.push({
                produto: { id: produtoAtual.id, nome: produtoAtual.nome, preco: produtoAtual.preco, imagem: produtoAtual.imagem, produto_fotos: produtoAtual.produto_fotos },
                tamanho: tamanhoSelecionado,
                quantidade: quantidadeSelecionada
            });
        }
        salvarCarrinho(carrinho);
        abrirSidebarCarrinho();
    };

    // Similares
    const simGrid = document.getElementById('produtos-similares-grid');
    produtos.filter(p => String(p.id) !== String(produtoAtual.id)).slice(0, 4).forEach(p => {
        const phSim = window.UnderSecurity.gerarPlaceholderModaSVG(p.nome);
        const c = document.createElement('div');
        c.className = 'flex flex-col bg-tema-card border border-tema overflow-hidden';
        c.innerHTML = `
            <a href="produto.html?id=${encodeURIComponent(p.id)}" class="block aspect-[4/5] bg-zinc-900 overflow-hidden">
                <img src="${escapeHTML(p.imagem)}" onerror="this.onerror=null;this.src='${phSim}'" class="w-full h-full object-cover hover:scale-105 transition-smooth">
            </a>
            <div class="p-4">
                <h4 class="font-black uppercase text-xs truncate mb-1">${escapeHTML(p.nome)}</h4>
                <span class="font-mono text-xs font-bold">${Number(p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
        `;
        simGrid.appendChild(c);
    });

    document.getElementById('form-checkout')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const carrinho = obterCarrinho();
        if (!carrinho.length) return;
        const nome = document.getElementById('checkout-nome').value || 'Cliente';
        let total = 0;
        let msg = `*NOVO PEDIDO • [SUA LOJA]*\n*Cliente:* ${nome}\n\n*ITENS:*\n`;
        carrinho.forEach((it, idx) => {
            const sub = Number(it.produto.preco) * it.quantidade;
            total += sub;
            msg += `${idx + 1}. *${it.produto.nome}* (Tam: ${it.tamanho}) - ${it.quantidade}x = ${sub.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
        });
        msg += `\n*TOTAL: ${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}*`;

        const num = (window.ORBITA_DEMO_CONFIG && window.ORBITA_DEMO_CONFIG.whatsappComercialValmir) || '5585998073964';
        fecharSidebarCarrinho();
        document.getElementById('texto-preview-whatsapp').textContent = msg;
        document.getElementById('btn-abrir-whats-real').href = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
        document.getElementById('btn-quero-catalogo-modal').href = getLinkContratar();
        const modal = document.getElementById('modal-preview-whatsapp');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    });
});
