let carrinho = [];
let descontoAtivo = 0; // Armazena a porcentagem (ex: 0.10 para 10%)

// Cupons válidos
const cuponsValidos = {
    'HACKER10': 0.10,
    'CYBER20': 0.20
};

function aplicarCupom() {
    const input = document.getElementById('input-cupom');
    const msg = document.getElementById('msg-cupom');
    const codigo = input.value.trim().toUpperCase();

    if (cuponsValidos[codigo]) {
        descontoAtivo = cuponsValidos[codigo];
        msg.innerText = `Cupom aplicado! Desconto de ${descontoAtivo * 100}%`;
        msg.style.color = "#00ff88"; // Verde Neon
        renderizarCarrinho(); 
    } else {
        descontoAtivo = 0;
        msg.innerText = "Cupom inválido ou expirado.";
        msg.style.color = "#ff4d4d";
        renderizarCarrinho();
    }
}

function adicionarAoCarrinho() {
    const selectPizza = document.getElementById('pizza');
    const nomePizza = selectPizza.value;
    const precoBase = parseFloat(selectPizza.options[selectPizza.selectedIndex].getAttribute('data-preco'));
    const quantidade = parseInt(document.getElementById('quantidade').value);
    
    // NOVA FUNÇÃO: Captura a observação
    const observacao = document.getElementById('observacoes').value.trim();

    let extras = [];
    let precoAdicionais = 0;
    const checkboxes = document.querySelectorAll('input[name="adicional"]:checked');
    
    checkboxes.forEach((cb) => {
        extras.push(cb.value);
        precoAdicionais += parseFloat(cb.getAttribute('data-preco'));
    });

    if (quantidade < 1) {
        alert("A quantidade mínima é 1.");
        return;
    }

    const precoFinalUnitario = precoBase + precoAdicionais;

    const novoItem = {
        id: Date.now(),
        nome: nomePizza,
        adicionais: extras,
        observacao: observacao, // Adicionado ao objeto
        preco: precoFinalUnitario,
        quantidade: quantidade,
        subtotal: precoFinalUnitario * quantidade
    };

    carrinho.push(novoItem);
    renderizarCarrinho();
    
    // Reseta campos após adicionar
    document.getElementById('quantidade').value = 1;
    document.getElementById('observacoes').value = ""; // Limpa a observação
    checkboxes.forEach(cb => cb.checked = false);
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    renderizarCarrinho();
}

function renderizarCarrinho() {
    const listaUl = document.getElementById('lista-itens');
    const totalSpan = document.getElementById('total-pedido');
    
    listaUl.innerHTML = '';
    let subtotalBruto = 0;

    carrinho.forEach(item => {
        subtotalBruto += item.subtotal;
        
        const textoAdicionais = item.adicionais.length > 0 
            ? ` <small style="color: #888;">(+ ${item.adicionais.join(', ')})</small>` 
            : '';
            
        // NOVA FUNÇÃO: Exibe a observação no resumo da lista
        const textoObs = item.observacao 
            ? `<div style="color: var(--neon-pink); font-size: 0.8rem; font-style: italic;">Obs: ${item.observacao}</div>` 
            : '';

        const li = document.createElement('li');
        li.style.flexDirection = "column"; // Ajustado para a observação caber embaixo
        li.style.alignItems = "flex-start";
        
        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; width: 100%;">
                <span><strong>${item.quantidade}x</strong> ${item.nome}${textoAdicionais}</span>
                <span>R$ ${item.subtotal.toFixed(2)} 
                    <button type="button" onclick="removerDoCarrinho(${item.id})" style="border:none; background:none; color:#ff4d4d; cursor:pointer; font-weight:bold; margin-left:10px;">✖</button>
                </span>
            </div>
            ${textoObs}
        `;
        listaUl.appendChild(li);
    });

    const valorDesconto = subtotalBruto * descontoAtivo;
    const valorFinal = subtotalBruto - valorDesconto;

    if (descontoAtivo > 0) {
        totalSpan.innerHTML = `<span style="text-decoration: line-through; color: #888; font-size: 0.9rem;">R$ ${subtotalBruto.toFixed(2)}</span> R$ ${valorFinal.toFixed(2)}`;
    } else {
        totalSpan.innerText = valorFinal.toFixed(2);
    }
}

// --- FUNÇÃO DE FINALIZAÇÃO ATUALIZADA ---
document.getElementById('form-pedido').addEventListener('submit', function(event) {
    event.preventDefault();
    
    if (carrinho.length === 0) { 
        alert("⚠️ Seu carrinho está vazio! Adicione uma pizza primeiro."); 
        return; 
    }

    const subtotalBruto = carrinho.reduce((acc, item) => acc + item.subtotal, 0);
    const totalFinal = (subtotalBruto * (1 - descontoAtivo)).toFixed(2);
    
    const nomeCliente = document.getElementById('nome').value;
    const enderecoCliente = document.getElementById('endereco').value;

    // NOVA FUNÇÃO: Consolida as observações para o modal
    const todasObservacoes = carrinho
        .map(item => item.observacao ? `${item.nome}: ${item.observacao}` : null)
        .filter(obs => obs !== null)
        .join(' | ');

    // Preenche as informações no Modal
    document.getElementById('confirm-nome').innerText = nomeCliente;
    document.getElementById('confirm-endereco').innerText = enderecoCliente;
    document.getElementById('confirm-total').innerText = totalFinal;
    
    // Exibe observações no modal se existirem, senão coloca "Nenhuma"
    const confirmObs = document.getElementById('confirm-obs');
    if(confirmObs) {
        confirmObs.innerText = todasObservacoes || "Nenhuma";
    }

    const modal = document.getElementById('modal-sucesso');
    modal.style.display = 'flex';

    // Limpa os dados
    carrinho = [];
    descontoAtivo = 0;
    this.reset();
    document.getElementById('msg-cupom').innerText = "";
    renderizarCarrinho();
});

function fecharModal() {
    document.getElementById('modal-sucesso').style.display = 'none';
}