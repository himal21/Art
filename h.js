document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.remove("edit-mode");
  loadSavedArt();
  setupDragAndDrop();
  setupViewEditToggle();
});

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

/* View/Edit */
function setupViewEditToggle(){
  const viewBtn = document.getElementById("viewModeBtn");
  const editBtn = document.getElementById("editModeBtn");
  if(!viewBtn || !editBtn) return;

  viewBtn.addEventListener("click", () => { document.body.classList.remove("edit-mode"); refreshGallery(); });
  editBtn.addEventListener("click", () => { document.body.classList.add("edit-mode"); refreshGallery(); });
}

/* Upload */
function uploadArt() {
  const input = document.getElementById('fileInput');
  const files = input.files;
  const titleInput = document.getElementById('titleInput');
  const titleValue = titleInput.value.trim();

  if (!files.length) return alert('Please select an image or drag & drop one.');
  if (!titleValue)   return alert('Please enter a title for your image.');

  handleFiles(files, titleValue);
  input.value = "";
  titleInput.value = "";
}

function handleFiles(files, title = "") {
  let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
  for (let file of files) {
    if (!file.type.startsWith('image/')) continue;
    const reader = new FileReader();
    reader.onload = (e) => {
      savedArt.push({ src: e.target.result, title: title, description: "", liked: false });
      localStorage.setItem("savedArt", JSON.stringify(savedArt));
      refreshGallery();
    };
    reader.readAsDataURL(file);
  }
}

/* Display */
function displayArt(artData, index) {
  const gallery = document.getElementById('gallery');
  const col = document.createElement('div'); col.className = 'col-md-4';
  const card = document.createElement('div'); card.className = 'art-card';

  const img = document.createElement('img');
  img.onclick = () => {
  const modalImg = document.getElementById("modalImage");
  modalImg.src = artData.src; // clicked image
  const modal = new bootstrap.Modal(document.getElementById('imageModal'));
  modal.show();
};

  img.src = artData.src; img.alt = artData.title || "Art";

  const details = document.createElement('div'); details.className = 'art-details';

  const title = document.createElement('div');
  title.className = 'art-title view-only'; title.innerText = artData.title || "Untitled";

  const titleEdit = document.createElement('input');
  titleEdit.type = 'text'; titleEdit.className = 'form-control edit-only';
  titleEdit.value = artData.title || "";
  titleEdit.oninput = () => {
    let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
    if (savedArt[index]) { savedArt[index].title = titleEdit.value; localStorage.setItem("savedArt", JSON.stringify(savedArt)); title.innerText = titleEdit.value || "Untitled"; }
  };

  const desc = document.createElement('textarea');
  desc.className = 'form-control edit-only'; desc.placeholder = "Add description...";
  desc.value = artData.description || "";
  desc.oninput = () => {
    let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
    if (savedArt[index]) { savedArt[index].description = desc.value; localStorage.setItem("savedArt", JSON.stringify(savedArt)); }
  };

  const descView = document.createElement('div');
  descView.className = 'mt-2 small text-muted view-only';
  descView.innerText = artData.description || "";

  /* ❤️ Like Button */
  const likeBtn = document.createElement('button');
  likeBtn.innerHTML = artData.liked ? "❤️ Liked" : "🤍 Like";
  likeBtn.className = 'btn btn-sm btn-outline-danger mt-2';
  likeBtn.onclick = () => {
    let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
    if (savedArt[index]) { savedArt[index].liked = !savedArt[index].liked; localStorage.setItem("savedArt", JSON.stringify(savedArt)); refreshGallery(); }
  };

  /* 🔗 Share Button */
const shareBtn = document.createElement('button');
shareBtn.className = 'btn btn-sm btn-outline-primary mt-2';
shareBtn.innerText = "🔗 Share";
shareBtn.onclick = () => {
  const link = artData.src;  // Base64 image data
  navigator.clipboard.writeText(link).then(() => {
    alert("Image link copied to clipboard!");
  });
};

  const renameBtn = document.createElement('button');
  renameBtn.className = 'rename-btn edit-only'; renameBtn.innerText = 'Rename';
  renameBtn.onclick = () => {
    let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
    if (savedArt[index]) {
      const newTitle = prompt("Enter new title:", savedArt[index].title);
      if (newTitle) { savedArt[index].title = newTitle; localStorage.setItem("savedArt", JSON.stringify(savedArt)); refreshGallery(); }
    }
  };

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn edit-only'; deleteBtn.innerText = 'Delete';
  deleteBtn.onclick = () => {
    let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
    if (savedArt[index]) { savedArt.splice(index, 1); localStorage.setItem("savedArt", JSON.stringify(savedArt)); refreshGallery(); }
  };

  const controls = document.createElement('div'); controls.className = 'controls edit-only';
  controls.appendChild(renameBtn); controls.appendChild(deleteBtn);

  details.appendChild(title); details.appendChild(titleEdit); details.appendChild(desc);
  details.appendChild(descView); details.appendChild(likeBtn); details.appendChild(controls);

  card.appendChild(img); card.appendChild(details); col.appendChild(card);
  gallery.appendChild(col);
}

function refreshGallery() {
  document.getElementById('gallery').innerHTML = "";
  loadSavedArt();
}

function loadSavedArt() {
  let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
  document.getElementById('gallery').innerHTML = "";
  savedArt.forEach((art, idx) => displayArt(art, idx));
}

/* Favorites */
function showFavorites() {
  let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
  let favorites = savedArt.map((art, idx) => ({art, idx})).filter(item => item.art.liked);
  document.getElementById('gallery').innerHTML = "";
  favorites.forEach(item => displayArt(item.art, item.idx));
}

/* Search */
function searchArt() {
  let query = (document.getElementById('searchBar')?.value || "").toLowerCase();
  let savedArt = JSON.parse(localStorage.getItem("savedArt")) || [];
  const filtered = savedArt.map((art, idx) => ({ art, idx }))
                           .filter(item => (item.art.title || "").toLowerCase().includes(query) ||
                                           (item.art.description || "").toLowerCase().includes(query));
  document.getElementById('gallery').innerHTML = "";
  filtered.forEach(item => displayArt(item.art, item.idx));
}

/* Drag & Drop */
function setupDragAndDrop() {
  const uploadSection = document.getElementById('uploadSection');
  if(!uploadSection) return;
  ['dragenter','dragover','dragleave','drop'].forEach(evt => {
    uploadSection.addEventListener(evt, preventDefaults,false);
    document.body.addEventListener(evt, preventDefaults,false);
  });
  function preventDefaults(e){ e.preventDefault(); e.stopPropagation(); }
  uploadSection.addEventListener('dragover',()=>uploadSection.classList.add('drag-over'));
  uploadSection.addEventListener('dragleave',()=>uploadSection.classList.remove('drag-over'));
  uploadSection.addEventListener('drop',(e)=>{
    uploadSection.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    const titleVal = (document.getElementById('titleInput')?.value || "").trim();
    if (files.length) handleFiles(files, titleVal);
  });
}


details.appendChild(likeBtn);
details.appendChild(shareBtn);  // add here
details.appendChild(controls);
