const year = document.querySelector('#year');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('#sidebar');
const form = document.querySelector('#verify-form');
const verifyButton = document.querySelector('#verify-button');
const buttonLabel = verifyButton.querySelector('.button-label');
const spinner = verifyButton.querySelector('.button-spinner');
const result = document.querySelector('#verification-result');
const resultIcon = document.querySelector('#result-icon');
const resultTitle = document.querySelector('#result-title');
const resultMessage = document.querySelector('#result-message');
const downloadLink = document.querySelector('#download-link');

year.textContent = String(new Date().getFullYear());

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  sidebar.classList.toggle('open', !isOpen);
});

sidebar.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    sidebar.classList.remove('open');
  }
});

function showResult(title, message, downloadable) {
  result.hidden = false;
  result.classList.toggle('success', downloadable);
  result.classList.toggle('error', !downloadable);
  resultIcon.textContent = downloadable ? '✓' : '!';
  resultTitle.textContent = title;
  resultMessage.textContent = message;
  downloadLink.hidden = !downloadable;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  verifyButton.disabled = true;
  buttonLabel.textContent = 'Checking Repblox';
  spinner.hidden = false;
  result.hidden = true;

  try {
    const response = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.elements.username.value.trim() })
    });
    const data = await response.json();
    if (!response.ok) {
      showResult('Could not verify username', data.error || 'Please try again.', false);
      return;
    }

    showResult(
      'Username verified',
      `${data.username} exists on Repblox. Download access is available for 10 minutes.`,
      true
    );
  } catch {
    showResult('Connection problem', 'The verification service could not be reached. Please try again.', false);
  } finally {
    verifyButton.disabled = false;
    buttonLabel.textContent = 'Verify username';
    spinner.hidden = true;
  }
});
