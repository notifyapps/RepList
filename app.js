const year = document.querySelector('#year');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

year.textContent = String(new Date().getFullYear());

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  navigation.classList.toggle('open', !isOpen);
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }
});
