const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const menu = $('.menu-toggle');
menu?.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(expanded));
  $('#primary-nav').classList.toggle('open', expanded);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    menu.click(); menu.focus();
  }
});

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const temporary = document.createElement('textarea');
    temporary.value = text; temporary.style.cssText = 'position:fixed;top:0;left:-9999px';
    document.body.append(temporary); temporary.select();
    let success = false;
    try { success = document.execCommand('copy'); } finally { temporary.remove(); }
    return success;
  }
}
$$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const target = document.getElementById(button.dataset.copy);
  if (!target) return;
  const label = $('span', button) || button;
  const original = label.textContent;
  button.disabled = true;
  const success = await copyText(target.value ?? target.textContent);
  label.textContent = success ? 'Copied!' : 'Select & copy';
  $('#copy-status').textContent = success ? 'Copied to clipboard.' : 'Clipboard unavailable. Select the text and use your device’s copy command.';
  if (!success) {
    if (target.select) { target.focus(); target.select(); }
    else { const range = document.createRange(); range.selectNodeContents(target); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); }
  }
  setTimeout(() => { label.textContent = original; button.disabled = false; }, 1800);
}));

const search = $('#doc-search');
if (search) {
  let activeFilter = 'all';
  const filters = $$('[data-doc-filter]');
  search.form.addEventListener('submit', event => event.preventDefault());
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  const applySearch = () => {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    $$('[data-doc-entry]').forEach(entry => {
      const shown = (activeFilter === 'all' || entry.dataset.status === activeFilter) && words.every(word => entry.dataset.search.includes(word));
      entry.hidden = !shown; if (shown) count++;
    });
    $('#doc-count').textContent = `${count} ${count === 1 ? 'topic' : 'topics'}${search.value.trim() ? ` matching “${search.value.trim()}”` : ''}`;
    $('#doc-empty').hidden = count > 0;
    const url = new URL(location.href);
    search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  };
  search.addEventListener('input', applySearch);
  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.docFilter;
    filters.forEach(filter => { const on = filter === button; filter.classList.toggle('active', on); filter.setAttribute('aria-pressed', String(on)); });
    applySearch();
  }));
  const reset = () => { search.value = ''; filters[0].click(); search.focus(); };
  $('[data-clear-search]').addEventListener('click', reset);
  $('[data-reset-docs]').addEventListener('click', reset);
  $$('.docs-sidebar nav a').forEach(anchor => anchor.addEventListener('click', () => { search.value = ''; filters[0].click(); }));
  window.addEventListener('popstate', () => { search.value = new URLSearchParams(location.search).get('q') || ''; applySearch(); });
  applySearch();
}

$$('[data-example-filter]').forEach(button => button.addEventListener('click', () => {
  let count = 0;
  $$('[data-example-filter]').forEach(filter => { const on = filter === button; filter.classList.toggle('active', on); filter.setAttribute('aria-pressed', String(on)); });
  $$('[data-example-entry]').forEach(entry => { entry.hidden = button.dataset.exampleFilter !== 'All' && entry.dataset.category !== button.dataset.exampleFilter; if (!entry.hidden) count++; });
  $('#example-count').textContent = `${count} ${count === 1 ? 'program' : 'programs'}`;
}));

$('#bug-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget, values = new FormData(form);
  const fence = '`'.repeat(Math.max(3, ...[...String(values.get('code')).matchAll(/`+/g)].map(match=>match[0].length+1)));
  const body = `## Version\n${values.get('version')}\n\n## Example / steps to reproduce\n${fence}text\n${values.get('code')}\n${fence}\n\n## Expected behavior\n${values.get('expected')}\n\n## Actual behavior\n${values.get('actual')}`;
  $('#report-output').value = `# ${values.get('title')}\n\n${body}`;
  $('#report-result').hidden = false;
  const issueUrl = form.dataset.issueUrl;
  if (issueUrl) {
    const url = new URL(issueUrl); url.searchParams.set('title', values.get('title')); url.searchParams.set('body', body);
    // Long reports should be pasted, rather than silently truncated by a browser URL limit.
    $('#issue-submit').href = url.href.length < 7500 ? url.href : issueUrl;
    $('#issue-submit').hidden = false;
    $('#report-status').textContent = url.href.length < 7500 ? 'Review and submit on GitHub. Nothing has been sent.' : 'Copy your report and paste it into the issue on GitHub. Nothing has been sent.';
  } else $('#report-status').textContent = 'Report ready to copy. The public GitHub issue tracker is coming soon. Nothing has been sent.';
});
