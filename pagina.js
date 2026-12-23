// Pendurai: páginas de venda.
// TROCAR AQUI: cole o link curto do WhatsApp Business (ex.: https://wa.me/message/ABC123).
// Enquanto estiver vazio, os botões levam até o fim da página.
const WHATSAPP = 'https://wa.me/5584921772451';

(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var ver = function (el, cb, opt) { if (!('IntersectionObserver' in window)) return cb(true); new IntersectionObserver(function (e) { e.forEach(function (x) { cb(x.isIntersecting, x); }); }, opt || { threshold: .25 }).observe(el); };

  // WhatsApp
  // O link fica fora do botão: passando o mouse aparece só o endereço da página, não o número.
  // Link com número (wa.me/55...) leva a mensagem pronta da página. Link curto (wa.me/message/...) já tem a mensagem dele.
  if (WHATSAPP) {
    var msg = document.body.getAttribute('data-zap-msg') || '';
    var url = /wa\.me\/\d+$/.test(WHATSAPP) && msg ? WHATSAPP + '?text=' + encodeURIComponent(msg) : WHATSAPP;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-zap]');
      if (!a || e.defaultPrevented || e.button !== 0) return;
      e.preventDefault();
      var w = window.open(url, '_blank');
      if (w) w.opener = null; else location.href = url;
    });
  }

  // Onda ao tocar em qualquer botão
  document.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest('.botao, .chip, .massa, .alterna button');
    if (!b || calmo) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), o = document.createElement('span');
    o.className = 'onda'; o.style.width = o.style.height = d + 'px';
    o.style.left = (ev.clientX - r.left - d / 2) + 'px'; o.style.top = (ev.clientY - r.top - d / 2) + 'px';
    b.appendChild(o); setTimeout(function () { o.remove(); }, 650);
  });

  // Botão principal chega perto do mouse (só no computador)
  if (mouse && !calmo) $$('.botao:not(.pequeno)').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  // Seções aparecem ao rolar
  $$('.revela').forEach(function (el) { ver(el, function (sim) { if (sim) el.classList.add('vista'); }, { threshold: .15, rootMargin: '0px 0px -8% 0px' }); });

  // Animações em repetição param fora da tela
  $$('[data-loop]').forEach(function (el) { ver(el, function (sim) { el.classList.toggle('parado', !sim); }, { threshold: 0 }); });

  // Topo: celular inclina com o mouse, objetos se afastam, "Anotado!" troca a cada venda
  var palco = $('[data-palco]');
  if (palco) {
    var inc = $('.inclina', palco), objs = $$('.obj', palco);
    if (mouse && !calmo) {
      var capa = $('.capa');
      capa.addEventListener('pointermove', function (e) {
        var r = palco.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        inc.style.transform = 'rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 10) + 'deg)';
        objs.forEach(function (o, i) { var k = (i % 2 ? -1 : 1) * (14 + i * 6); o.style.transform = 'translate(' + (x * k) + 'px,' + (y * k) + 'px)'; });
      });
      capa.addEventListener('pointerleave', function () { inc.style.transform = ''; objs.forEach(function (o) { o.style.transform = ''; }); });
    }
    var toasts = JSON.parse($('[data-toasts]', palco).textContent), t = $('.toast', palco), tt = $('[data-toast]', palco), ti = 0, rodaToast = true;
    ver(palco, function (sim) { rodaToast = sim; }, { threshold: 0 });
    if (!calmo) { t.classList.add('entra'); setInterval(function () { if (!rodaToast || document.hidden) return; ti = (ti + 1) % toasts.length; tt.textContent = toasts[ti]; t.classList.remove('entra'); void t.offsetWidth; t.classList.add('entra'); }, 3200); }
  }

  // Experimente: a frase é escrita e a ficha se preenche (frases testadas no leitor de voz do app)
  var demo = $('[data-demo]');
  if (demo) {
    var frases = JSON.parse($('script[type="application/json"]', demo).textContent);
    var chips = $$('#experimente .frases .chip'), falado = $('.falado', demo), campos = $$('[data-campo]', demo), carimbo = $('.carimbo', demo), mic = $('[data-mic]');
    var atual = 0, vez = 0;
    var mostra = function (i, animar) {
      var f = frases[i], minha = ++vez; atual = i;
      chips.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      campos.forEach(function (el) { el.textContent = f[el.getAttribute('data-campo')]; });
      if (!animar || calmo) { falado.textContent = '“' + f.frase + '”'; campos.forEach(function (el) { el.classList.remove('esconde'); }); carimbo.classList.add('bate'); return; }
      campos.forEach(function (el) { el.classList.add('esconde'); }); carimbo.classList.remove('bate');
      falado.innerHTML = '“<span></span><i class="cursor" aria-hidden="true"></i>';
      var alvo = falado.querySelector('span'), n = 0;
      (function escreve() {
        if (minha !== vez) return;
        alvo.textContent = f.frase.slice(0, ++n);
        if (n < f.frase.length) return setTimeout(escreve, 24);
        falado.textContent = '“' + f.frase + '”';
        campos.forEach(function (el, k) { setTimeout(function () { if (minha === vez) el.classList.remove('esconde'); }, 160 * (k + 1)); });
        setTimeout(function () { if (minha === vez) carimbo.classList.add('bate'); }, 160 * (campos.length + 1));
      })();
    };
    chips.forEach(function (b, i) { b.addEventListener('click', function () { mostra(i, true); }); });
    if (mic) mic.addEventListener('click', function () { mostra((atual + 1) % frases.length, true); });
    mostra(0, false);
    var jaViu = false;
    ver(demo, function (sim) { if (sim && !jaViu) { jaViu = true; mostra(0, true); } }, { threshold: .5 });
  }

  // Como funciona: botões trocam a tela; passam sozinhos até a pessoa tocar
  var tour = $('[data-tour]');
  if (tour) {
    var abas = $$('[role="tab"]', tour), painel = $('[role="tabpanel"]', tour), img = $('img', painel);
    var TEMPO = 5000, timer = null, auto = !calmo, naTela = false;
    abas.forEach(function (a, k) { var b = document.createElement('span'); b.className = 'barrinha'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; a.appendChild(b); a.style.setProperty('--tempo', TEMPO + 'ms'); a.tabIndex = k === 0 ? 0 : -1; });
    var vai = function (i, foco) {
      abas.forEach(function (a, k) { var sel = k === i; a.setAttribute('aria-selected', String(sel)); a.tabIndex = sel ? 0 : -1; a.classList.remove('rodando'); });
      painel.setAttribute('aria-labelledby', abas[i].id);
      var a = abas[i], trocar = function () { img.src = a.dataset.img; img.width = a.dataset.w; img.height = a.dataset.h; img.alt = a.dataset.alt; img.classList.remove('troca'); };
      if (calmo) trocar(); else { img.classList.add('troca'); setTimeout(trocar, 200); }
      if (foco) a.focus();
      clearTimeout(timer);
      if (auto && naTela) { void a.offsetWidth; a.classList.add('rodando'); timer = setTimeout(function () { vai((i + 1) % abas.length); }, TEMPO); }
    };
    abas.forEach(function (a, i) {
      a.addEventListener('click', function () { auto = false; vai(i); });
      a.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); auto = false; vai((i + k + abas.length) % abas.length, true); } });
    });
    ver(tour, function (sim) { var antes = naTela; naTela = sim; if (sim && !antes && auto) vai(abas.findIndex(function (a) { return a.getAttribute('aria-selected') === 'true'; })); if (!sim) { clearTimeout(timer); abas.forEach(function (a) { a.classList.remove('rodando'); }); } }, { threshold: .35 });
  }

  // Jeitos de falar
  var jeitos = $('[data-jeitos]');
  if (jeitos) {
    var saida = $('.entendeu'), txt = $('[data-entendeu]');
    $$('.chip', jeitos).forEach(function (c, _, todos) {
      c.addEventListener('click', function () {
        todos.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        txt.innerHTML = '“' + c.textContent + '”: o app entende <b>' + c.dataset.ok + '</b>';
        saida.classList.remove('pop'); void saida.offsetWidth; saida.classList.add('pop');
      });
    });
  }

  // Cobrança: "digitando..." e a mensagem chega quando aparece na tela
  var conversa = $('[data-conversa]');
  if (conversa) {
    if (calmo) conversa.classList.remove('esperando');
    else { var foi = false; ver(conversa, function (sim) { if (sim && !foi) { foi = true; setTimeout(function () { conversa.classList.remove('esperando'); conversa.classList.add('chegou'); }, 1300); } }, { threshold: .5 }); }
  }

  // Preço mensal ou anual
  var alt = $('.alterna');
  if (alt) {
    var preco = $('[data-preco]'), nota = $('[data-preco-nota]');
    $$('button', alt).forEach(function (b, _, todos) {
      b.addEventListener('click', function () {
        todos.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (b.dataset.p === 'a') { preco.innerHTML = 'R$ 117 <small>por ano</small>'; nota.textContent = 'Sai por R$ 9,75 por mês. 21 dias grátis para testar antes da primeira cobrança.'; }
        else { preco.innerHTML = 'R$ 17 <small>por mês</small>'; nota.textContent = '21 dias grátis para testar antes da primeira cobrança.'; }
        preco.classList.remove('troca'); void preco.offsetWidth; preco.classList.add('troca');
      });
    });
  }

  // Barra do botão no celular: aparece depois do topo e some no fim
  var barra = $('.barra'), capaEl = $('.capa'), fim = $('.final');
  if (barra && capaEl && fim) {
    var vCapa = true, vFim = false;
    var atualiza = function () { var mostrar = !vCapa && !vFim; barra.classList.toggle('ver', mostrar); barra.setAttribute('aria-hidden', String(!mostrar)); $('a', barra).tabIndex = mostrar ? 0 : -1; };
    ver(capaEl, function (s) { vCapa = s; atualiza(); }, { threshold: 0 });
    ver(fim, function (s) { vFim = s; atualiza(); }, { threshold: 0 });
  }
})();
