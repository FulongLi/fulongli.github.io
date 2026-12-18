(() => {
  const button = document.querySelector('.coast-nav button');
  const nav = document.querySelector('#sections');
  const path = location.pathname;
  function menu(open) {
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close −' : 'Menu +';
  }
  button.hidden = false;
  button.addEventListener('click', () => menu(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      menu(false);
      button.focus();
    }
  });
  for (const link of nav.links || nav.querySelectorAll('a')) {
    if (!link.hash && path.startsWith(link.pathname)) link.setAttribute('aria-current','page');
  }

  const papers = path === '/publications/';
  if (!papers && path !== '/year-archive/') return;
  const area = document.querySelector(papers ? '.page__content' : '#main .archive');
  if (!area) return;
  const groups = [...area.children].filter(el => el.matches('h2') && /^\d{4}$/.test(el.textContent.trim())).map(title => {
    const items = [];
    for (let el = title.nextElementSibling; el && !el.matches('h2'); el = el.nextElementSibling) {
      if (papers) items.push(...el.querySelectorAll('li'));
      else if (el.matches('.list__item')) items.push(el);
    }
    return {title, items, year:title.textContent.trim()};
  }).filter(group => group.items.length);
  if (!groups.length) return;
  const box = document.createElement('div');
  box.className = 'catalogue';
  box.innerHTML = '<input type="search" aria-label="Search by keyword"><select aria-label="Filter by year"><option value="">All years</option></select><output aria-live="polite"></output>';
  const [input, select, result] = box.children;
  input.placeholder = papers ? 'Search papers or authors' : 'Search essays and notes';
  groups.forEach(group => select.add(new Option(group.year,group.year)));
  groups[0].title.before(box);
  function filter() {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const {title,items,year} of groups) {
      let matches = 0;
      for (const item of items) {
        item.hidden = Boolean(select.value && select.value !== year) ||
          !terms.every(word => item.textContent.toLowerCase().includes(word));
        if (!item.hidden) matches++;
      }
      title.hidden = !matches;
      count += matches;
    }
    result.textContent = count ? count + (count === 1 ? ' result' : ' results') : 'No matches';
  }
  input.addEventListener('input', filter);
  select.addEventListener('change', filter);
  filter();
})();
