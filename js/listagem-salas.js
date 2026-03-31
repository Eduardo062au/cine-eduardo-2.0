// ===== LISTAGEM DE SALAS =====
// CRUD presente neste arquivo: READ (listar) + UPDATE (editar) + DELETE (excluir)

// Guarda o ID da sala aguardando ação (exclusão ou edição)
let salaParaExcluir = null;
let salaParaEditar  = null;

document.addEventListener('DOMContentLoaded', function () {
  renderizarSalas();

  // Botões do modal de EXCLUSÃO
  document.getElementById('btn-cancelar-sala').addEventListener('click', fecharModalExclusao);
  document.getElementById('btn-confirmar-sala').addEventListener('click', confirmarExclusaoSala);

  // Botões do modal de EDIÇÃO
  document.getElementById('btn-cancelar-edicao-sala').addEventListener('click', fecharModalEdicao);
  document.getElementById('form-editar-sala').addEventListener('submit', salvarEdicaoSala);
});

// =============================================
// CRUD - READ: Lê e exibe todas as salas
// =============================================
function renderizarSalas() {
  const container = document.getElementById('lista-salas');
  if (!container) return;

  const salas = JSON.parse(localStorage.getItem('salas') || '[]');

  if (salas.length === 0) {
    container.innerHTML = `
      <div class="vazio">
        <span>🏛️</span>
        Nenhuma sala cadastrada ainda.<br>
        <a href="cadastro-salas.html" class="btn btn-primario btn-sm" style="margin-top:1rem; display:inline-block;">Cadastrar Sala</a>
      </div>`;
    return;
  }

  container.innerHTML = '';

  salas.forEach(sala => {
    const card = document.createElement('div');
    card.className = 'col';
    card.innerHTML = `
      <div class="sala-card h-100">
        <div class="sala-card-titulo">🏛️ ${sala.nome}</div>
        <div class="sala-card-meta">
          <span>📺 ${sala.tipo}</span>
          <span>💺 ${sala.capacidade} lugares</span>
        </div>
        <div style="margin-top:0.8rem; text-align:right; display:flex; gap:0.5rem; justify-content:flex-end;">
          <button
            class="btn btn-secundario btn-sm"
            onclick="abrirModalEdicao(${sala.id})"
          >✏️ Editar</button>
          <button
            class="btn btn-danger-ce btn-sm"
            onclick="abrirModalExclusao(${sala.id}, '${sala.nome.replace(/'/g, "\\'")}')"
          >🗑️ Excluir</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// =============================================
// CRUD - UPDATE: Abre o modal de edição
// =============================================
// Busca a sala pelo ID e preenche os campos do formulário de edição
function abrirModalEdicao(id) {
  const salas = JSON.parse(localStorage.getItem('salas') || '[]');

  // Encontra a sala pelo ID
  const sala = salas.find(s => s.id === id);
  if (!sala) return;

  salaParaEditar = id; // Guarda o ID para usar ao salvar

  // Preenche os campos com os dados atuais da sala
  document.getElementById('edit-sala-nome').value       = sala.nome       || '';
  document.getElementById('edit-sala-capacidade').value = sala.capacidade || '';
  document.getElementById('edit-sala-tipo').value       = sala.tipo       || '';

  // Exibe o modal de edição
  document.getElementById('modal-edicao-sala').classList.add('ativo');
}

// Fecha o modal de edição sem salvar
function fecharModalEdicao() {
  document.getElementById('modal-edicao-sala').classList.remove('ativo');
  salaParaEditar = null;
}

// =============================================
// CRUD - UPDATE: Salva as alterações da sala
// =============================================
function salvarEdicaoSala(e) {
  e.preventDefault(); // Impede o comportamento padrão do formulário
  if (!salaParaEditar) return;

  // Coleta os novos valores dos campos
  const nome       = document.getElementById('edit-sala-nome').value.trim();
  const capacidade = document.getElementById('edit-sala-capacidade').value;
  const tipo       = document.getElementById('edit-sala-tipo').value;

  // Validação básica dos campos obrigatórios
  if (!nome || !capacidade || !tipo) {
    alert('Preencha todos os campos!');
    return;
  }

  // Lê a lista atual de salas do localStorage
  const salas = JSON.parse(localStorage.getItem('salas') || '[]');

  // Atualiza apenas a sala cujo ID bate com o selecionado
  // map() percorre o array e retorna um novo array com o item atualizado
  const salasAtualizadas = salas.map(s => {
    if (s.id === salaParaEditar) {
      // Substitui os campos com os novos valores, mantendo o mesmo ID
      return { ...s, nome, capacidade: parseInt(capacidade), tipo };
    }
    return s; // Mantém as demais salas sem alteração
  });

  // Salva a lista atualizada no localStorage
  localStorage.setItem('salas', JSON.stringify(salasAtualizadas));

  fecharModalEdicao(); // Fecha o modal
  renderizarSalas();   // Atualiza a listagem na tela
}

// =============================================
// CRUD - DELETE: Abre modal de confirmação
// =============================================
function abrirModalExclusao(id, nome) {
  salaParaExcluir = id;

  const sessoes = JSON.parse(localStorage.getItem('sessoes') || '[]');
  const temSessao = sessoes.some(s => s.salaId === id);

  document.getElementById('modal-sala-nome').textContent = nome;

  const aviso        = document.getElementById('modal-aviso-sala');
  const btnConfirmar = document.getElementById('btn-confirmar-sala');

  if (temSessao) {
    aviso.textContent = '⚠️ Esta sala possui sessões cadastradas. Exclua as sessões primeiro.';
    aviso.classList.add('visivel');
    btnConfirmar.disabled = true;
    btnConfirmar.style.opacity = '0.4';
  } else {
    aviso.classList.remove('visivel');
    btnConfirmar.disabled = false;
    btnConfirmar.style.opacity = '1';
  }

  document.getElementById('modal-exclusao-sala').classList.add('ativo');
}

function fecharModalExclusao() {
  document.getElementById('modal-exclusao-sala').classList.remove('ativo');
  salaParaExcluir = null;
}

// =============================================
// CRUD - DELETE: Remove a sala do localStorage
// =============================================
function confirmarExclusaoSala() {
  if (!salaParaExcluir) return;

  const salas = JSON.parse(localStorage.getItem('salas') || '[]');
  const salasFiltradas = salas.filter(s => s.id !== salaParaExcluir);
  localStorage.setItem('salas', JSON.stringify(salasFiltradas));

  fecharModalExclusao();
  renderizarSalas();
}
