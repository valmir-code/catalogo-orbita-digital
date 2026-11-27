// ==========================================================================
// CONFIGURAÇÃO COMERCIAL E CAMADA DE DADOS DEMO - ÓRBITA DIGITAL
// (100% independente e pronto para demonstrar e vender!)
// ==========================================================================

window.ORBITA_DEMO_CONFIG = {
    nomeAgencia: 'Órbita Digital',
    // Troque pelo SEU número de WhatsApp comercial (com 55 + DDD + número)
    // Assim, quando o dono da loja clicar em "Quero um Catálogo Igual", cai direto no seu WhatsApp!
    whatsappComercialValmir: '5585998073964',
    nomeLojaDemo: 'AURA STUDIO',
    subtituloLojaDemo: 'SUA LOGO E CORES AQUI',
    cidadeDemo: 'Atendimento Online & Loja Física'
};

const STORAGE_CATS_KEY = 'orbita_demo_categorias_v1';
const STORAGE_PRODS_KEY = 'orbita_demo_produtos_v1';
const STORAGE_TEMA_KEY = 'orbita_demo_tema_v1';

// Tema persistente (Escuro Urbano vs Claro Boutique)
(function aplicarTemaSalvo() {
    try {
        const tema = localStorage.getItem(STORAGE_TEMA_KEY);
        if (tema === 'claro') {
            document.documentElement.classList.add('tema-claro');
        }
    } catch {}
})();

window.alternarTemaDemo = function() {
    const html = document.documentElement;
    const virouClaro = html.classList.toggle('tema-claro');
    try {
        localStorage.setItem(STORAGE_TEMA_KEY, virouClaro ? 'claro' : 'escuro');
    } catch {}
    const label = document.getElementById('label-tema-atual');
    if (label) {
        label.textContent = virouClaro ? 'Tema: Boutique (Claro)' : 'Tema: Urbano (Escuro)';
    }
};

// Gera placeholder elegante em SVG data URI caso o cliente esteja sem internet
function gerarPlaceholderModaSVG(titulo, corFundo = '#18181b', corTexto = '#ffffff') {
    const textoLimpo = String(titulo || 'PEÇA DEMO').slice(0, 24).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
        <rect width="800" height="1000" fill="${corFundo}"/>
        <rect x="40" y="40" width="720" height="920" fill="none" stroke="${corTexto}" stroke-opacity="0.18" stroke-width="2"/>
        <text x="400" y="470" font-family="monospace" font-size="22" fill="${corTexto}" fill-opacity="0.5" text-anchor="middle" letter-spacing="4">FOTO DO SEU PRODUTO</text>
        <text x="400" y="520" font-family="sans-serif" font-weight="bold" font-size="32" fill="${corTexto}" text-anchor="middle">${textoLimpo}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const CATEGORIAS_INICIAIS = [
    { id: 'cat-1', nome: 'Vestidos & Conjuntos', slug: 'feminino', ordem: 1, ativa: true },
    { id: 'cat-2', nome: 'Camisetas & Urbano', slug: 'camisetas', ordem: 2, ativa: true },
    { id: 'cat-3', nome: 'Calças & Alfaiataria', slug: 'calcas', ordem: 3, ativa: true },
    { id: 'cat-4', nome: 'Acessórios & Bolsas', slug: 'acessorios', ordem: 4, ativa: true }
];

const PRODUTOS_INICIAIS = [
    {
        id: 'prod-1',
        nome: 'Conjunto Alfaiataria Linho Off-White',
        categoria: 'feminino',
        preco: 189.90,
        tamanhos: ['P', 'M', 'G'],
        badge: 'MAIS VENDIDO',
        descricao: 'Conjunto feminino em linho misto de toque macio e caimento estruturado. Ideal para festas de fim de ano e looks elegantes.',
        imagem: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-2',
        nome: 'Vestido Midi Cetim Elegance',
        categoria: 'feminino',
        preco: 219.90,
        tamanhos: ['PP', 'P', 'M', 'G'],
        badge: 'LANÇAMENTO',
        descricao: 'Vestido midi com alças reguláveis, decote suave e tecido acetinado premium que não marca.',
        imagem: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-3',
        nome: 'Blazer Oversized Minimal Preto',
        categoria: 'feminino',
        preco: 249.90,
        tamanhos: ['P', 'M', 'G', 'GG'],
        badge: 'PREMIUM',
        descricao: 'Blazer forrado com modelagem moderna levemente alongada, botões forrados e bolsos frontais.',
        imagem: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-4',
        nome: 'Camiseta Heavy Cotton Boxy Preta',
        categoria: 'camisetas',
        preco: 119.90,
        tamanhos: ['P', 'M', 'G', 'GG'],
        badge: 'ESSENCIAL',
        descricao: 'Camiseta em algodão penteado fio 26.1 de alta gramatura, gola canelada estruturada e caimento streetwear.',
        imagem: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-5',
        nome: 'Camisa Tricot Texturizada Areia',
        categoria: 'camisetas',
        preco: 159.90,
        tamanhos: ['M', 'G', 'GG'],
        badge: 'NOVA COLEÇÃO',
        descricao: 'Camisa polo aberta em tricot leve respirável, perfeita para composições casuais sofisticadas.',
        imagem: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-6',
        nome: 'Calça Wide Leg Jeans Estonada',
        categoria: 'calcas',
        preco: 179.90,
        tamanhos: ['PP', 'P', 'M', 'G'],
        badge: '',
        descricao: 'Jeans 100% algodão cintura alta com corte wide leg confortável que valoriza a silhueta.',
        imagem: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    },
    {
        id: 'prod-7',
        nome: 'Calça Alfaiataria Reta Creme',
        categoria: 'calcas',
        preco: 169.90,
        tamanhos: ['P', 'M', 'G', 'GG'],
        badge: '',
        descricao: 'Calça de alfaiataria com pregas frontais, passantes para cinto e tecido fluido que não amassa fácil.',
        imagem: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80', ordem: 0 }
        ],
        ativo: true
    },
    {
        id: 'prod-8',
        nome: 'Bolsa Tiracolo Couro Eco Minimal',
        categoria: 'acessorios',
        preco: 139.90,
        tamanhos: ['ÚNICO'],
        badge: 'ÚLTIMAS PEÇAS',
        descricao: 'Bolsa estruturada com fecho magnético dourado, alça ajustável e divisória interna com zíper.',
        imagem: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
        produto_fotos: [
            { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', ordem: 0 },
            { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', ordem: 1 }
        ],
        ativo: true
    }
];

function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
}

function sanitizeText(str, maxLen = 150) {
    if (!str) return '';
    return String(str).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultilineText(str, maxLen = 1000) {
    if (!str) return '';
    return String(str).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function sanitizeSlug(str) {
    if (!str) return '';
    return String(str)
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

function sanitizeImageUrl(url, fallbackTitle = 'PEÇA DEMO') {
    const fb = gerarPlaceholderModaSVG(fallbackTitle);
    if (!url || typeof url !== 'string') return fb;
    const u = url.trim();
    if (/^(https?:\/\/[^\s"'<>]+)$/i.test(u)) return u;
    if (/^data:image\/(jpeg|jpg|png|webp|svg\+xml);/i.test(u)) return u;
    if (/^(\.\/|\.\.\/|\/)[a-zA-Z0-9_./\-\s()%]+$/i.test(u) && !u.includes('..//')) return u;
    return fb;
}

function validarPreco(valor) {
    const num = Number(valor);
    if (!Number.isFinite(num) || num < 0.01 || num > 100000) return null;
    return Math.round(num * 100) / 100;
}

function sanitizarTamanhos(lista) {
    if (!Array.isArray(lista) || lista.length === 0) return ['ÚNICO'];
    const limpos = [];
    for (const item of lista) {
        const t = sanitizeText(item, 12).toUpperCase();
        if (t && !limpos.includes(t)) limpos.push(t);
    }
    return limpos.length > 0 ? limpos.slice(0, 10) : ['ÚNICO'];
}

window.UnderSecurity = Object.freeze({
    escapeHTML,
    sanitizeText,
    sanitizeMultilineText,
    sanitizeSlug,
    sanitizeImageUrl,
    validarPreco,
    sanitizarTamanhos,
    gerarPlaceholderModaSVG
});

// Camada de Dados Sandbox (Cada visitante/lojista pode testar à vontade sem afetar outros!)
window.UnderDB = {
    modoDemo: true,

    restaurarPadraoDemo: function() {
        try {
            localStorage.removeItem(STORAGE_CATS_KEY);
            localStorage.removeItem(STORAGE_PRODS_KEY);
        } catch {}
    },

    getCategorias: async function() {
        try {
            const salvo = localStorage.getItem(STORAGE_CATS_KEY);
            if (salvo) {
                const parsed = JSON.parse(salvo);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch {}
        return JSON.parse(JSON.stringify(CATEGORIAS_INICIAIS));
    },

    salvarCategoria: async function(cat) {
        const cats = await this.getCategorias();
        const nome = sanitizeText(cat && cat.nome, 80);
        const slug = sanitizeSlug((cat && cat.slug) || nome);
        if (!nome || !slug) throw new Error('Informe um nome válido para a categoria.');

        const nova = {
            id: 'cat-' + Date.now().toString(36),
            nome,
            slug,
            ordem: cats.length + 1,
            ativa: true
        };
        cats.push(nova);
        localStorage.setItem(STORAGE_CATS_KEY, JSON.stringify(cats));
        return nova;
    },

    removerCategoria: async function(id) {
        let cats = await this.getCategorias();
        cats = cats.filter(c => String(c.id) !== String(id));
        localStorage.setItem(STORAGE_CATS_KEY, JSON.stringify(cats));
        return true;
    },

    getProdutos: async function(categoriaSlug = 'todos') {
        const categorias = await this.getCategorias();
        let lista = null;

        try {
            const salvo = localStorage.getItem(STORAGE_PRODS_KEY);
            if (salvo) {
                const parsed = JSON.parse(salvo);
                if (Array.isArray(parsed) && parsed.length > 0) lista = parsed;
            }
        } catch {}

        if (!lista) {
            lista = JSON.parse(JSON.stringify(PRODUTOS_INICIAIS));
        }

        const normalizados = lista.map(p => {
            const cat = categorias.find(c => c.slug === p.categoria || c.id === p.categoria) || {
                id: 'cat-geral',
                nome: (p.categoria || 'Coleção').toUpperCase(),
                slug: sanitizeSlug(p.categoria) || 'geral'
            };
            const imgPrincipal = sanitizeImageUrl(p.imagem, p.nome);
            const fotos = Array.isArray(p.produto_fotos) && p.produto_fotos.length > 0
                ? p.produto_fotos.map((f, i) => ({ url: sanitizeImageUrl(f.url, p.nome), ordem: i }))
                : [{ url: imgPrincipal, ordem: 0 }];

            return {
                ...p,
                categoria_id: cat.id,
                categorias: cat,
                imagem: imgPrincipal,
                produto_fotos: fotos
            };
        });

        if (categoriaSlug && categoriaSlug !== 'todos') {
            return normalizados.filter(p => p.categorias.slug === categoriaSlug || p.categoria === categoriaSlug);
        }
        return normalizados;
    },

    salvarProduto: async function(produto) {
        const prods = await this.getProdutos('todos');
        const nome = sanitizeText(produto && produto.nome, 150);
        const preco = validarPreco(produto && produto.preco);
        if (!nome || preco === null) throw new Error('Preencha nome e preço válidos.');

        const imgSegura = sanitizeImageUrl(produto.imagem, nome);
        const itemSalvar = {
            id: produto.id || ('prod-' + Date.now().toString(36)),
            nome,
            categoria: sanitizeSlug(produto.categoria) || 'feminino',
            preco,
            tamanhos: sanitizarTamanhos(produto.tamanhos),
            badge: sanitizeText(produto.badge || 'NOVO', 24),
            descricao: sanitizeMultilineText(produto.descricao || '', 1000),
            imagem: imgSegura,
            produto_fotos: [{ url: imgSegura, ordem: 0 }],
            ativo: true
        };

        const idx = prods.findIndex(p => String(p.id) === String(itemSalvar.id));
        if (idx >= 0) {
            // Mantém segunda foto original se não trocou a foto principal
            if (prods[idx].imagem === imgSegura && prods[idx].produto_fotos && prods[idx].produto_fotos.length > 1) {
                itemSalvar.produto_fotos = prods[idx].produto_fotos;
            }
            prods[idx] = itemSalvar;
        } else {
            prods.unshift(itemSalvar);
        }

        const limposParaStorage = prods.map(({ categorias, categoria_id, ...rest }) => rest);
        localStorage.setItem(STORAGE_PRODS_KEY, JSON.stringify(limposParaStorage));
        return itemSalvar;
    },

    removerProduto: async function(id) {
        let prods = await this.getProdutos('todos');
        prods = prods.filter(p => String(p.id) !== String(id));
        const limpos = prods.map(({ categorias, categoria_id, ...rest }) => rest);
        localStorage.setItem(STORAGE_PRODS_KEY, JSON.stringify(limpos));
        return true;
    }
};
