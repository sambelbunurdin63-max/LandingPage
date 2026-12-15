(() => {
  'use strict';
  const one = (selector, root = document) => root.querySelector(selector);
  const menu = one('.menu');
  const nav = one('#navigasi');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(a => one(a.getAttribute('href')));
  const header = one('.top');
  const dialog = one('#detail');

  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    nav.classList.toggle('visible', open);
  }

  menu.hidden = false;
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('visible')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && nav.classList.contains('visible')) toggleMenu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('visible')) {
      toggleMenu(false);
      menu.focus();
    }
  });

  function currentSection() {
    const threshold = Math.max(innerHeight * .34, header.offsetHeight + 40);
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) active = index;
    });
    if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 3 && scrollY > 1) {
      active = links.length - 1;
    }
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', currentSection, {passive: true});
  window.addEventListener('resize', currentSection);
  currentSection();

  // Salin tautan dari halaman utama supaya alamat toko hanya perlu diubah di satu tempat.
  const shops = one('.shops').cloneNode(true);
  one('.choose').append(shops);
  document.querySelectorAll('.product').forEach(card => {
    card.addEventListener('click', () => {
      one('.detail-photo', dialog).src = one('img', card).src;
      one('#nama', dialog).textContent = one('strong', card).textContent;
      one('#rasa', dialog).textContent = card.dataset.rasa;
      for (const shop of shops.children) shop.dataset.varian = card.dataset.id;
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  one('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  // Saat tombol beli di bilah atas ditekan, tampilkan ketiga toko tanpa memindahkan halaman.
  one('.buy').addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    toggleMenu(false);
    dialog.classList.add('stores-only');
    one('#nama', dialog).textContent = 'Pilih Toko';
    one('#rasa', dialog).textContent = 'Beli Sambel Bu Nurdin di toko pilihanmu.';
    for (const shop of shops.children) delete shop.dataset.varian;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('close', () => dialog.classList.remove('stores-only'));
})();
