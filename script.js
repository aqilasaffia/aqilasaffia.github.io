const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll('[data-dialog]').forEach(btn => {
  const dialog = document.getElementById(btn.dataset.dialog);
  if (!dialog) return;

  btn.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.tasks-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
});

document.querySelectorAll('.stack').forEach(stack => {
  const cards = [...stack.querySelectorAll('img')];
  if (cards.length < 2) return;

  stack.classList.add('is-stack');
  const media = stack.parentElement;
  let order = cards.slice();
  let busy = false;

  const caption = media.closest('figure')?.querySelector('figcaption');
  const count = document.createElement('span');
  count.className = 'slide-count';
  media.append(count);

  const render = () => {
    order.forEach((img, i) => {
      img.dataset.pos = Math.min(i, 3);
      img.style.zIndex = order.length - i;
      img.style.transform = '';
    });
    count.textContent = `${cards.indexOf(order[0]) + 1} / ${cards.length}`;
    if (caption) caption.textContent = order[0].alt;
  };

  const next = (side = -1) => {
    if (busy) return;
    busy = true;
    const top = order[0];
    top.style.transform = `translateX(${side * 120}%) rotate(${side * 14}deg)`;
    setTimeout(() => {
      top.classList.add('no-anim');
      order.push(order.shift());
      render();
      requestAnimationFrame(() => top.classList.remove('no-anim'));
      busy = false;
    }, 300);
  };

  const prev = () => {
    if (busy) return;
    order.unshift(order.pop());
    render();
  };

  [['prev', '‹', prev, 'Previous photo'], ['next', '›', () => next(-1), 'Next photo']].forEach(([cls, label, fn, name]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `slide-btn ${cls}`;
    btn.textContent = label;
    btn.setAttribute('aria-label', name);
    btn.addEventListener('click', fn);
    media.append(btn);
  });

  let startX = null;
  let dx = 0;

  stack.addEventListener('pointerdown', (e) => {
    if (busy) return;
    startX = e.clientX;
    dx = 0;
    order[0].classList.add('no-anim');
    stack.setPointerCapture(e.pointerId);
  });

  stack.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    order[0].style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  });

  const release = () => {
    if (startX === null) return;
    startX = null;
    order[0].classList.remove('no-anim');
    if (Math.abs(dx) > 60) next(Math.sign(dx));
    else if (Math.abs(dx) < 5) next(-1);
    else order[0].style.transform = '';
  };

  stack.addEventListener('pointerup', release);
  stack.addEventListener('pointercancel', release);

  render();
});

const mockups = document.querySelectorAll('.mockups');

if (mockups.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let ticking = false;

  const updateMockups = () => {
    ticking = false;
    mockups.forEach(el => {
      const rect = el.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
      const t = Math.min(Math.max((0.62 - distance) / 0.42, 0), 1);
      el.style.setProperty('--open', (t * t * (3 - 2 * t)).toFixed(3));
    });
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateMockups);
  };

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate);
  updateMockups();
}

document.querySelectorAll('.nfc-demo, .stock-demo').forEach(demo => {
  new IntersectionObserver(([entry]) => {
    demo.classList.toggle('playing', entry.isIntersecting);
  }, { threshold: 0.25 }).observe(demo);
});

const folderStage = document.getElementById('folder-stage');

if (folderStage) {
  const folder = folderStage.querySelector('.folder');
  const detail = document.getElementById('folder-detail');
  const cards = folderStage.querySelectorAll('.fcard');

  folder.addEventListener('click', () => {
    const open = folderStage.classList.toggle('open');
    folder.classList.toggle('open', open);
    folder.setAttribute('aria-expanded', open);
    if (!open) {
      cards.forEach(card => card.classList.remove('active'));
      detail.replaceChildren();
    }
  });

  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(other => other.classList.toggle('active', other === card));
      const { title, text, tech, date } = card.dataset;
      detail.innerHTML = '';
      const heading = document.createElement('h4');
      heading.textContent = title;
      const meta = document.createElement('span');
      meta.className = 'date';
      meta.textContent = `${date} · ${tech}`;
      const body = document.createElement('p');
      body.textContent = text;
      detail.append(heading, meta, body);
    });
  });
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  const titles = document.querySelectorAll('.title');
  let titleTicking = false;

  const scaleTitles = () => {
    titleTicking = false;
    titles.forEach(title => {
      const top = title.getBoundingClientRect().top;
      const progress = Math.min(Math.max((innerHeight - top) / (innerHeight * 0.55), 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      title.style.transform = `scale(${1 + (1 - eased) * 1.6})`;
      title.style.opacity = 0.25 + eased * 0.75;
    });
  };

  addEventListener('scroll', () => {
    if (titleTicking) return;
    titleTicking = true;
    requestAnimationFrame(scaleTitles);
  }, { passive: true });
  scaleTitles();

  const typeTargets = document.querySelectorAll('.hero-sub, .about-body p, .job-summary, .lede');

  const typeOut = el => {
    const text = el.dataset.text;
    const visible = el.querySelector('[aria-hidden]');
    const step = Math.max(1, Math.ceil(text.length / 70));
    let shown = 0;
    el.classList.add('typing');
    const tick = () => {
      shown = Math.min(text.length, shown + step);
      visible.textContent = text.slice(0, shown);
      if (shown < text.length) setTimeout(tick, 14);
      else el.classList.remove('typing');
    };
    tick();
  };

  const typeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      typeObserver.unobserve(entry.target);
      typeOut(entry.target);
    });
  }, { threshold: 0.6 });

  typeTargets.forEach(el => {
    if (el.children.length) return;
    el.dataset.text = el.textContent.trim();
    el.style.minHeight = `${el.offsetHeight}px`;
    el.textContent = '';
    const hidden = document.createElement('span');
    hidden.className = 'sr-only';
    hidden.textContent = el.dataset.text;
    const visible = document.createElement('span');
    visible.setAttribute('aria-hidden', 'true');
    el.append(hidden, visible);
    typeObserver.observe(el);
  });
}

const journey = document.getElementById('journey');

if (journey) {
  journey.classList.add('live');
  const stops = journey.querySelectorAll('.stop');
  const last = stops.length - 1;
  let journeyTicking = false;

  const walk = () => {
    journeyTicking = false;
    const rect = journey.getBoundingClientRect();
    const raw = (innerHeight * 0.8 - rect.top) / (rect.height + innerHeight * 0.3);
    const p = reduceMotion ? 1 : Math.min(Math.max(raw, 0), 1);
    journey.style.setProperty('--p', p.toFixed(3));
    stops.forEach((stop, i) => stop.classList.toggle('reached', p >= i / last - 0.02));
  };

  addEventListener('scroll', () => {
    if (journeyTicking) return;
    journeyTicking = true;
    requestAnimationFrame(walk);
  }, { passive: true });
  addEventListener('resize', walk);
  walk();
}

const bubble = document.querySelector('.hero-bubble');

if (bubble && !reduceMotion) {
  const lines = bubble.dataset.lines.split('|');
  const text = bubble.querySelector('.bubble-text');
  const me = bubble.closest('.hero-me');
  const wait = ms => new Promise(done => setTimeout(done, ms));
  let index = 0;

  const say = async () => {
    const line = lines[index];
    text.innerHTML = '<span class="bubble-dots"><i></i><i></i><i></i></span>';
    await wait(900);
    me.classList.remove('talking');
    void me.offsetWidth;
    me.classList.add('talking');
    text.textContent = '';
    for (let i = 1; i <= line.length; i += 1) {
      text.textContent = line.slice(0, i);
      await wait(28);
    }
    await wait(2600);
    index = (index + 1) % lines.length;
    say();
  };

  setTimeout(say, 700);
}

const timeline = document.getElementById('timeline');

if (timeline && !reduceMotion) {
  timeline.classList.add('live');
  let timelineTicking = false;

  const fillLine = () => {
    timelineTicking = false;
    const rect = timeline.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.85 - rect.top) / (innerHeight * 0.6), 0), 1);
    timeline.style.setProperty('--p', p.toFixed(3));
  };

  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('seen');
      reveal.unobserve(entry.target);
    });
  }, { threshold: 0.25 });
  timeline.querySelectorAll('.tl-item').forEach(item => reveal.observe(item));

  addEventListener('scroll', () => {
    if (timelineTicking) return;
    timelineTicking = true;
    requestAnimationFrame(fillLine);
  }, { passive: true });
  fillLine();
}

const deck = document.querySelector('.deck');

if (deck) {
  const record = deck.querySelector('.record');
  const label = record.querySelector('.record-label b');
  const tracklist = deck.querySelector('.tracklist');
  const discs = document.querySelectorAll('.disc');

  const play = disc => {
    discs.forEach(d => {
      const on = d === disc;
      d.classList.toggle('active', on);
      d.setAttribute('aria-selected', on);
    });
    record.style.setProperty('--label', disc.style.getPropertyValue('--label'));
    label.textContent = disc.dataset.name;
    tracklist.querySelector('h3').textContent = disc.dataset.name;
    const list = tracklist.querySelector('ol');
    list.replaceChildren(...disc.dataset.skills.split('|').map((skill, i) => {
      const item = document.createElement('li');
      const num = document.createElement('span');
      num.textContent = String(i + 1).padStart(2, '0');
      item.append(num, skill.replace('&amp;', '&'));
      return item;
    }));
    if (reduceMotion) return;
    deck.classList.remove('swap', 'spinning');
    void deck.offsetWidth;
    deck.classList.add('swap');
    setTimeout(() => {
      deck.classList.remove('swap');
      deck.classList.add('spinning');
    }, 550);
  };

  discs.forEach(disc => disc.addEventListener('click', () => play(disc)));

  if (!reduceMotion) {
    new IntersectionObserver(([entry]) => {
      deck.classList.toggle('spinning', entry.isIntersecting);
    }, { threshold: 0.4 }).observe(deck);
  }
}

const contactForm = document.getElementById('contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('user-name').value;
    const email = document.getElementById('user-email').value;
    const message = document.getElementById('message').value;

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:aqilasaffia@gmail.com?subject=${subject}&body=${body}`;

    contactForm.reset();
  });
}
