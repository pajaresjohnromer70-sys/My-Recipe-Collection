// ===== SELECTORS =====
const qs = s => document.querySelector(s);

const recipesGrid = qs('#recipesGrid');
const emptyState = qs('#emptyState');
const newBtn = qs('#newBtn');
const modal = qs('#modal');
const viewModal = qs('#viewModal');
const closeModal = qs('#closeModal');
const closeView = qs('#closeView');
const recipeForm = qs('#recipeForm');
const deleteBtn = qs('#deleteBtn');
const searchInput = qs('#searchInput');
const viewBody = qs('#viewBody');

let recipes = [];

// ===== UTILITIES =====
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function saveToStorage() {
  localStorage.setItem('my_recipes', JSON.stringify(recipes));
}

function loadFromStorage() {
  const data = localStorage.getItem('my_recipes');
  if (data) {
    recipes = JSON.parse(data);
  } else {
    recipes = [];
  }
}

// ===== RENDER =====
function renderRecipes(filter = '') {
  recipesGrid.innerHTML = '';
  const filtered = recipes.filter(r =>
    (r.title + r.category + r.ingredients + r.instructions + (r.notes || ''))
      .toLowerCase()
      .includes(filter.toLowerCase())
  );

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  filtered.forEach(r => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${r.image || 'https://via.placeholder.com/400x250?text=No+Image'}" alt="${r.title}">
      <div class="card-content">
        <h3>${r.title}</h3>
        <div class="meta">${r.category}</div>
        <div class="actions">
          <button class="btn" onclick="viewRecipe('${r.id}')">View</button>
          <button class="btn" onclick="editRecipe('${r.id}')">Edit</button>
        </div>
      </div>`;
    recipesGrid.appendChild(card);
  });
}

// ===== MODALS =====
function openModal() {
  modal.setAttribute('aria-hidden', 'false');
}
function closeAllModals() {
  modal.setAttribute('aria-hidden', 'true');
  viewModal.setAttribute('aria-hidden', 'true');
}
function openViewModal() {
  viewModal.setAttribute('aria-hidden', 'false');
}

// ===== NEW / EDIT =====
function addNewRecipe() {
  recipeForm.reset();
  recipeForm.idField = '';
  deleteBtn.style.display = 'none';
  openModal();
}

function editRecipe(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;
  recipeForm.elements['id'].value = recipe.id;
  recipeForm.elements['title'].value = recipe.title;
  recipeForm.elements['category'].value = recipe.category;
  recipeForm.elements['ingredients'].value = recipe.ingredients;
  recipeForm.elements['instructions'].value = recipe.instructions;
  recipeForm.elements['notes'].value = recipe.notes || '';
  deleteBtn.style.display = 'inline-block';
  openModal();
}

// ===== VIEW =====
function viewRecipe(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  viewBody.innerHTML = `
    <h2>${r.title}</h2>
    <p class="meta">${r.category}</p>
    ${r.image ? `<img src="${r.image}" style="width:100%;border-radius:8px;margin:10px 0;">` : ''}
    <h3>Ingredients</h3>
    <ul>${r.ingredients.split('\n').map(i => `<li>${i}</li>`).join('')}</ul>
    <h3>Instructions</h3>
    <p>${r.instructions.replace(/\n/g, '<br>')}</p>
    ${r.notes ? `<h4>Notes</h4><p>${r.notes}</p>` : ''}
  `;
  openViewModal();
}

// ===== SAVE =====
recipeForm.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(recipeForm);
  const id = fd.get('id') || uid();
  const file = fd.get('imageFile');

  const existing = recipes.find(r => r.id === id);
  const oldImage = existing ? existing.image : '';

  const recipeData = {
    id,
    title: fd.get('title').trim(),
    category: fd.get('category'),
    ingredients: fd.get('ingredients').trim(),
    instructions: fd.get('instructions').trim(),
    notes: fd.get('notes').trim(),
    image: oldImage
  };

  function finishSave(imageData = null) {
    if (imageData) recipeData.image = imageData;
    const index = recipes.findIndex(r => r.id === id);
    if (index >= 0) recipes[index] = recipeData;
    else recipes.unshift(recipeData);
    saveToStorage();
    renderRecipes(searchInput.value);
    closeAllModals();
  }

  // handle image upload
  if (file && file.size > 0) {
    const reader = new FileReader();
    reader.onload = () => finishSave(reader.result);
    reader.onerror = () => finishSave();
    reader.readAsDataURL(file);
  } else {
    finishSave();
  }
});

// ===== DELETE =====
deleteBtn.addEventListener('click', () => {
  const id = recipeForm.elements['id'].value;
  if (!id) return;
  if (!confirm('Delete this recipe?')) return;
  recipes = recipes.filter(r => r.id !== id);
  saveToStorage();
  renderRecipes(searchInput.value);
  closeAllModals();
});

// ===== SEARCH =====
searchInput.addEventListener('input', e => renderRecipes(e.target.value));

// ===== EVENTS =====
newBtn.addEventListener('click', addNewRecipe);
closeModal.addEventListener('click', closeAllModals);
closeView.addEventListener('click', closeAllModals);
window.addEventListener('click', e => {
  if (e.target === modal || e.target === viewModal) closeAllModals();
});

// ===== INIT =====
loadFromStorage();
renderRecipes();

// make functions global for inline onclick
window.viewRecipe = viewRecipe;
window.editRecipe = editRecipe;
