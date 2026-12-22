(() => {
  const input = document.getElementById('fee-q');
  const groups = [...document.querySelectorAll('.fee-group')];
  const status = document.getElementById('fee-count');
  const clean = s => s.normalize('NFC').toLowerCase().replace(/[\s·()]/g, '');
  function filter() {
    const query = clean(input.value);
    let count = 0;
    for (const group of groups) {
      const category = clean(group.querySelector('h3').firstChild.textContent);
      const rows = [...group.querySelectorAll('tbody tr')];
      for (const row of rows) {
        row.hidden = !clean(category + row.cells[0].textContent).includes(query);
        if (!row.hidden) count++;
      }
      group.hidden = rows.every(row => row.hidden);
    }
    status.textContent = (query ? '검색 결과 ' : '전체 ') + count + '개';
    document.getElementById('fee-empty').hidden = count !== 0;
  }
  input.addEventListener('input', filter);
  document.getElementById('fee-reset').addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  document.querySelector('.fee-tools').hidden = false;
  filter();
})();
