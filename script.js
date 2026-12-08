/* Pienyrittäjän aloitusopas – yhteinen skripti kaikille sivuille */
(function () {
  'use strict';

  /* ---------- Burger-valikko ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('valikko');

  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Sulje valikko linkkiä klikatessa
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    // Sulje Escape-näppäimellä
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    // Sulje klikatessa valikon ulkopuolelle
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' &&
          !nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });
  }

  /* ---------- Tarkistuslista: rastit tallentuvat selaimeen ---------- */
  var list = document.querySelector('.checklist[data-store]');

  if (list) {
    var boxes = list.querySelectorAll('input[type="checkbox"]');
    var key = 'pienyrittaja-' + list.getAttribute('data-store');
    var count = document.getElementById('progress-count');
    var bar = document.getElementById('progress-bar');
    var saved = [];

    try {
      saved = JSON.parse(localStorage.getItem(key) || '[]');
    } catch (err) {
      saved = [];
    }
    if (!Array.isArray(saved)) saved = [];

    Array.prototype.forEach.call(boxes, function (box, i) {
      box.checked = saved.indexOf(i) !== -1;
    });

    var updateProgress = function () {
      var done = [];
      Array.prototype.forEach.call(boxes, function (box, i) {
        if (box.checked) done.push(i);
      });
      if (count) count.textContent = String(done.length);
      if (bar) bar.style.width = (done.length / boxes.length * 100) + '%';
      try {
        localStorage.setItem(key, JSON.stringify(done));
      } catch (err) { /* tallennus ei onnistu, lista toimii silti */ }
    };

    list.addEventListener('change', updateProgress);
    updateProgress();
  }

  /* ---------- Tuntihinnan laskuri ---------- */
  var calc = document.getElementById('hintalaskuri');

  if (calc) {
    var form = calc.querySelector('form');
    var result = document.getElementById('c-tulos');
    var extra = document.getElementById('c-lisa');
    var euro = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR' });

    var readNumber = function (id) {
      var raw = String(document.getElementById(id).value).replace(',', '.');
      var value = parseFloat(raw);
      return isFinite(value) ? value : NaN;
    };

    var compute = function () {
      var net = readNumber('c-netto');
      var costs = readNumber('c-kulut');
      var reserve = readNumber('c-vero');
      var hours = readNumber('c-tunnit');

      var valid = !isNaN(net) && !isNaN(costs) && !isNaN(reserve) && !isNaN(hours) &&
                  net >= 0 && costs >= 0 && reserve >= 0 && reserve < 100 && hours > 0;

      if (!valid) {
        result.textContent = '–';
        extra.textContent = 'Täytä kaikki kentät: tunteja pitää olla yli nolla ja varauksen alle 100 %.';
        return;
      }

      var monthly = net / (1 - reserve / 100) + costs;
      var hourly = monthly / hours;

      result.textContent = euro.format(hourly) + ' / tunti';
      extra.textContent = 'Kuukauden laskutus yhteensä noin ' + euro.format(monthly) +
        ' (' + hours + ' tuntia).';
    };

    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); });
      form.addEventListener('input', compute);
    }
    compute();
  }
})();