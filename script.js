const theme = document.querySelector('#theme');
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  theme.textContent = mode === 'dark' ? '☀' : '☾';
  theme.setAttribute('aria-label', mode === 'dark' ? 'Use light theme' : 'Use dark theme');
}
let initial = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { initial = localStorage.getItem('portfolio-theme') || initial; } catch {}
setTheme(initial);
theme.hidden = false;
theme.onclick = () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('portfolio-theme', document.documentElement.dataset.theme); } catch {}
};

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('article, .split').forEach(node => reveal.observe(node));
}
