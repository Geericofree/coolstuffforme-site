(function () {
  // Dec 24 and 25, visitor's local time. Preview with ?xmas=24 or ?xmas=25; ?xmas=0 turns it off.
  var override = new URLSearchParams(location.search).get('xmas');

  function partyDay() {
    if (override === '24' || override === '25') return Number(override);
    if (override === '0') return 0;
    var now = new Date();
    var day = now.getDate();
    return now.getMonth() === 11 && (day === 24 || day === 25) ? day : 0;
  }

  var day = partyDay();
  var bio = document.querySelector('#view-home .bio');
  if (!day || !bio) return;

  var CARDS = {
    24: { src: 'xmas/witch-card.svg', name: 'Nochebuena · Dec 24', alt: 'We witch you a merry Christmas: a witch hat strung with skull lights' },
    25: { src: 'xmas/hearth-card.svg', name: 'Navidad · Dec 25', alt: 'Feliz Navidad: a crossed axe and bat before a lodge fireplace and Christmas tree' }
  };

  document.body.classList.add('xmas');

  var party = document.createElement('section');
  party.className = 'xmas-party';
  party.setAttribute('aria-label', 'Christmas celebration');
  var status = document.createElement('p');
  status.className = 'xmas-status';
  var cards = document.createElement('div');
  cards.className = 'xmas-cards';
  party.appendChild(status);
  party.appendChild(cards);
  bio.insertAdjacentElement('afterend', party);

  var zoom = document.createElement('dialog');
  zoom.className = 'xmas-zoom';
  var zoomImg = document.createElement('img');
  zoom.appendChild(zoomImg);
  zoom.addEventListener('click', function () { zoom.close(); });
  document.body.appendChild(zoom);

  // Today's card always comes first.
  function renderCards() {
    cards.textContent = '';
    var order = day === 24 ? [[24, 'Today'], [25, 'Tomorrow']] : [[25, 'Today'], [24, 'Last night']];
    order.forEach(function (entry) {
      var card = CARDS[entry[0]];
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'xmas-card';
      var img = document.createElement('img');
      img.src = card.src;
      img.alt = card.alt;
      img.width = 500;
      img.height = 700;
      var caption = document.createElement('span');
      var when = document.createElement('strong');
      when.textContent = entry[1];
      caption.appendChild(when);
      caption.appendChild(document.createTextNode(card.name));
      button.appendChild(img);
      button.appendChild(caption);
      button.addEventListener('click', function () {
        zoomImg.src = card.src;
        zoomImg.alt = card.alt;
        zoom.showModal();
      });
      cards.appendChild(button);
    });
  }

  function renderStatus() {
    if (day === 25) {
      status.textContent = '¡Feliz Navidad! Merry Christmas 🎄';
      return;
    }
    var now = new Date();
    var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var left = Math.floor((midnight - now) / 1000);
    status.textContent = Math.floor(left / 3600) + 'h ' + Math.floor((left % 3600) / 60) + 'm ' + (left % 60) + 's until Christmas';
  }

  var canvas = document.createElement('canvas');
  canvas.id = 'xmas-canvas';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var flakes = [];

  function drawFlake(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.spin);
    ctx.globalAlpha = f.alpha;
    ctx.lineWidth = Math.max(0.8, f.r * 0.1);
    for (var i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(f.r, 0);
      ctx.moveTo(f.r * 0.5, 0);
      ctx.lineTo(f.r * 0.75, f.r * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(f.r, 0, f.r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = ctx.fillStyle = '#cfc7a8';
    flakes.forEach(drawFlake);
  }

  function initSnow() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    flakes = [];
    var count = Math.min(70, Math.floor((canvas.width * canvas.height) / 18000) + 8);
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 4 + Math.random() * 8,
        speed: 0.25 + Math.random() * 0.6,
        sway: Math.random() * Math.PI * 2,
        spin: Math.random() * Math.PI,
        alpha: 0.2 + Math.random() * 0.35
      });
    }
    draw();
  }

  function frame() {
    if (!day) return;
    if (!still.matches) {
      var t = Date.now() / 1000;
      flakes.forEach(function (f) {
        f.y += f.speed;
        f.x += Math.sin(t + f.sway) * 0.25;
        f.spin += 0.004;
        if (f.y > canvas.height + 15) {
          f.y = -15;
          f.x = Math.random() * canvas.width;
        }
      });
      draw();
    }
    requestAnimationFrame(frame);
  }

  // Keeps a tab left open in step: swaps cards at midnight, clears up on the 26th.
  function tick() {
    var today = partyDay();
    if (!today) {
      day = 0;
      clearInterval(timer);
      window.removeEventListener('resize', initSnow);
      document.body.classList.remove('xmas');
      party.remove();
      canvas.remove();
      zoom.remove();
      return;
    }
    if (today !== day) {
      day = today;
      renderCards();
    }
    renderStatus();
  }

  renderCards();
  renderStatus();
  initSnow();
  window.addEventListener('resize', initSnow);
  var timer = setInterval(tick, 1000);
  requestAnimationFrame(frame);
})();
