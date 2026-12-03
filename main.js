const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro');

if (!reducedMotion.matches && (!location.hash || location.hash === '#top')) {
  intro.hidden = false;
  intro.addEventListener('animationend', (event) => {
    if (event.target === intro) intro.hidden = true;
  });
}

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

const collection = document.querySelector('.collection');
const filterButtons = [...collection.querySelectorAll('[data-filter]')];
const products = [...collection.querySelectorAll('[data-category]')];
const filterStatus = document.querySelector('#filter-status');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filterButtons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    products.forEach((product) => {
      product.hidden = category !== 'all' && product.dataset.category !== category;
    });
    filterStatus.textContent = `Найдено позиций: ${products.filter((product) => !product.hidden).length}`;
  });
});

const productNotes = {
  honey: 'Медовые коржи с вишнёвой начинкой и нежным сливочным кремом.',
  profiteroles: 'Заварное тесто, крем дипломат и свежая клубника.',
  macarons: 'Макарон и безе в подарочной коробке. Вкусы, оформление и наличие можно уточнить в кондитерской.',
  kartoshka: 'Шоколадное пирожное с вишней. На фото — праздничное оформление.',
};

const dialog = document.querySelector('#details');
const detailImage = dialog.querySelector('.details-image');
const detailLabel = dialog.querySelector('#details-label');
const detailTitle = dialog.querySelector('#details-title');
const detailDescription = dialog.querySelector('#details-description');
const detailAction = dialog.querySelector('#details-action');

function showDetails({ image, label, title, description, action }) {
  detailImage.src = image;
  detailLabel.textContent = label;
  detailTitle.textContent = title;
  detailDescription.textContent = description;
  detailAction.textContent = action;
  dialog.showModal();
}

products.forEach((product) => {
  const button = product.querySelector('.product-button');
  const color = product.style.getPropertyValue('--card-color');
  const tint = `color-mix(in srgb, ${color} 25%, #fff3e9)`;
  product.addEventListener('pointerenter', () => { collection.style.backgroundColor = tint; });
  product.addEventListener('pointerleave', () => { collection.style.backgroundColor = ''; });
  button.addEventListener('focus', () => { collection.style.backgroundColor = tint; });
  button.addEventListener('blur', () => { collection.style.backgroundColor = ''; });
  button.addEventListener('click', () => {
    showDetails({
      image: button.querySelector('img').getAttribute('src'),
      label: product.dataset.category === 'gift' ? 'Подарочный набор' : 'Пирожное',
      title: button.querySelector('strong').textContent,
      description: productNotes[button.dataset.product],
      action: 'Уточнить наличие в ВК',
    });
  });
});

const compareStage = document.querySelector('.compare-stage');
const compareRange = document.querySelector('#cake-split');
const cakeChoices = document.querySelectorAll('.cake-choice');

function updateComparison() {
  const left = compareRange.valueAsNumber;
  compareStage.style.setProperty('--split', `${left}%`);
  compareRange.setAttribute('aria-valuetext',
    left === 50 ? 'Оба оформления поровну' : `Шоколадные потёки ${left}%, клубничный венок ${100 - left}%`);
  cakeChoices.forEach((choice) => {
    choice.setAttribute('aria-pressed', String(choice.dataset.split === compareRange.value));
  });
}

compareRange.addEventListener('input', updateComparison);
cakeChoices.forEach((choice) => {
  choice.addEventListener('click', () => {
    compareRange.value = choice.dataset.split;
    updateComparison();
  });
});

document.querySelector('[data-order]').addEventListener('click', () => {
  const selectedPhoto = compareStage.querySelector(compareRange.valueAsNumber < 50 ? '.compare-right' : '.compare-left');
  showDetails({
    image: selectedPhoto.getAttribute('src'),
    label: 'Торты на заказ',
    title: 'Какой торт хотите?',
    description: 'Напишите дату, количество гостей и пожелания по начинке или декору. Можно приложить фото того, что вам нравится.',
    action: 'Написать в ВК',
  });
});

let pressedBackdrop = false;
dialog.addEventListener('pointerdown', (event) => { pressedBackdrop = event.target === dialog; });
dialog.addEventListener('click', (event) => {
  if (event.target === dialog && pressedBackdrop) dialog.close();
  pressedBackdrop = false;
});

const hero = document.querySelector('.hero');
let photoFrame = 0;

function queuePhotoScale() {
  if (photoFrame || reducedMotion.matches) return;
  photoFrame = requestAnimationFrame(() => {
    const travel = Math.max(0, -hero.getBoundingClientRect().top);
    const progress = Math.min(1, travel / hero.offsetHeight);
    hero.style.setProperty('--photo-scale', (1 + progress * .23).toFixed(3));
    photoFrame = 0;
  });
}

window.addEventListener('scroll', queuePhotoScale, { passive: true });
window.addEventListener('resize', queuePhotoScale);
queuePhotoScale();
