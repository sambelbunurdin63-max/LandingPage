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


  //link varian
  const linkVarian = {

  // 1. Sambal Original
  "original": {
    shopee: "https://id.shp.ee/BMdr2E54",
    tiktok_shop: "https://vt.tokopedia.com/t/ZS9aMw6rWssxG-4x4sj/",
    tokopedia: "https://tk.tokopedia.com/ZSG5UEqpK/"
  },

  // 2. Sambal Cumi Mercon Bangsawan
  "cumi-mercon": {
    shopee: "https://id.shp.ee/Z8kv86pV",
    tiktok_shop: "https://vt.tokopedia.com/t/ZS9aMwA1B2s3D-uE5OD/",
    tokopedia: "https://tk.tokopedia.com/ZSG5yYnPk/"
  },

  // 3. Sambal Ijo Teri Jawara
  "ijo-teri": {
    shopee: "https://id.shp.ee/Xpjb5eWH",
    tiktok_shop: "https://vt.tokopedia.com/t/ZS9aMwJDXaEhx-aDwie/",
    tokopedia: "https://tk.tokopedia.com/ZSG5yhS6n/"
  },

  // 4. Sambal Teri Presiden
  "teri-presiden": {
    shopee: "https://id.shp.ee/6uPmjRUo",
    tiktok_shop: "https://vt.tokopedia.com/t/ZS9aMwjo3CFJ9-G6Wdm/",
    tokopedia: "https://tk.tokopedia.com/ZSG5yFCg3/"
  },

  // 5. Sambal Ijo Cumi Ningrat
  "ijo-cumi": {
    shopee: "https://id.shp.ee/xqAnhym1",
    tiktok_shop: "https://vt.tokopedia.com/t/ZS9aMwkBmdDeU-td8pB/",
    tokopedia: "https://tk.tokopedia.com/ZSG5ykqsY/"
  }

};
  // Salin tautan dari halaman utama supaya alamat toko hanya perlu diubah di satu tempat.
  const shops = one('.shops').cloneNode(true);
  one('.choose').append(shops);

  // ==============================
// PENGATURAN WHATSAPP
// ==============================

const nomorWA = '6281111188018'; // MASUKKAN NOMOR WHATSAPP DI SINI

function pasangWA(wadah, kartu) {
  one('.pesan-wa', wadah)?.remove();

  if (!/^628\d{7,11}$/.test(nomorWA)) return;

  const nama = kartu
    ? one('strong', kartu).textContent.trim()
    : '';

  const pesan = nama
    ? `Halo Sambel Bu Nurdin, saya mau pesan ${nama} 150 gram. Apakah masih tersedia?`
    : 'Halo Sambel Bu Nurdin, saya mau pesan sambal. Varian apa saja yang tersedia?';

  const wa = document.createElement('a');

  wa.href = 'https://wa.me/' + nomorWA
    + '?text=' + encodeURIComponent(pesan);

  wa.className = 'pesan-wa';
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  wa.dataset.marketplace = 'whatsapp';

  if (kartu) {
    wa.dataset.varian = kartu.dataset.id;
  }

  wa.innerHTML = `
    <svg viewBox="0 0 24 24"
      width="24" height="24" aria-hidden="true">

      <path
        d="M7.1 20.5 2 22l1.4-5.1A10 10 0 1 1 7.1 20.5Z"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linejoin="round"
        fill="none"/>

      <path fill="currentColor"
        d="M8.4 6.6c.4 0 .6.1.8.6l1 2.4c.2.5-.4 1.1-1 1.7a8 8 0 0 0 3.9 3.4c.3.1.5.1.7-.2l1-1.2c.2-.3.5-.3.8-.1l2.3 1.1c.6.3.1 1.8-.5 2.4-1 .9-2.3 1-4.4.2-3.1-1.2-6.7-4.9-6.7-7.7 0-1.4 1-2.6 2.1-2.6Z"/>

    </svg>

    Pesan via WhatsApp
  `;

  wadah.append(wa);
}

pasangWA(one('.order'));

  document.querySelectorAll('.product').forEach(card => {
    card.addEventListener('click', () => {
      one('.detail-photo', dialog).src = one('img', card).src;
      one('#nama', dialog).textContent = one('strong', card).textContent;
      one('#rasa', dialog).textContent = card.dataset.rasa;
      const varian = card.dataset.id;
      pasangWA(one('.choose'), card);

      for (const shop of shops.children) {
  const marketplace = shop.dataset.marketplace;
  const link = linkVarian[varian]?.[marketplace]?.trim();

  shop.dataset.varian = varian;

  if (link) {
    shop.href = link;
    shop.hidden = false;
  } else {
    shop.removeAttribute("href");
    shop.hidden = true;
  }
}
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
    pasangWA(one('.choose'));
    one('#nama', dialog).textContent = 'Pilih Toko';
    one('#rasa', dialog).textContent = 'Beli Sambel Bu Nurdin di toko pilihanmu.';
    for (const shop of shops.children) {
  const marketplace = shop.dataset.marketplace;

  const linkUtama = document.querySelector(
    `.order [data-marketplace="${marketplace}"]`
  );

  shop.href = linkUtama.href;
  shop.hidden = false;
  delete shop.dataset.varian;
}
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('close', () => dialog.classList.remove('stores-only'));
})();
