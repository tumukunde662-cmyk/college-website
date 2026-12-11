const stage = document.querySelector('.video-stage img');
const tabs = [...document.querySelectorAll('.feed-tabs button')];
const likeButton = document.querySelector('.like-button');
const likeCount = document.querySelector('.like-count');

stage.classList.add('playing');

likeButton.addEventListener('click', () => {
  const liked = likeButton.classList.toggle('liked');
  likeCount.textContent = liked ? '41.2K' : '41.1K';
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');
  });
});

document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.remove('active'));
    item.classList.add('active');
  });
});
