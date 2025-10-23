// -----------------------------
// Modelo de domínio
// -----------------------------
class Funcionario {
  constructor(id, nome, idade, cargo, salario) {
    this._id = id;
    this._nome = nome;
    this._idade = Number(idade);
    this._cargo = cargo;
    this._salario = Number(salario);
  }

  get id() { return this._id; }
  get nome() { return this._nome; }
  get idade() { return this._idade; }
  get cargo() { return this._cargo; }
  get salario() { return this._salario; }

  set nome(v) { this._nome = String(v).trim(); }
  set idade(v) { this._idade = Number(v); }
  set cargo(v) { this._cargo = String(v).trim(); }
  set salario(v) { this._salario = Number(v); }

  toString() {
    return `${this._nome} (${this._cargo}) - R$ ${this._salario.toFixed(2)}`;
  }
}

// -----------------------------
// Estado e utilitários
// -----------------------------
const state = {
  funcionarios: [],
  editandoId: null,
};

const el = (sel) => document.querySelector(sel);
const formatBRL = (n) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(n || 0));

// -----------------------------
// LocalStorage Helpers
// -----------------------------
const STORAGE_KEY = 'funcionarios_db';

// salva no localStorage
const salvarLocalStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.funcionarios));
};

// carrega do localStorage
const carregarLocalStorage = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    const lista = JSON.parse(data);
    state.funcionarios = lista.map(
      (f) => new Funcionario(f._id, f._nome, f._idade, f._cargo, f._salario)
    );
  }
};

// -----------------------------
// Referências DOM
// -----------------------------
const form = el('#form-funcionario');
const inputNome = el('#nome');
const inputIdade = el('#idade');
const inputCargo = el('#cargo');
const inputSalario = el('#salario');

const tbody = el('#tabela-funcionarios tbody');
const saidaRelatorios = el('#saida-relatorios');

// -----------------------------
// Renderização
// -----------------------------
const renderTabela = () => {
  tbody.innerHTML = '';

  state.funcionarios.forEach((f) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${f.nome}</td>
      <td>${f.idade}</td>
      <td>${f.cargo}</td>
      <td>${formatBRL(f.salario)}</td>
      <td class="actions"></td>
    `;

    const actionsTd = tr.querySelector('.actions');

    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.onclick = () => carregarParaEdicao(f.id);

    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = 'Excluir';
    btnExcluir.classList.add('delete');
    btnExcluir.onclick = () => excluirFuncionario(f.id);

    actionsTd.appendChild(btnEditar);
    actionsTd.appendChild(btnExcluir);

    tbody.appendChild(tr);
  });

  renderRelatorios();
};

// -----------------------------
// Cadastro / Edição
// -----------------------------
const limparFormulario = () => {
  form.reset();
  state.editandoId = null;
  form.querySelector('button[type="submit"]').textContent = 'Cadastrar';
};

const carregarParaEdicao = (id) => {
  const f = state.funcionarios.find((x) => x.id === id);
  if (!f) return;

  inputNome.value = f.nome;
  inputIdade.value = f.idade;
  inputCargo.value = f.cargo;
  inputSalario.value = f.salario;

  state.editandoId = id;
  form.querySelector('button[type="submit"]').textContent = 'Salvar Alterações';
};

const excluirFuncionario = (id) => {
  state.funcionarios = state.funcionarios.filter((f) => f.id !== id);
  salvarLocalStorage();
  renderTabela();
};

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nome = inputNome.value.trim();
  const idade = Number(inputIdade.value);
  const cargo = inputCargo.value.trim();
  const salario = Number(inputSalario.value);

  if (!nome || !idade || !cargo || !salario) {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  if (state.editandoId !== null) {
    const f = state.funcionarios.find((x) => x.id === state.editandoId);
    if (f) {
      f.nome = nome;
      f.idade = idade;
      f.cargo = cargo;
      f.salario = salario;
    }
  } else {
    const novoId = Date.now();
    const f = new Funcionario(novoId, nome, idade, cargo, salario);
    state.funcionarios.push(f);
  }

  salvarLocalStorage();
  limparFormulario();
  renderTabela();
});

// -----------------------------
// Relatórios (map, filter, reduce)
// -----------------------------
const relatorioSalarioMaiorQue5000 = () =>
  state.funcionarios.filter((f) => f.salario > 5000);

const relatorioMediaSalarial = () => {
  const total = state.funcionarios.reduce((acc, f) => acc + f.salario, 0);
  const qtd = state.funcionarios.length || 1;
  return total / qtd;
};

const relatorioCargosUnicos = () => {
  const cargos = state.funcionarios.map((f) => f.cargo);
  return [...new Set(cargos)];
};

const relatorioNomesMaiusculos = () =>
  state.funcionarios.map((f) => f.nome.toUpperCase());

const renderRelatorios = () => {
  const lista5000 = relatorioSalarioMaiorQue5000();
  const media = relatorioMediaSalarial();
  const cargos = relatorioCargosUnicos();
  const nomesUP = relatorioNomesMaiusculos();

  saidaRelatorios.innerHTML = `
    <div style="margin-top:10px">
      <p><strong>Média salarial:</strong> ${formatBRL(media)}</p>
      <p><strong>Cargos únicos:</strong> ${cargos.join(', ') || '—'}</p>
      <p><strong>Nomes em MAIÚSCULO:</strong> ${nomesUP.join(', ') || '—'}</p>
      <details style="margin-top:10px">
        <summary><strong>Funcionários com salário > R$ 5.000</strong> (${lista5000.length})</summary>
        ${
          lista5000.length
            ? `<ul>${lista5000.map((f) => `<li>${f.nome} — ${f.cargo} — ${formatBRL(f.salario)}</li>`).join('')}</ul>`
            : '<p>— Nenhum encontrado —</p>'
        }
      </details>
    </div>
  `;
};

// -----------------------------
// Inicialização
// -----------------------------
document.addEventListener('DOMContentLoaded', () => {
  carregarLocalStorage(); // carrega dados ao iniciar
  renderTabela();
});
