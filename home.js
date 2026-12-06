let cur = 0;
const tiles = document.querySelectorAll('.rtile');
const fileIn = document.getElementById('fileIn');

tiles.forEach((t, i) => {
  const img = t.querySelector('img');
  const saved = localStorage.getItem('staug_' + i);

  if (saved) {
    img.src = saved;
    t.classList.add('has');
    const hint = t.querySelector('.hint');
    if (hint) hint.style.display = 'none';
    return;
  }

  t.classList.add('has');
  const hint = t.querySelector('.hint');
  if (hint) hint.style.display = 'block';
});

function handle(file, idx) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const tile = tiles[idx];
    tile.querySelector('img').src = e.target.result;
    tile.classList.add('has');
    tile.querySelector('.hint').style.display = 'none';
    localStorage.setItem('staug_' + idx, e.target.result);
  };
  reader.readAsDataURL(file);
}

tiles.forEach((tile, i) => {
  tile.addEventListener('click', () => {
    cur = i;
    fileIn.click();
  });

  tile.addEventListener('dragover', (e) => {
    e.preventDefault();
    tile.classList.add('drag-over');
  });

  tile.addEventListener('dragleave', () => {
    tile.classList.remove('drag-over');
  });

  tile.addEventListener('drop', (e) => {
    e.preventDefault();
    tile.classList.remove('drag-over');
    handle(e.dataTransfer.files[0], i);
  });
});

fileIn.onchange = (e) => {
  if (e.target.files[0]) {
    handle(e.target.files[0], cur);
  }
  fileIn.value = '';
};
