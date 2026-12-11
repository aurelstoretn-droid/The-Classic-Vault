/**
 * THE CLASSIC VAULT — Contact Concierge Form & FAQ Accordion
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('vault-contact-form');
  const confirmBox = document.getElementById('form-confirm');

  if (form && confirmBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#visitor-name')?.value.trim() || 'Guest';
      const vehicle = form.querySelector('#interest-car')?.value || 'Private Collection';
      const salon = form.querySelector('#preferred-salon')?.value || 'Zurich Vault';

      confirmBox.innerHTML = `
        <strong style="color: var(--gold-bright); letter-spacing: 0.12em; text-transform: uppercase; font-size: 0.78rem; display:block; margin-bottom:0.35rem;">
          Private Dossier Request Recorded
        </strong>
        Thank you, ${name}. Your curatorial inquiry regarding <strong>${vehicle}</strong> at the <strong>${salon}</strong> has been logged for our private client desk. No external transmission occurs in this static demonstration environment.
      `;
      confirmBox.classList.add('is-visible');
      form.reset();
    });
  }

  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item?.querySelector('.faq-panel');
      const plus = btn.querySelector('.plus');
      if (!panel) return;

      const isOpen = Boolean(panel.style.maxHeight);
      document.querySelectorAll('.faq-panel').forEach((p) => (p.style.maxHeight = ''));
      document.querySelectorAll('.faq-btn .plus').forEach((s) => (s.textContent = '+'));

      if (!isOpen) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        if (plus) plus.textContent = '−';
      }
    });
  });
});
