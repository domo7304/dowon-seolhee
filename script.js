/**
 * Nature Green Wedding Invitation
 * Korean Mobile 청첩장 - Script
 */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════
     Utility Helpers
     ═══════════════════════════════════════════ */

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  function formatDate(dateStr, timeStr) {
    const d = new Date(`${dateStr}T${timeStr}:00`);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const day = days[d.getDay()];
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const period = hours < 12 ? '오전' : '오후';
    const h12 = hours % 12 || 12;
    const minuteStr = minutes > 0 ? ` ${minutes}분` : '';
    return `${year}년 ${month}월 ${date}일 ${day}요일 ${period} ${h12}시${minuteStr}`;
  }

  function getWeddingDateTime() {
    return new Date(`${CONFIG.wedding.date}T${CONFIG.wedding.time}:00`);
  }

  /* ═══════════════════════════════════════════
     Image Auto-Detection
     ═══════════════════════════════════════════ */

  function loadImagesFromFolder(folder, maxAttempts = 50) {
    return new Promise(resolve => {
        const images = [];
        let current = 1;
        let consecutiveFails = 0;

        function tryNext() {
            if (current > maxAttempts || consecutiveFails >= 3) {
                resolve(images);
                return;
            }
            const img = new Image();
            const path = `images/${folder}/${current}.jpg`;
            img.onload = function() {
                images.push(path);
                consecutiveFails = 0;
                current++;
                tryNext();
            };
            img.onerror = function() {
                consecutiveFails++;
                current++;
                tryNext();
            };
            img.src = path;
        }

        tryNext();
    });
  }

  /* ═══════════════════════════════════════════
     Toast
     ═══════════════════════════════════════════ */

  let toastTimer = null;
  function showToast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  /* ═══════════════════════════════════════════
     Clipboard
     ═══════════════════════════════════════════ */

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg || '복사되었습니다');
    } catch {
      showToast('복사에 실패했습니다');
    }
  }

  /* ═══════════════════════════════════════════
     OG Meta Tags
     ═══════════════════════════════════════════ */

  function setMetaTags() {
    const m = CONFIG.meta;
    document.title = m.title;
    const setMeta = (attr, val, content) => {
      const el = document.querySelector(`meta[${attr}="${val}"]`);
      if (el) el.setAttribute('content', content);
    };
    setMeta('property', 'og:title', m.title);
    setMeta('property', 'og:description', m.description);
    // og:image 는 index.html 에 절대 URL 로 고정 (카카오톡 미리보기용)
    setMeta('name', 'description', m.description);
  }

  /* ═══════════════════════════════════════════
     Curtain
     ═══════════════════════════════════════════ */

  function initCurtain() {
    const curtain = $('#curtain');
    const btn = $('#curtainBtn');
    const namesEl = $('#curtainNames');

    // If useCurtain is false, skip the curtain entirely
    if (CONFIG.useCurtain === false) {
      curtain.style.display = 'none';
      initFallingLeaves();
      return;
    }

    namesEl.textContent = `${CONFIG.bride.name}  &  ${CONFIG.groom.name}`;

    btn.addEventListener('click', () => {
      curtain.classList.add('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(() => {
        curtain.classList.add('is-hidden');
        initFallingLeaves();
      }, 1400);
    });

    document.body.classList.add('no-scroll');
  }

  /* ═══════════════════════════════════════════
     Falling Leaves Animation
     ═══════════════════════════════════════════ */

  function initFallingLeaves() {
    const canvas = $('#leafCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    const leaves = [];
    const LEAF_COUNT = 20;

    // Leaf color palette: green and golden tones
    const leafColors = [
      { fill: 'rgba(139, 158, 126, 0.6)', stroke: 'rgba(74, 94, 59, 0.3)' },   // sage green
      { fill: 'rgba(74, 94, 59, 0.5)', stroke: 'rgba(58, 75, 46, 0.3)' },       // forest green
      { fill: 'rgba(168, 184, 158, 0.5)', stroke: 'rgba(139, 158, 126, 0.3)' },  // light sage
      { fill: 'rgba(180, 165, 120, 0.5)', stroke: 'rgba(139, 115, 85, 0.3)' },   // golden
      { fill: 'rgba(160, 175, 130, 0.5)', stroke: 'rgba(100, 120, 70, 0.3)' },   // yellow-green
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    class Leaf {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height * -1 : -30;
        this.size = 10 + Math.random() * 14;
        this.speedY = 0.4 + Math.random() * 0.8;
        this.speedX = -0.2 + Math.random() * 0.4;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.025;
        this.oscillateAmp = 25 + Math.random() * 35;
        this.oscillateSpeed = 0.008 + Math.random() * 0.015;
        this.oscillateOffset = Math.random() * Math.PI * 2;
        this.opacity = 0.15 + Math.random() * 0.35;
        this.t = 0;
        this.colorSet = leafColors[Math.floor(Math.random() * leafColors.length)];
        this.leafType = Math.floor(Math.random() * 3); // 3 leaf shape variants
      }

      update() {
        this.t++;
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.t * this.oscillateSpeed + this.oscillateOffset) * 0.4;
        this.rotation += this.rotSpeed;
        if (this.y > height + 30) this.reset();
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.opacity;

        const s = this.size;

        if (this.leafType === 0) {
          // Oval leaf
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.5);
          ctx.bezierCurveTo(s * 0.5, -s * 0.4, s * 0.5, s * 0.4, 0, s * 0.5);
          ctx.bezierCurveTo(-s * 0.5, s * 0.4, -s * 0.5, -s * 0.4, 0, -s * 0.5);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.45);
          ctx.lineTo(0, s * 0.45);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else if (this.leafType === 1) {
          // Pointed leaf
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.6);
          ctx.bezierCurveTo(s * 0.4, -s * 0.2, s * 0.35, s * 0.3, 0, s * 0.6);
          ctx.bezierCurveTo(-s * 0.35, s * 0.3, -s * 0.4, -s * 0.2, 0, -s * 0.6);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.5);
          ctx.lineTo(0, s * 0.5);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else {
          // Round leaf
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.35, s * 0.45, 0, 0, Math.PI * 2);
          ctx.fillStyle = this.colorSet.fill;
          ctx.fill();
          // Vein
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.4);
          ctx.lineTo(0, s * 0.4);
          ctx.moveTo(0, -s * 0.1);
          ctx.lineTo(s * 0.2, -s * 0.25);
          ctx.moveTo(0, 0.1);
          ctx.lineTo(-s * 0.2, -s * 0.05);
          ctx.strokeStyle = this.colorSet.stroke;
          ctx.lineWidth = 0.4;
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    for (let i = 0; i < LEAF_COUNT; i++) {
      leaves.push(new Leaf());
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      leaves.forEach(l => {
        l.update();
        l.draw();
      });
      requestAnimationFrame(animate);
    }

    animate();
  }

  /* ═══════════════════════════════════════════
     Hero Section
     ═══════════════════════════════════════════ */

  function initHero() {
    $('#heroPhoto').src = 'images/hero/1.jpg';
    $('#heroNames').textContent = `${CONFIG.bride.name}  ·  ${CONFIG.groom.name}`;
    $('#heroDate').textContent = formatDate(CONFIG.wedding.date, CONFIG.wedding.time);
    $('#heroVenue').textContent = [CONFIG.wedding.venue, CONFIG.wedding.hall].filter(Boolean).join(' ');
  }

  /* ═══════════════════════════════════════════
     Countdown
     ═══════════════════════════════════════════ */

  function initCountdown() {
    const target = getWeddingDateTime();

    function update() {
      const now = new Date();
      const diff = target - now;

      const labelEl = $('#countdownLabel');

      if (diff <= 0) {
        $('#countDays').textContent = '0';
        $('#countHours').textContent = '0';
        $('#countMinutes').textContent = '0';
        $('#countSeconds').textContent = '0';
        labelEl.textContent = '결혼식이 시작되었습니다';
        return;
      }

      const totalDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
      labelEl.textContent = `결혼식까지 D-${totalDays}`;

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      $('#countDays').textContent = days;
      $('#countHours').textContent = String(hours).padStart(2, '0');
      $('#countMinutes').textContent = String(minutes).padStart(2, '0');
      $('#countSeconds').textContent = String(seconds).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  /* ═══════════════════════════════════════════
     Greeting Section
     ═══════════════════════════════════════════ */

  function initGreeting() {
    $('#greetingTitle').textContent = CONFIG.greeting.title;
    $('#greetingContent').textContent = CONFIG.greeting.content;

    const g = CONFIG.groom;
    const b = CONFIG.bride;

    function parentLine(father, mother, fatherDeceased, motherDeceased) {
      const fd = fatherDeceased ? ' deceased' : '';
      const md = motherDeceased ? ' deceased' : '';
      return `<span class="${fd}">${father}</span> · <span class="${md}">${mother}</span>`;
    }

    const parentsHTML = `
      <div class="parent-row">
        ${parentLine(g.father, g.mother, g.fatherDeceased, g.motherDeceased)}
        <span class="parent-rel">의 ${g.relation || '아들'}</span>
        <span class="child-name">${g.shortName || g.name}</span>
      </div>
      <div class="parent-row">
        ${parentLine(b.father, b.mother, b.fatherDeceased, b.motherDeceased)}
        <span class="parent-rel">의 ${b.relation || '딸'}</span>
        <span class="child-name">${b.shortName || b.name}</span>
      </div>
    `;

    $('#greetingParents').innerHTML = parentsHTML;
  }

  /* ═══════════════════════════════════════════
     Calendar Section
     ═══════════════════════════════════════════ */

  function initCalendar() {
    const dt = getWeddingDateTime();
    const year = dt.getFullYear();
    const month = dt.getMonth();
    const weddingDay = dt.getDate();

    const grid = $('#calendarGrid');

    // Header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    grid.innerHTML = `<div class="calendar__header">${monthNames[month]} ${year}</div>`;

    // Weekdays
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const wdRow = document.createElement('div');
    wdRow.className = 'calendar__weekdays';
    weekdays.forEach(wd => {
      const el = document.createElement('span');
      el.className = 'calendar__weekday';
      el.textContent = wd;
      wdRow.appendChild(el);
    });
    grid.appendChild(wdRow);

    // Days
    const daysContainer = document.createElement('div');
    daysContainer.className = 'calendar__days';

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('span');
      empty.className = 'calendar__day is-empty';
      daysContainer.appendChild(empty);
    }

    for (let d = 1; d <= lastDate; d++) {
      const dayEl = document.createElement('span');
      dayEl.className = 'calendar__day';
      if (d === weddingDay) dayEl.classList.add('is-today');
      dayEl.textContent = d;
      daysContainer.appendChild(dayEl);
    }

    grid.appendChild(daysContainer);

    // Google Calendar link
    const startDate = dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const endDt = new Date(dt.getTime() + 2 * 60 * 60 * 1000);
    const endDate = endDt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(CONFIG.groom.name + ' ♥ ' + CONFIG.bride.name + ' 결혼식')}&dates=${startDate}/${endDate}&location=${encodeURIComponent(CONFIG.wedding.venue + ' ' + CONFIG.wedding.address)}&details=${encodeURIComponent('결혼식에 초대합니다.')}`;
    $('#googleCalBtn').href = gcalUrl;

    // ICS download (Apple Calendar)
    $('#icsDownloadBtn').addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Wedding//Invitation//KO',
        'BEGIN:VEVENT',
        `DTSTART:${startDate}`,
        `DTEND:${endDate}`,
        `SUMMARY:${CONFIG.groom.name} ♥ ${CONFIG.bride.name} 결혼식`,
        `LOCATION:${CONFIG.wedding.venue} ${CONFIG.wedding.address}`,
        'DESCRIPTION:결혼식에 초대합니다.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wedding.ics';
      a.click();
      URL.revokeObjectURL(url);
      showToast('캘린더 파일이 다운로드됩니다');
    });
  }

  /* ═══════════════════════════════════════════
     Story Section
     ═══════════════════════════════════════════ */

  function initStory(storyImages) {
    $('#storyTitle').textContent = CONFIG.story.title;
    $('#storyContent').textContent = CONFIG.story.content;

    const container = $('#storyPhotos');
    const placeholder = container.querySelector('.loading-placeholder');
    if (placeholder) placeholder.remove();

    if (storyImages.length === 0) return;

    storyImages.forEach((src, i) => {
      const div = document.createElement('div');
      div.className = 'story__photo-item animate-item';
      div.setAttribute('data-animate', 'fade-up');
      div.innerHTML = `<img src="${src}" alt="스토리 사진 ${i + 1}" loading="lazy">`;
      div.addEventListener('click', () => openPhotoModal(storyImages, i));
      container.appendChild(div);
    });
  }

  /* ═══════════════════════════════════════════
     Gallery Section
     ═══════════════════════════════════════════ */

  function initGallery(galleryImages) {
    const grid = $('#galleryGrid');
    const placeholder = grid.querySelector('.loading-placeholder');
    if (placeholder) placeholder.remove();

    if (galleryImages.length === 0) {
      const gallerySection = $('#gallery');
      if (gallerySection) gallerySection.style.display = 'none';
      return;
    }

    const fullImages = galleryImages.map(src => src.replace('/thumb/', '/'));

    galleryImages.forEach((src, i) => {
      const div = document.createElement('div');
      div.className = 'gallery__item animate-item';
      div.setAttribute('data-animate', 'scale-in');
      div.innerHTML = `<img src="${src}" alt="갤러리 사진 ${i + 1}" loading="lazy">`;
      div.addEventListener('click', () => openPhotoModal(fullImages, i));
      grid.appendChild(div);
    });
  }

  /* ═══════════════════════════════════════════
     Photo Modal (with swipe)
     ═══════════════════════════════════════════ */

  let modalImages = [];
  let modalIndex = 0;
  let touchStartX = 0;
  let touchEndX = 0;
  let touchStartY = 0;
  let touchEndY = 0;

  function openPhotoModal(images, index) {
    modalImages = images;
    modalIndex = index;
    showModalImage();
    $('#photoModal').classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closePhotoModal() {
    $('#photoModal').classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  function showModalImage() {
    const img = $('#modalImg');
    img.src = modalImages[modalIndex];
    $('#modalCounter').textContent = `${modalIndex + 1} / ${modalImages.length}`;

    $('#modalPrev').style.display = modalIndex > 0 ? '' : 'none';
    $('#modalNext').style.display = modalIndex < modalImages.length - 1 ? '' : 'none';
  }

  function modalNavigate(dir) {
    const newIndex = modalIndex + dir;
    if (newIndex >= 0 && newIndex < modalImages.length) {
      modalIndex = newIndex;
      showModalImage();
    }
  }

  function initPhotoModal() {
    $('#modalClose').addEventListener('click', closePhotoModal);
    $('#modalPrev').addEventListener('click', () => modalNavigate(-1));
    $('#modalNext').addEventListener('click', () => modalNavigate(1));

    const modal = $('#photoModal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.id === 'modalContainer') {
        closePhotoModal();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closePhotoModal();
      if (e.key === 'ArrowLeft') modalNavigate(-1);
      if (e.key === 'ArrowRight') modalNavigate(1);
    });

    // Swipe support
    const container = $('#modalContainer');

    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const minSwipe = 50;

    if (Math.abs(diffX) < minSwipe || Math.abs(diffX) < Math.abs(diffY)) return;

    if (diffX > 0) {
      modalNavigate(1);  // swipe left -> next
    } else {
      modalNavigate(-1); // swipe right -> prev
    }
  }

  /* ═══════════════════════════════════════════
     Location Section
     ═══════════════════════════════════════════ */

  function initLocation() {
    const w = CONFIG.wedding;
    $('#locationVenue').textContent = [w.venue, w.hall].filter(Boolean).join(' ');
    $('#locationAddress').textContent = w.address;
    $('#locationTel').textContent = w.tel ? `Tel. ${w.tel}` : '';
    const mapImg = $('#locationMapImg');
    mapImg.src = 'images/location/1.jpg';
    mapImg.addEventListener('click', () => openPhotoModal([mapImg.getAttribute('src')], 0));
    $('#kakaoMapBtn').href = w.mapLinks.kakao || '#';
    $('#naverMapBtn').href = w.mapLinks.naver || '#';

    $('#copyAddressBtn').addEventListener('click', () => {
      copyToClipboard(w.address, '주소가 복사되었습니다');
    });

    renderTransport();
  }

  // 줄마다 마지막 띄어쓰기를 줄바꿈 없는 공백으로 바꿔, 마지막 단어 하나만 다음 줄로 떨어지지 않게 함
  function keepLastWordTogether(text) {
    return text.split('\n').map((line) => line.replace(/ (\S+)$/, '\u00A0$1')).join('\n');
  }

  function renderTransport() {
    const container = $('#transport');
    const groups = CONFIG.transport || [];
    if (!container) return;
    if (groups.length === 0) {
      container.style.display = 'none';
      return;
    }

    groups.forEach((group) => {
      const block = document.createElement('div');
      block.className = 'transport__group animate-item';
      block.setAttribute('data-animate', 'fade-up');

      const title = document.createElement('h3');
      title.className = 'transport__title';
      title.textContent = group.title;
      block.appendChild(title);

      const list = document.createElement('ul');
      list.className = 'transport__list';
      (group.items || []).forEach((text) => {
        const li = document.createElement('li');
        // 문장 끝의 괄호 설명은 다음 줄로 분리 (예: "… P4입니다. (주차 후 계단 이용)")
        const m = String(text).match(/^([\s\S]*\S)\s*(\([^()]*\))$/);
        li.appendChild(document.createTextNode(keepLastWordTogether(m ? m[1] : String(text))));
        if (m) {
          const note = document.createElement('span');
          note.className = 'transport__note';
          note.textContent = m[2];
          li.appendChild(note);
        }
        list.appendChild(li);
      });
      block.appendChild(list);

      if (group.image) {
        const fig = document.createElement('div');
        fig.className = 'transport__image';
        const img = document.createElement('img');
        img.src = group.image;
        img.alt = `${group.title} 안내도`;
        img.loading = 'lazy';
        img.addEventListener('click', () => openPhotoModal([group.image], 0));
        img.addEventListener('error', () => fig.remove());
        fig.appendChild(img);
        block.appendChild(fig);
      }

      container.appendChild(block);
    });
  }

  /* ═══════════════════════════════════════════
     Section Visibility
     ═══════════════════════════════════════════ */

  function applySectionVisibility() {
    const s = CONFIG.sections || {};
    if (s.story === false) $('#story').style.display = 'none';
    if (s.accounts === false) $('#account').style.display = 'none';
    if (s.contacts === false) $('#contact').style.display = 'none';
  }

  // 숨겨진 섹션 때문에 장식 구분선이 연달아 나오거나 맨 끝에 남지 않도록 정리
  function tidyDividers() {
    const children = [...$('#mainContent').children];
    const isHidden = (el) => el.style.display === 'none';
    let prevWasDivider = true; // hero 바로 앞에는 구분선이 없으므로 의미 없음
    children.forEach((el) => {
      if (!el.classList.contains('leaf-divider')) {
        if (!isHidden(el)) prevWasDivider = false;
        return;
      }
      el.style.display = '';
      if (prevWasDivider) {
        el.style.display = 'none';
      } else {
        prevWasDivider = true;
      }
    });
    // 푸터 직전의 마지막 구분선 제거
    for (let i = children.length - 1; i >= 0; i--) {
      const el = children[i];
      if (el.tagName === 'FOOTER' || isHidden(el)) continue;
      if (el.classList.contains('leaf-divider')) el.style.display = 'none';
      break;
    }
  }

  /* ═══════════════════════════════════════════
     Account Section (축의금)
     ═══════════════════════════════════════════ */

  function renderAccounts(accounts, containerId) {
    const container = $(`#${containerId}`);
    // 은행·계좌번호가 채워진 계좌만 표시
    const filled = (accounts || []).filter((acc) => acc && acc.bank && acc.number);
    filled.forEach((acc) => {
      const item = document.createElement('div');
      item.className = 'account-item';
      item.innerHTML = `
        <div class="account-item__info">
          <div class="account-item__role">${acc.role}</div>
          <div class="account-item__detail">
            <span class="account-item__name">${acc.name || ''}</span>
            ${acc.bank} ${acc.number}
          </div>
        </div>
        <button class="account-item__copy" data-account="${acc.bank} ${acc.number} ${acc.name || ''}">
          복사
        </button>
      `;
      container.appendChild(item);
    });
    return filled.length;
  }

  function initAccordion(triggerId, panelId) {
    const trigger = $(`#${triggerId}`);
    const panel = $(`#${panelId}`);

    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', !expanded);

      if (!expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0';
      }
    });
  }

  function initAccounts() {
    const groomCount = renderAccounts(CONFIG.accounts.groom, 'groomAccountList');
    const brideCount = renderAccounts(CONFIG.accounts.bride, 'brideAccountList');

    // 채워진 계좌가 없는 쪽은 칸을, 양쪽 모두 없으면 섹션 전체를 숨김
    if (!groomCount) $('#groomAccordion').closest('.accordion').style.display = 'none';
    if (!brideCount) $('#brideAccordion').closest('.accordion').style.display = 'none';
    if (!groomCount && !brideCount) $('#account').style.display = 'none';

    initAccordion('groomAccordion', 'groomAccordionPanel');
    initAccordion('brideAccordion', 'brideAccordionPanel');

    // Copy account delegates
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.account-item__copy');
      if (!btn) return;
      const text = btn.dataset.account;
      copyToClipboard(text, '계좌번호가 복사되었습니다');
    });
  }

  /* ═══════════════════════════════════════════
     Contact Section (연락하실 곳)
     ═══════════════════════════════════════════ */

  function renderContacts(contacts, containerId) {
    const container = $(`#${containerId}`);
    // 전화번호가 채워진 사람만 표시
    const filled = (contacts || []).filter((c) => c && c.phone);
    filled.forEach((c) => {
      const tel = String(c.phone).replace(/[^0-9+]/g, '');
      const who = `${c.role} ${c.name || ''}`.trim();
      const item = document.createElement('div');
      item.className = 'account-item contact-item';
      item.innerHTML = `
        <div class="account-item__info">
          <div class="account-item__role">${c.role}</div>
          <div class="account-item__detail">
            <span class="account-item__name">${c.name || ''}</span>
            ${c.phone}
          </div>
        </div>
        <div class="contact-item__actions">
          <a class="contact-item__btn" href="tel:${tel}" aria-label="${who}에게 전화하기">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </a>
          <a class="contact-item__btn" href="sms:${tel}" aria-label="${who}에게 문자 보내기">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z"/></svg>
          </a>
        </div>
      `;
      container.appendChild(item);
    });
    return filled.length;
  }

  function initContacts() {
    if (!CONFIG.contacts) {
      $('#contact').style.display = 'none';
      return;
    }
    const groomCount = renderContacts(CONFIG.contacts.groom, 'groomContactList');
    const brideCount = renderContacts(CONFIG.contacts.bride, 'brideContactList');

    // 채워진 연락처가 없는 쪽은 칸을, 양쪽 모두 없으면 섹션 전체를 숨김
    if (!groomCount) $('#groomContactAccordion').closest('.accordion').style.display = 'none';
    if (!brideCount) $('#brideContactAccordion').closest('.accordion').style.display = 'none';
    if (!groomCount && !brideCount) $('#contact').style.display = 'none';

    initAccordion('groomContactAccordion', 'groomContactPanel');
    initAccordion('brideContactAccordion', 'brideContactPanel');
  }

  /* ═══════════════════════════════════════════
     Footer
     ═══════════════════════════════════════════ */

  function initFooter() {
    const dt = getWeddingDateTime();
    const year = dt.getFullYear();
    const month = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    $('#footerText').textContent = `${CONFIG.groom.name} & ${CONFIG.bride.name} — ${year}.${month}.${day}`;
  }

  /* ═══════════════════════════════════════════
     Loading Placeholders
     ═══════════════════════════════════════════ */

  function showLoadingPlaceholders() {
    const storyPhotos = $('#storyPhotos');
    const galleryGrid = $('#galleryGrid');

    const placeholderHTML = '<div class="loading-placeholder"><span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span></div>';

    if (storyPhotos) storyPhotos.innerHTML = placeholderHTML;
    if (galleryGrid) galleryGrid.innerHTML = placeholderHTML;
  }

  /* ═══════════════════════════════════════════
     Scroll Animations (IntersectionObserver)
     ═══════════════════════════════════════════ */

  function initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    // Observe initial static items
    $$('.animate-item').forEach((el) => observer.observe(el));

    // Re-observe after dynamic content is added (MutationObserver)
    const mutObs = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.classList && node.classList.contains('animate-item')) {
            observer.observe(node);
          }
          if (node.querySelectorAll) {
            node.querySelectorAll('.animate-item').forEach((el) => observer.observe(el));
          }
        });
      });
    });

    mutObs.observe(document.body, { childList: true, subtree: true });
  }

  /* ═══════════════════════════════════════════
     Background Music
     - 음원 방식 2가지 (config.bgm)
       · youtubeId: 공식 유튜브 영상을 1x1 숨김 플레이어로 재생 (음원 파일을 직접 올리지 않음)
       · src: mp3 등 음원 파일
     - 브라우저는 사용자 터치 전 소리 재생을 막으므로, 첫 터치(= '초대장 열기')에서 재생 시작
     - 음소거 버튼: 재생 ↔ 정지 토글 (사용자가 끈 경우 다시 켜기 전까지 재생하지 않음)
     - 다른 앱/탭으로 나가면 일시정지, 돌아오면 이어서 재생
     ═══════════════════════════════════════════ */

  function bgmVolume(cfg) {
    return typeof cfg.volume === 'number' ? cfg.volume : 0.5;
  }

  // mp3 등 <audio> 로 재생
  function createAudioBgm(cfg, onChange) {
    const audio = $('#bgm');
    audio.src = cfg.src;
    audio.volume = bgmVolume(cfg); // iOS 는 무시(항상 1)
    audio.addEventListener('play', onChange);
    audio.addEventListener('pause', onChange);
    return {
      isPlaying: () => !audio.paused,
      play: () => { audio.play().catch(() => {}); },
      pause: () => audio.pause()
    };
  }

  // 공식 유튜브 영상을 숨긴 플레이어로 재생 (YouTube IFrame API)
  function createYoutubeBgm(cfg, onChange, onFail) {
    const volume = Math.round(bgmVolume(cfg) * 100);
    let player = null;
    let ready = false;
    let playing = false;
    let wantPlay = false;

    const start = () => {
      try {
        player.unMute();
        player.setVolume(volume);
        player.playVideo();
      } catch (e) { /* 플레이어 준비 전 */ }
    };

    const create = () => {
      player = new window.YT.Player('bgmYoutube', {
        width: 1,
        height: 1,
        videoId: cfg.youtubeId,
        playerVars: {
          autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0,
          playsinline: 1, loop: 1, playlist: cfg.youtubeId
        },
        events: {
          onReady: () => { ready = true; if (wantPlay) start(); },
          onStateChange: (e) => {
            const S = window.YT.PlayerState;
            playing = e.data === S.PLAYING || e.data === S.BUFFERING;
            onChange();
          },
          onError: onFail
        }
      });
    };

    if (window.YT && window.YT.Player) {
      create();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); create(); };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = onFail;
      document.head.appendChild(tag);
    }

    return {
      isPlaying: () => playing,
      play: () => { wantPlay = true; if (ready) start(); },
      pause: () => { wantPlay = false; if (ready) player.pauseVideo(); }
    };
  }

  function initBgm() {
    const cfg = CONFIG.bgm;
    const btn = $('#bgmToggle');
    if (!cfg || !btn || !(cfg.youtubeId || cfg.src)) return;

    let userMuted = false;
    let resumeOnVisible = false;
    let bgm = null;

    const unlockEvents = ['click', 'touchend', 'keydown'];
    const removeUnlock = () => unlockEvents.forEach((t) => document.removeEventListener(t, unlock, true));

    const render = () => {
      const playing = bgm ? bgm.isPlaying() : false;
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(!playing));
      btn.setAttribute('aria-label', playing ? '배경음악 끄기' : '배경음악 켜기');
      if (playing) removeUnlock(); // 재생이 시작되면 더 이상 첫 터치를 기다리지 않음
    };

    const fail = () => { // 영상 재생 불가(임베드 금지·삭제 등) → 버튼 숨김
      removeUnlock();
      btn.hidden = true;
    };

    bgm = cfg.youtubeId ? createYoutubeBgm(cfg, render, fail) : createAudioBgm(cfg, render);
    btn.hidden = false;

    // 첫 사용자 동작에서 재생 (브라우저 자동재생 정책)
    function unlock(e) {
      if (e.target.closest && e.target.closest('#bgmToggle')) return; // 버튼 자체는 토글이 처리
      if (userMuted || bgm.isPlaying()) return;
      bgm.play();
    }
    unlockEvents.forEach((t) => document.addEventListener(t, unlock, true));

    btn.addEventListener('click', () => {
      if (bgm.isPlaying()) {
        userMuted = true;
        bgm.pause();
      } else {
        userMuted = false;
        bgm.play();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (bgm.isPlaying()) { bgm.pause(); resumeOnVisible = true; }
      } else if (resumeOnVisible) {
        resumeOnVisible = false;
        if (!userMuted) bgm.play();
      }
    });

    render();

    // 커튼이 없으면 바로 재생 시도 (자동재생이 허용되는 환경)
    if (CONFIG.useCurtain === false) bgm.play();
  }

  /* ═══════════════════════════════════════════
     Image Protection (초상권 보호)
     - 웹페이지에서 스크린샷 자체를 막는 표준 API 는 없음 → 확대·저장 차단 + 캡처 '방해'
     - 확대: 모바일 핀치/더블탭, PC Ctrl+휠·Ctrl +/-/0 차단
       (브라우저 메뉴의 확대 버튼은 막을 수 없으므로, 확대 상태가 감지되면 사진을 가림)
     - 저장: 우클릭·길게 누르기·드래그 차단
     - 캡처 방해(PC): 창 포커스 이탈 / Win·Cmd 키 / PrintScreen 시 사진을 흐리게 가림,
       PrintScreen 후 클립보드 비우기, 인쇄 차단
     ═══════════════════════════════════════════ */

  function initImageProtection() {
    const body = document.body;
    const shieldReasons = new Set();
    const setShield = (reason, on) => {
      if (on) shieldReasons.add(reason); else shieldReasons.delete(reason);
      body.classList.toggle('is-shielded', shieldReasons.size > 0);
    };

    // ── 확대 차단 (모바일) ──
    // iOS Safari 는 viewport 의 user-scalable=no 를 무시하므로 제스처 이벤트를 직접 막음
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((type) => {
      document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
    });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
    // 더블탭 확대는 CSS touch-action 으로 차단 (JS 로 막으면 빠른 연속 탭 클릭이 씹힘)

    // ── 확대 차단 (PC) ──
    window.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault(); // Ctrl+휠, 트랙패드 핀치
    }, { passive: false });

    // ── 확대 상태 감지 시 사진 가림 (차단을 우회한 경우 대비) ──
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const checkZoom = () => {
      const vv = window.visualViewport;
      const pinchZoomed = vv ? vv.scale > 1.05 : false;
      // PC 브라우저 확대: 창 바깥 폭 / 안쪽 폭 비율로 추정 (스크롤바·테두리 여유 15%)
      const browserZoomed = finePointer && window.outerWidth > 0 &&
        window.outerWidth / window.innerWidth > 1.15;
      setShield('zoom', pinchZoomed || browserZoomed);
    };
    if (window.visualViewport) window.visualViewport.addEventListener('resize', checkZoom);
    window.addEventListener('resize', checkZoom);
    checkZoom();

    // ── 저장 차단 ──
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('img, .hero, .gallery, .photo-modal, .location__map, .transport__image')) {
        e.preventDefault();
      }
    });
    document.addEventListener('dragstart', (e) => {
      if (e.target.tagName === 'IMG') e.preventDefault();
    });

    // ── 캡처 방해 (PC) ──
    const shieldBriefly = (ms = 1500) => {
      setShield('key', true);
      clearTimeout(shieldBriefly.timer);
      shieldBriefly.timer = setTimeout(() => setShield('key', false), ms);
    };

    window.addEventListener('blur', () => setShield('blur', true));
    window.addEventListener('focus', () => setShield('blur', false));
    document.addEventListener('visibilitychange', () => setShield('hidden', document.hidden));

    document.addEventListener('keydown', (e) => {
      const key = e.key;
      const mod = e.ctrlKey || e.metaKey;
      // 확대 단축키
      if (mod && ['+', '=', '-', '_', '0'].includes(key)) { e.preventDefault(); return; }
      // 인쇄·저장 단축키
      if (mod && ['p', 'P', 's', 'S'].includes(key)) { e.preventDefault(); shieldBriefly(); return; }
      // Win(Win+Shift+S 캡처 도구), Cmd(Cmd+Shift+3/4/5) 를 누르는 순간 미리 가림
      if (key === 'Meta' || key === 'OS' || (e.metaKey && e.shiftKey)) shieldBriefly(3000);
      if (key === 'PrintScreen') shieldBriefly(3000);
    });
    document.addEventListener('keyup', (e) => {
      if (e.key === 'PrintScreen') {
        shieldBriefly(3000);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
        showToast('사진 보호를 위해 캡처가 제한된 페이지입니다');
      }
    });

    window.addEventListener('beforeprint', () => setShield('print', true));
    window.addEventListener('afterprint', () => setShield('print', false));
  }

  /* ═══════════════════════════════════════════
     Init
     ═══════════════════════════════════════════ */

  async function init() {
    initImageProtection();
    initBgm();
    applySectionVisibility();
    setMetaTags();
    initCurtain();
    initHero();
    initCountdown();
    initGreeting();
    initCalendar();

    // Show loading placeholders while detecting images
    showLoadingPlaceholders();

    // Init sections that don't depend on image detection
    initPhotoModal();
    initLocation();
    initContacts();
    initAccounts();
    initFooter();
    initScrollAnimations();

    // Set story text immediately (photos load async)
    $('#storyTitle').textContent = CONFIG.story.title;
    $('#storyContent').textContent = CONFIG.story.content;

    // Auto-detect story and gallery images in parallel
    const [storyImages, galleryImages] = await Promise.all([
      loadImagesFromFolder('story'),
      // 썸네일(images/gallery/thumb/N.jpg)로 개수를 감지하고, 원본(images/gallery/N.jpg)은 확대 시에만 로드
      loadImagesFromFolder('gallery/thumb')
    ]);

    // Render sections with discovered images
    initStory(storyImages);
    initGallery(galleryImages);
    tidyDividers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
