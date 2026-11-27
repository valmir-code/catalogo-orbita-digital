// ==========================================================================
// ADMIN.JS - PAINEL DEMONSTRATIVO INTERATIVO (SANDBOX PARA CLIENTES TESTAREM)
// ==========================================================================

let produtos = [];
let categorias = [];
let imagemAtualBase64 = '';
const sec = window.UnderSecurity;

document.addEventListener('DOMContentLoaded', async () => {
    inicializarAbas();
    inicializarFormularios();
    await recarregarTudo();

    document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
        window.UnderDB.restaurarPadraoDemo();
        await recarregarTudo();
        alert('Catálogo restaurado com as peças de demonstração originais!');
    });
});

async function recarregarTudo() {
    categorias = await window.UnderDB.getCategorias();
    produtos = await window.UnderDB.getProdutos('todos');
    renderizarCategorias();
    renderizarProdutos();
}

function inicializarAbas() {
    const btns = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    btns.forEach(btn => {
        btn.onclick = () => {
            const target = btn.getAttribute('data-tab');
            btns.forEach(b => {
                b.classList.remove('border-white', 'text-white');
                b.classList.add('border-transparent', 'text-zinc-500');
            });
            btn.classList.add('border-white', 'text-white');
            btn.classList.remove('border-transparent', 'text-zinc-500');
            contents.forEach(c => c.classList.toggle('hidden', c.id !== `tab-${target}`));
        };
    });
}

function renderizarProdutos() {
    const tbody = document.getElementById('lista-produtos-adm');
    if (!tbody) return;
    tbody.innerHTML = '';

    produtos.forEach(p => {
        const ph = sec.gerarPlaceholderModaSVG(p.nome);
        const tr = document.createElement('tr');
        tr.className = 'border-b border-zinc-800 hover:bg-zinc-900 transition-smooth';
        tr.innerHTML = `
            <td class="py-3 px-4 flex items-center gap-3">
                <img src="${sec.escapeHTML(p.imagem)}" onerror="this.onerror=null;this.src='${ph}'" class="w-11 h-14 object-cover border border-zinc-700">
                <span class="font-bold text-xs uppercase">${sec.escapeHTML(p.nome)}</span>
            </td>
            <td class="py-3 px-4 font-mono text-xs text-zinc-400 uppercase">${sec.escapeHTML(p.categorias ? p.categorias.nome : p.categoria)}</td>
            <td class="py-3 px-4 font-mono text-xs font-bold text-emerald-400">${Number(p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
            <td class="py-3 px-4 font-mono text-xs text-zinc-300">${(p.tamanhos || []).map(sec.escapeHTML).join(', ')}</td>
            <td class="py-3 px-4 text-right space-x-3">
                <button type="button" class="text-xs font-mono uppercase text-zinc-300 hover:text-white btn-editar" data-id="${sec.escapeHTML(p.id)}">Editar</button>
                <button type="button" class="text-xs font-mono uppercase text-red-400 hover:text-red-300 btn-excluir" data-id="${sec.escapeHTML(p.id)}">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-editar').forEach(b => b.onclick = () => abrirEdicao(b.dataset.id));
    tbody.querySelectorAll('.btn-excluir').forEach(b => b.onclick = async () => {
        if (!confirm('Remover esta peça da demonstração?')) return;
        await window.UnderDB.removerProduto(b.dataset.id);
        await recarregarTudo();
    });
}

function renderizarCategorias() {
    const tbody = document.getElementById('lista-categorias-adm');
    const select = document.getElementById('prod-categoria');
    if (tbody) {
        tbody.innerHTML = '';
        categorias.forEach(c => {
            const tr = document.createElement('tr');
            tr.className = 'border-b border-zinc-800';
            tr.innerHTML = `
                <td class="py-3 px-4 font-bold text-xs uppercase">${sec.escapeHTML(c.nome)}</td>
                <td class="py-3 px-4 font-mono text-xs text-zinc-400">${sec.escapeHTML(c.slug)}</td>
                <td class="py-3 px-4 text-right">
                    <button type="button" class="text-xs font-mono uppercase text-red-400 btn-rm-cat" data-id="${sec.escapeHTML(c.id)}">Remover</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        tbody.querySelectorAll('.btn-rm-cat').forEach(b => b.onclick = async () => {
            await window.UnderDB.removerCategoria(b.dataset.id);
            await recarregarTudo();
        });
    }
    if (select) {
        select.innerHTML = categorias.map(c => `<option value="${sec.escapeHTML(c.slug)}">${sec.escapeHTML(c.nome.toUpperCase())}</option>`).join('');
    }
}

function inicializarFormularios() {
    const modal = document.getElementById('modal-produto');
    const formProd = document.getElementById('form-produto');
    const inputImg = document.getElementById('prod-arquivo-imagem');
    const previewBox = document.getElementById('preview-imagem-container');
    const previewImg = document.getElementById('prod-preview-img');

    document.getElementById('btn-novo-produto')?.addEventListener('click', () => {
        formProd.reset();
        document.getElementById('form-produto-id').value = '';
        imagemAtualBase64 = '';
        previewBox.classList.add('hidden');
        document.getElementById('modal-titulo').textContent = 'CADASTRAR NOVA PEÇA';
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    });

    document.getElementById('fechar-modal-produto')?.addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    });

    inputImg?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const max = 900;
                let w = img.width, h = img.height;
                if (w > h && w > max) { h = Math.round(h * max / w); w = max; }
                else if (h > max) { w = Math.round(w * max / h); h = max; }
                canvas.width = w;
                canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                imagemAtualBase64 = canvas.toDataURL('image/jpeg', 0.78);
                previewImg.src = imagemAtualBase64;
                previewBox.classList.remove('hidden');
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });

    formProd?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('form-produto-id').value.trim();
        const nome = document.getElementById('prod-nome').value;
        const categoria = document.getElementById('prod-categoria').value;
        const preco = document.getElementById('prod-preco').value;
        const descricao = document.getElementById('prod-descricao').value;
        const tamanhos = Array.from(document.querySelectorAll('input[name="tamanho"]:checked')).map(c => c.value);

        const existente = id ? produtos.find(p => String(p.id) === id) : null;
        await window.UnderDB.salvarProduto({
            id: id || undefined,
            nome,
            categoria,
            preco,
            tamanhos,
            descricao,
            imagem: imagemAtualBase64 || (existente ? existente.imagem : '')
        });
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        await recarregarTudo();
    });

    document.getElementById('form-categoria')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = document.getElementById('cat-nome').value;
        await window.UnderDB.salvarCategoria({ nome });
        e.target.reset();
        await recarregarTudo();
    });
}

function abrirEdicao(id) {
    const p = produtos.find(x => String(x.id) === String(id));
    if (!p) return;
    document.getElementById('form-produto-id').value = p.id;
    document.getElementById('prod-nome').value = p.nome;
    document.getElementById('prod-categoria').value = p.categorias ? p.categorias.slug : p.categoria;
    document.getElementById('prod-preco').value = p.preco;
    document.getElementById('prod-descricao').value = p.descricao || '';
    imagemAtualBase64 = p.imagem || '';
    document.getElementById('prod-preview-img').src = imagemAtualBase64;
    document.getElementById('preview-imagem-container').classList.remove('hidden');

    document.querySelectorAll('input[name="tamanho"]').forEach(chk => {
        chk.checked = Array.isArray(p.tamanhos) && p.tamanhos.includes(chk.value);
    });

    document.getElementById('modal-titulo').textContent = 'EDITAR PEÇA';
    const modal = document.getElementById('modal-produto');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}
