// The homepage's three small interactions. Nothing here is stored or sent anywhere.
{
  const $ = (id) => document.getElementById(id);

  // The phone: the same steps as the app, with the app's own words.
  const phone = $('phone');
  const say = {
    shield: 'You just opened an app at bedtime. Go ahead, tap one.',
    reach: 'Hold the circle to open the app, or put it down.',
    feed: 'Open for 10 minutes. Then the pause comes back.',
    off: 'That’s it. That’s the whole idea.',
  };
  const show = (name) => {
    for (const s of phone.querySelectorAll('.scr')) s.hidden = !s.classList.contains(name);
    phone.classList.toggle('flat', name === 'off');
    $('say').textContent = say[name];
    $('again').hidden = name === 'shield' || name === 'reach';
    $('tell').hidden = name !== 'off';
  };
  $('open').addEventListener('click', () => show('reach'));
  $('nah').addEventListener('click', () => show('off'));
  $('down').addEventListener('click', () => show('off'));
  $('again').addEventListener('click', () => show('shield'));

  // Three seconds, and letting go empties it. Keyboards and screen readers just press it.
  const hold = $('hold');
  let timer;
  const release = () => { clearTimeout(timer); hold.classList.remove('on'); };
  hold.addEventListener('pointerdown', () => {
    hold.classList.add('on');
    timer = setTimeout(() => { release(); show('feed'); }, 3000);
  });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) hold.addEventListener(e, release);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('click', (e) => { if (e.detail === 0) show('feed'); });

  // The day: which hours have a pause in them.
  const words = ['No', 'One', 'Two', 'Three', 'Four'];
  const picks = [...document.querySelectorAll('.picks button')];
  const drawDay = () => {
    let n = 0;
    for (const b of picks) {
      const on = b.getAttribute('aria-pressed') === 'true';
      if (on) n++;
      document.querySelector(`.track [data-w=${b.dataset.w}]`).classList.toggle('on', on);
    }
    $('sum').textContent = n === 0
      ? 'Nothing picked. Your phone is just your phone.'
      : `${words[n]} hour${n > 1 ? 's' : ''} a day with a pause in ${n > 1 ? 'them' : 'it'}. The other ${24 - n}, your phone is just your phone.${n > 2 ? ' That’s a lot of the day. Fine to start smaller.' : ''}`;
  };
  for (const b of picks) b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    drawDay();
  });
  drawDay();

  // Three real pages from the app (content/entries.json in the app repo).
  const pages = [
    {
      src: 'Nov 12 · Seneca, Letters 1.3 (trans. Richard Gummere)',
      title: 'The evening is the one thing you own.',
      body: ['“Nothing, Lucilius, is ours, except time.” Seneca, writing to a friend about more or less this.', 'Everything else you have, you got from somewhere and you’ll hand on.', 'So the twenty minutes are yours to spend badly or on purpose, and tonight you get to pick which. That’s the whole difference and it isn’t a big one.'],
      today: 'Twenty minutes, same room, no plan.',
    },
    {
      src: 'Dec 14 · Meditations II.1',
      title: 'The not-wanting-to arrives before you do.',
      body: ['Marcus wrote himself a note about waking up and not wanting to. It opens Book Two, and it isn’t advice for anybody else — it’s a man talking himself out of bed.', 'The useful part isn’t what he says. It’s that he kept needing to write it down, for years, which means it never got easier and he kept getting up anyway.'],
      today: 'Decide one thing now.',
    },
    {
      src: 'Dec 31',
      title: 'Resolutions are mostly about next January.',
      body: ['A resolution is a promise made by a man on a quiet evening, to be kept by a man on a Tuesday in March with a sick kid and a deadline. The two have never met.', 'Pick something the March version would actually do. It’ll look embarrassingly small from here. That’s the sign it’ll survive.'],
      today: 'Keep one small thing.',
    },
  ];
  const tabs = [0, 1, 2].map((i) => $('t' + i));
  const page = $('page');
  const pick = (i) => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
    page.setAttribute('aria-labelledby', 't' + i);
    const p = pages[i];
    page.querySelector('.src').textContent = p.src;
    page.querySelector('h3').textContent = p.title;
    page.querySelector('.body').replaceChildren(...p.body.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
    page.querySelector('.today span').textContent = p.today;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const n = (i + d + 3) % 3; pick(n); tabs[n].focus(); }
    });
  });
}
