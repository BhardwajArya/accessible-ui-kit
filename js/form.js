/* Accessible form validation: aria-invalid, aria-describedby, live error summary */
(() => {
  const form = document.getElementById('contact-form');
  const summary = document.getElementById('error-summary');
  const success = document.getElementById('form-success');
  if (!form || !summary || !success) return;

  const rules = [
    { id: 'name', test: (v) => v.trim() !== '', msg: 'Enter your full name' },
    { id: 'email', test: (v) => v.trim() !== '', msg: 'Enter your email address' },
    { id: 'email', test: (v) => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Enter an email address in the format name@example.com' },
    { id: 'message', test: (v) => v.trim() !== '', msg: 'Enter a message' },
  ];

  function validate() {
    const errors = [];
    const seen = new Set();
    rules.forEach(({ id, test, msg }) => {
      const field = document.getElementById(id);
      if (seen.has(id)) return;
      if (!test(field.value)) { errors.push({ id, msg }); seen.add(id); }
    });
    return errors;
  }

  function render(errors) {
    ['name', 'email', 'message'].forEach((id) => {
      const field = document.getElementById(id);
      const err = document.getElementById(`${id}-error`);
      const found = errors.find((e) => e.id === id);
      if (found) { field.setAttribute('aria-invalid', 'true'); err.textContent = found.msg; }
      else { field.removeAttribute('aria-invalid'); err.textContent = ''; }
    });
    if (!errors.length) { summary.replaceChildren(); return; }
    const h = document.createElement('h3');
    h.textContent = `There ${errors.length === 1 ? 'is 1 problem' : `are ${errors.length} problems`} with your form`;
    const ul = document.createElement('ul');
    errors.forEach(({ id, msg }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${id}`;
      a.textContent = msg;
      a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(id).focus(); });
      li.append(a);
      ul.append(li);
    });
    summary.replaceChildren(h, ul);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    success.hidden = true;
    success.textContent = '';
    const errors = validate();
    render(errors);
    if (errors.length) { summary.focus(); return; }
    form.reset();
    success.textContent = 'Thanks. Your message has been sent.';
    success.hidden = false;
  });

  // Clear a field's error as soon as the user fixes it
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim() !== '') {
      e.target.removeAttribute('aria-invalid');
      document.getElementById(`${e.target.id}-error`).textContent = '';
    }
  });
})();
