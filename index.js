const tiles = document.querySelectorAll('.rtile');
const fileInput = document.getElementById('fileIn');
let currentTileIndex = 0;

function loadTileImage(tile, index) {
  const saved = localStorage.getItem('staug_index_' + index);
  if (!saved) return;

  const img = tile.querySelector('img');
  if (img) {
    img.src = saved;
    tile.classList.add('has');
    const hint = tile.querySelector('.hint');
    if (hint) hint.style.display = 'none';
  }
}

function handleTileFile(file, index) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const tile = tiles[index];
    if (!tile) return;

    const img = tile.querySelector('img');
    if (img) {
      img.src = event.target.result;
      tile.classList.add('has');
      const hint = tile.querySelector('.hint');
      if (hint) hint.style.display = 'none';
    }

    localStorage.setItem('staug_index_' + index, event.target.result);
  };
  reader.readAsDataURL(file);
}

tiles.forEach((tile, index) => {
  tile.classList.add('has');
  loadTileImage(tile, index);

  tile.addEventListener('click', () => {
    currentTileIndex = index;
    fileInput.click();
  });

  tile.addEventListener('dragover', (event) => {
    event.preventDefault();
    tile.classList.add('drag-over');
  });

  tile.addEventListener('dragleave', () => {
    tile.classList.remove('drag-over');
  });

  tile.addEventListener('drop', (event) => {
    event.preventDefault();
    tile.classList.remove('drag-over');
    handleTileFile(event.dataTransfer.files[0], index);
  });
});

if (fileInput) {
  fileInput.onchange = (event) => {
    if (event.target.files[0]) {
      handleTileFile(event.target.files[0], currentTileIndex);
    }
    fileInput.value = '';
  };
}
