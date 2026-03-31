// ===== LISTAGEM DE FILMES =====
// CRUD presente neste arquivo: READ (listar) + UPDATE (editar) + DELETE (excluir)

// Guarda o ID do filme aguardando ação (exclusão ou edição)
let filmeParaExcluir = null;
let filmeParaEditar   = null;

document.addEventListener('DOMContentLoaded', function () {
  renderizarFilmes();

  // Botões do modal de EXCLUSÃO
  document.getElementById('btn-cancelar-exclusao').addEventListener('click', fecharModalExclusao);
  document.getElementById('btn-confirmar-exclusao').addEventListener('click', confirmarExclusaoFilme);

  // Botões do modal de EDIÇÃO
  document.getElementById('btn-cancelar-edicao-filme').addEventListener('click', fecharModalEdicao);
  document.getElementById('form-editar-filme').addEventListener('submit', salvarEdicaoFilme);
});

// =============================================
// CRUD - READ: Lê e exibe todos os filmes
// =============================================
function renderizarFilmes() {
  const container = document.getElementById('lista-filmes');
  if (!container) return;

  const filmes = JSON.parse(localStorage.getItem('filmes') || '[]');

  if (filmes.length === 0) {
    container.innerHTML = `
      <div class="vazio">
        <span>🎥</span>
        Nenhum filme cadastrado ainda.<br>
        <a href="cadastro-filmes.html" class="btn btn-primario btn-sm" style="margin-top:1rem; display:inline-block;">Cadastrar Filme</a>
      </div>`;
    return;
  }

  container.innerHTML = '';

  filmes.forEach(filme => {
    const estreia = filme.estreia
      ? new Date(filme.estreia + 'T00:00:00').toLocaleDateString('pt-BR')
      : '';

    const card = document.createElement('div');
    card.className = 'col';
    card.innerHTML = `
      <div class="filme-card h-100">
        <div class="filme-card-header">
          <div class="filme-card-titulo">${filme.titulo}</div>
          <span class="badge-ce">${filme.classificacao || ''}</span>
        </div>
        <div class="filme-card-meta">
          <span>🎭 ${filme.genero || 'Gênero não informado'}</span>
          ${filme.duracao ? `<span>⏱️ ${filme.duracao} min</span>` : ''}
          ${estreia ? `<span>📅 ${estreia}</span>` : ''}
        </div>
        ${filme.descricao
          ? `<div class="filme-card-descricao">${filme.descricao}</div>`
          : '<div class="filme-card-descricao" style="color:#bbb;font-style:italic;">Sem descrição cadastrada.</div>'
        }
        <div style="margin-top:0.8rem; text-align:right; display:flex; gap:0.5rem; justify-content:flex-end;">
          <button
            class="btn btn-secundario btn-sm"
            onclick="abrirModalEdicao(${filme.id})"
          >✏️ Editar</button>
          <button
            class="btn btn-danger-ce btn-sm"
            onclick="abrirModalExclusao(${filme.id}, '${filme.titulo.replace(/'/g, "\\'")}')"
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
// Busca o filme pelo ID e preenche os campos do formulário de edição
function abrirModalEdicao(id) {
  const filmes = JSON.parse(localStorage.getItem('filmes') || '[]');

  // Encontra o filme pelo ID
  const filme = filmes.find(f => f.id === id);
  if (!filme) return;

  filmeParaEditar = id; // Guarda o ID para usar ao salvar

  // Preenche os campos do formulário com os dados atuais do filme
  document.getElementById('edit-filme-titulo').value        = filme.titulo        || '';
  document.getElementById('edit-filme-genero').value        = filme.genero        || '';
  document.getElementById('edit-filme-classificacao').value = filme.classificacao || '';
  document.getElementById('edit-filme-duracao').value       = filme.duracao       || '';
  document.getElementById('edit-filme-estreia').value       = filme.estreia       || '';
  document.getElementById('edit-filme-descricao').value     = filme.descricao     || '';

  // Exibe o modal de edição
  document.getElementById('modal-edicao-filme').classList.add('ativo');
}

// Fecha o modal de edição sem salvar
function fecharModalEdicao() {
  document.getElementById('modal-edicao-filme').classList.remove('ativo');
  filmeParaEditar = null;
}

// =============================================
// CRUD - UPDATE: Salva as alterações do filme
// =============================================
function salvarEdicaoFilme(e) {
  e.preventDefault(); // Impede o comportamento padrão do formulário
  if (!filmeParaEditar) return;

  // Coleta os novos valores dos campos do formulário
  const titulo        = document.getElementById('edit-filme-titulo').value.trim();
  const genero        = document.getElementById('edit-filme-genero').value.trim();
  const classificacao = document.getElementById('edit-filme-classificacao').value;
  const duracao       = document.getElementById('edit-filme-duracao').value;
  const estreia       = document.getElementById('edit-filme-estreia').value;
  const descricao     = document.getElementById('edit-filme-descricao').value.trim();

  // Validação básica dos campos obrigatórios
  if (!titulo || !genero || !classificacao || !duracao || !estreia) {
    alert('Preencha todos os campos obrigatórios!');
    return;
  }

  // Lê a lista atual de filmes do localStorage
  const filmes = JSON.parse(localStorage.getItem('filmes') || '[]');

  // Atualiza apenas o filme cujo ID bate com o selecionado
  // map() percorre o array e retorna um novo array com o item atualizado
  const filmesAtualizados = filmes.map(f => {
    if (f.id === filmeParaEditar) {
      // Substitui os campos com os novos valores, mantendo o mesmo ID
      return { ...f, titulo, genero, classificacao, duracao, estreia, descricao };
    }
    return f; // Mantém os demais filmes sem alteração
  });

  // Salva a lista atualizada no localStorage
  localStorage.setItem('filmes', JSON.stringify(filmesAtualizados));

  fecharModalEdicao();  // Fecha o modal
  renderizarFilmes();   // Atualiza a listagem na tela
}

// =============================================
// CRUD - DELETE: Abre modal de confirmação
// =============================================
function abrirModalExclusao(id, titulo) {
  filmeParaExcluir = id;

  const sessoes = JSON.parse(localStorage.getItem('sessoes') || '[]');
  const temSessao = sessoes.some(s => s.filmeId === id);

  document.getElementById('modal-filme-nome').textContent = titulo;

  const aviso       = document.getElementById('modal-aviso-filme');
  const btnConfirmar = document.getElementById('btn-confirmar-exclusao');

  if (temSessao) {
    aviso.textContent = '⚠️ Este filme possui sessões cadastradas. Exclua as sessões primeiro.';
    aviso.classList.add('visivel');
    btnConfirmar.disabled = true;
    btnConfirmar.style.opacity = '0.4';
  } else {
    aviso.classList.remove('visivel');
    btnConfirmar.disabled = false;
    btnConfirmar.style.opacity = '1';
  }

  document.getElementById('modal-exclusao-filme').classList.add('ativo');
}

function fecharModalExclusao() {
  document.getElementById('modal-exclusao-filme').classList.remove('ativo');
  filmeParaExcluir = null;
}

// =============================================
// CRUD - DELETE: Remove o filme do localStorage
// =============================================
function confirmarExclusaoFilme() {
  if (!filmeParaExcluir) return;

  const filmes = JSON.parse(localStorage.getItem('filmes') || '[]');
  const filmesFiltrados = filmes.filter(f => f.id !== filmeParaExcluir);
  localStorage.setItem('filmes', JSON.stringify(filmesFiltrados));

  fecharModalExclusao();
  renderizarFilmes();
}
