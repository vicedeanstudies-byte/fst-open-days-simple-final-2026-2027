(function(){
  const data = window.FST;
  const depMap = Object.fromEntries(data.departments.map(d => [d.id, d]));
  const departmentGrid = document.getElementById('departmentGrid');
  const quickTabs = document.getElementById('quickTabs');
  const programGrid = document.getElementById('programGrid');
  const searchInput = document.getElementById('searchInput');
  const levelFilter = document.getElementById('levelFilter');
  const resetBtn = document.getElementById('resetBtn');
  const resultCount = document.getElementById('resultCount');
  const dateGrid = document.getElementById('dateGrid');
  const modal = document.getElementById('programModal');
  const modalContent = document.getElementById('modalContent');
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');

  let activeDepartment = 'all';

  document.getElementById('programCountTop').textContent = data.programs.filter(p => p.level !== 'جذع مشترك').length.toString().padStart(2, '0');

  function makeEl(tag, className, html){
    const el = document.createElement(tag);
    if(className) el.className = className;
    if(html !== undefined) el.innerHTML = html;
    return el;
  }

  function renderDepartments(){
    departmentGrid.innerHTML = data.departments.map((d, i) => `
      <article class="department-card" data-dep="${d.id}">
        <b>${String(i+1).padStart(2,'0')}</b>
        <h3>${d.name}</h3>
        <small>${d.english}</small>
        <p>${d.note}</p>
      </article>
    `).join('');

    departmentGrid.querySelectorAll('[data-dep]').forEach(card => {
      card.addEventListener('click', () => {
        activeDepartment = card.dataset.dep;
        updateTabs();
        renderPrograms();
        document.getElementById('programs').scrollIntoView({behavior:'smooth'});
      });
    });
  }

  function renderTabs(){
    quickTabs.innerHTML = `<button type="button" data-dep="all" class="active">كل الأقسام</button>` + data.departments.map(d => `
      <button type="button" data-dep="${d.id}">${shortDepartmentName(d.name)}</button>
    `).join('');
    quickTabs.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeDepartment = btn.dataset.dep;
        updateTabs();
        renderPrograms();
      });
    });
  }

  function shortDepartmentName(name){
    return name.replace('قسم ', '').replace('في العلوم والتكنولوجيا','').trim();
  }

  function updateTabs(){
    quickTabs.querySelectorAll('button').forEach(btn => btn.classList.toggle('active', btn.dataset.dep === activeDepartment));
  }

  function renderDates(){
    dateGrid.innerHTML = data.dates.map(item => `
      <article class="date-card">
        <b>${item.date}</b>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </article>
    `).join('');
  }

  function normalize(s){ return (s || '').toString().toLowerCase().trim(); }

  function renderPrograms(){
    const q = normalize(searchInput.value);
    const level = levelFilter.value;
    const filtered = data.programs.filter(p => {
      const byDep = activeDepartment === 'all' || p.department === activeDepartment;
      const byLevel = level === 'all' || p.level === level;
      const text = normalize([p.title,p.english,p.level,depMap[p.department]?.name,p.type,p.desc,...p.modules,...p.paths,...p.careers].join(' '));
      return byDep && byLevel && (!q || text.includes(q));
    });

    resultCount.textContent = `تم عرض ${filtered.length} تخصص/مسار`;
    if(!filtered.length){
      programGrid.innerHTML = `<p class="empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى أو اضغط إظهار الكل.</p>`;
      return;
    }

    programGrid.innerHTML = filtered.map(p => {
      const d = depMap[p.department];
      const chips = p.modules.slice(0,3).map(x => `<span>${x}</span>`).join('');
      return `
        <article class="program-card" data-id="${p.id}" tabindex="0" role="button" aria-label="تفاصيل ${p.title}">
          <div class="meta">
            <span class="tag">${p.level}</span>
            <span class="tag red">${p.type}</span>
            ${p.id === 'renewable-env' ? '<span class="tag gold">ليسانس مهني</span>' : ''}
          </div>
          <h3>${p.title}</h3>
          <small>${p.english}</small>
          <p>${p.desc}</p>
          <div class="chips">${chips}</div>
        </article>
      `;
    }).join('');

    programGrid.querySelectorAll('.program-card').forEach(card => {
      const open = () => showModal(data.programs.find(p => p.id === card.dataset.id));
      card.addEventListener('click', open);
      card.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
    });
  }

  function list(items){ return `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`; }

  function showModal(p){
    const d = depMap[p.department];
    modalContent.innerHTML = `
      <div class="modal-content">
        <span class="tag">${p.level}</span>
        <span class="tag red">${p.type}</span>
        <h2>${p.title}</h2>
        <div class="en">${p.english}</div>
        <p><strong>القسم:</strong> ${d.name}</p>
        <p>${p.desc}</p>
        <div class="detail-grid">
          <div class="detail-box"><h4>أهم المقاييس</h4>${list(p.modules)}</div>
          <div class="detail-box"><h4>آفاق التكوين</h4>${list(p.paths)}</div>
          <div class="detail-box"><h4>مجالات العمل</h4>${list(p.careers)}</div>
        </div>
      </div>
    `;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });
  searchInput.addEventListener('input', renderPrograms);
  levelFilter.addEventListener('change', renderPrograms);
  resetBtn.addEventListener('click', () => {
    activeDepartment = 'all';
    searchInput.value = '';
    levelFilter.value = 'all';
    updateTabs();
    renderPrograms();
  });
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  renderDepartments();
  renderTabs();
  renderDates();
  renderPrograms();
})();
