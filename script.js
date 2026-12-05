const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');
const searchInput = document.getElementById('searchInput');
const favButtons = document.querySelectorAll('.fav-btn');

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.querySelector('.lightbox-img');
const lightboxCaption = document.querySelector('.lightbox-caption');
const closeBtn = document.querySelector('.close-btn');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');

let currentCategory = 'all';
let currentSearch = '';
let currentVisibleCards = [];
let currentIndex = 0;

let savedFavorites = JSON.parse(localStorage.getItem('galleryFavorites')) || [];

cards.forEach((card) => {
  const imgSrc = card.querySelector('img').getAttribute('src');
  const favBtn = card.querySelector('.fav-btn');
  const icon = favBtn.querySelector('svg, i');

  if (savedFavorites.includes(imgSrc)) {
    favBtn.classList.add('liked');
    if (icon) icon.setAttribute('data-prefix', 'fas');
  }
});

function updateGallery() {
  cards.forEach((card) => {
    const category = card.getAttribute('data-category');
    const title = card.querySelector('h3').innerText.toLowerCase();
    const isLiked = card.querySelector('.fav-btn').classList.contains('liked');

    const matchesCategory =
      currentCategory === 'all' ||
      (currentCategory === 'favorites' && isLiked) ||
      category === currentCategory;

    const matchesSearch =
      title.includes(currentSearch) || category.includes(currentSearch);

    if (matchesCategory && matchesSearch) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelector('.filter-btn.active')?.classList.remove('active');
    btn.classList.add('active');

    currentCategory = btn.getAttribute('data-filter');
    updateGallery();
  });
});

searchInput.addEventListener('input', (e) => {
  currentSearch = e.target.value.toLowerCase().trim();
  updateGallery();
});

favButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();

    const card = btn.closest('.card');
    const imgSrc = card.querySelector('img').getAttribute('src');
    const icon = btn.querySelector('svg, i');

    btn.classList.toggle('liked');

    if (btn.classList.contains('liked')) {
      if (icon) icon.setAttribute('data-prefix', 'fas');
      if (!savedFavorites.includes(imgSrc)) {
        savedFavorites.push(imgSrc);
      }
    } else {
      if (icon) icon.setAttribute('data-prefix', 'far');
      savedFavorites = savedFavorites.filter((item) => item !== imgSrc);
    }

    localStorage.setItem('galleryFavorites', JSON.stringify(savedFavorites));

    if (currentCategory === 'favorites') {
      updateGallery();
    }
  });
});

function openLightbox(index) {
  currentIndex = index;
  const selectedCard = currentVisibleCards[currentIndex];
  const imgSrc = selectedCard.querySelector('img').getAttribute('src');
  const title = selectedCard.querySelector('h3').innerText;

  lightboxImg.setAttribute('src', imgSrc);
  if (lightboxCaption) {
    lightboxCaption.innerText = title;
  }
  lightbox.classList.add('active');
}

cards.forEach((card) => {
  card.addEventListener('click', () => {
    currentVisibleCards = Array.from(cards).filter(
      (c) => c.style.display !== 'none'
    );
    const clickedIndex = currentVisibleCards.indexOf(card);
    openLightbox(clickedIndex);
  });
});

closeBtn.addEventListener('click', () => {
  lightbox.classList.remove('active');
});

nextBtn.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % currentVisibleCards.length;
  openLightbox(currentIndex);
});

prevBtn.addEventListener('click', () => {
  currentIndex =
    (currentIndex - 1 + currentVisibleCards.length) % currentVisibleCards.length;
  openLightbox(currentIndex);
});

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    lightbox.classList.remove('active');
  }
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('active')) return;

  if (e.key === 'Escape') lightbox.classList.remove('active');
  if (e.key === 'ArrowRight') nextBtn.click();
  if (e.key === 'ArrowLeft') prevBtn.click();
});