/* SiapCPNS — mesin ujian: simulasi CAT SKD dan latihan per kategori. */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  var LET = ['A', 'B', 'C', 'D', 'E'];
  var ID5 = [0, 1, 2, 3, 4];
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function esc(s) { return SC.esc(s); }
  function shuffle(rng, arr) { return rng.shuffle(arr); }

  /* ================= penyusunan soal ================= */
  function refOf(rng, it) { return { ref: it.id, s: it.s, m: it.m, tp: it.tp || undefined, perm: it.fix ? ID5.slice() : shuffle(rng, ID5.slice()) }; }
  function genN(m, n, base, used, lama) {
    var out = [], buat = function (sd) { return lama || !SC.GEN.baru ? SC.GEN.make(m, sd) : SC.GEN.baru(m, sd); };
    for (var i = 0; i < n; i++) {
      var seed = base != null ? base + i * 101 : SC.GEN.seed(), it = buat(seed), tries = 0;
      while (used[it.q] && tries++ < 8) { seed += 7919; it = buat(seed); }
      used[it.q] = 1; out.push({ ref: it.id, s: 'tiu', m: m, perm: ID5.slice() });
    }
    return out;
  }
  /* paket: nomor paket (fixed) atau null (acak/harian). genBase: dasar seed soal hitungan agar tryout harian sama untuk semua orang */
  SC.susunSimulasi = function (bank, paket, seed, genBase) {
    var rng = SC.Rng(seed >>> 0), out = [], used = {};
    ['twk', 'tiu', 'tkp'].forEach(function (s) {
      var part = [], bp = SC.BLUEPRINT[s], keys = Object.keys(bp);
      keys.forEach(function (m, mi) {
        var n = bp[m];
        if (s === 'tiu' && SC.GEN_MATERI.indexOf(m) >= 0) { part = part.concat(genN(m, n, paket ? paket * 100000 + mi * 1000 + 17 : genBase != null ? (genBase + mi * 1000 + 17) >>> 0 : null, used, paket && paket <= 6)); return; }
        /* Tryout acak dan harian: satu soal analitis dan satu soal tabel data dibuat otomatis. */
        if (!paket && s === 'tiu' && (m === 'analitis' || m === 'induktif') && SC.GEN.punya2) { n -= 1; part = part.concat(genN(m, 1, genBase != null ? (genBase + mi * 1000 + 53) >>> 0 : null, used)); }
        var P = paket && bank.paket[paket] ? bank.paket[paket][s].filter(function (it) { return it.m === m; }) : [];
        var chosen = paket ? P.slice(0, n) : [];
        if (chosen.length < n) {
          var pool = bank.items.filter(function (it) { return it.s === s && it.m === m && !used[it.id] && chosen.indexOf(it) < 0 && (!paket || !it.pk || it.pk === paket); });
          if (!paket) pool = bank.items.filter(function (it) { return it.s === s && it.m === m && !used[it.id]; });
          chosen = chosen.concat(shuffle(rng, pool).slice(0, n - chosen.length));
        }
        chosen.forEach(function (it) { used[it.id] = 1; part.push(refOf(rng, it)); });
        if (chosen.length < n && s === 'tiu' && m === 'silogisme') part = part.concat(genN('silogisme', n - chosen.length, paket ? paket * 100000 + 999 : genBase != null ? (genBase + 999) >>> 0 : null, used, true));
      });
      var need = SC.RULES.jumlah[s] - part.length;
      if (need > 0) {
        var rest = bank.items.filter(function (it) { return it.s === s && !used[it.id]; });
        shuffle(rng, rest).slice(0, need).forEach(function (it) { used[it.id] = 1; part.push(refOf(rng, it)); });
      }
      shuffle(rng, part).forEach(function (x) { out.push(x); });
    });
    return out;
  };
  /* jenis (khusus TWK): 'bank' = soal tertulis, 'campur' = seperempatnya hafalan otomatis, 'hafal' = semua hafalan otomatis */
  SC.susunLatihan = function (bank, s, materi, n, jenis) {
    var rng = SC.Rng(SC.GEN ? SC.GEN.seed() : Date.now()), used = {}, out = [], per = {}, inti = {};
    materi.forEach(function (m, i) { per[m] = Math.floor(n / materi.length) + (i < n % materi.length ? 1 : 0); });
    var hafal = function (m, k) { SC.FAKTA.materi(rng, m, k, inti).forEach(function (ref) { var it = SC.FAKTA.dariRef(ref); out.push(refOf(rng, it)); }); };
    materi.forEach(function (m) {
      var k = per[m]; if (!k) return;
      if (s === 'tiu' && SC.GEN_MATERI.indexOf(m) >= 0) { out = out.concat(genN(m, k, null, used)); return; }
      var pool = shuffle(rng, bank.items.filter(function (it) { return it.s === s && it.m === m; }));
      var otomatis = s === 'tiu' && (m === 'silogisme' || (SC.GEN.punya2 && SC.GEN.punya2(m)));
      var g = otomatis ? Math.min(k, Math.round(k / 2)) : s === 'twk' && SC.FAKTA ? (jenis === 'hafal' ? k : jenis === 'campur' ? Math.round(k / 4) : 0) : 0;
      pool.slice(0, k - g).forEach(function (it) { out.push(refOf(rng, it)); });
      var kurang = k - Math.min(pool.length, k - g);
      if (kurang > 0 && otomatis) out = out.concat(genN(m, kurang, null, used));
      else if (kurang > 0 && s === 'twk' && SC.FAKTA) hafal(m, kurang);
    });
    return shuffle(rng, out);
  };
  /* Tryout satu subtes: susunan sama dengan satu paket SKD, soalnya acak dari seluruh bank. */
  SC.susunSubtes = function (bank, s) { return SC.susunSimulasi(bank, null, SC.GEN.seed(), null).filter(function (x) { return x.s === s; }); };
  SC.menitSubtes = function (s) { return Math.round(SC.RULES.jumlah[s] * SC.RULES.durasi / 110); };

  /* Soal yang jawaban terakhirnya masih salah (TWK, TIU) atau bernilai 1-3 (TKP), dibaca dari riwayat di perangkat. */
  SC.soalSalah = function (bank, jab) {
    var lihat = {}, out = [];
    SC.history.all().forEach(function (a) {
      (a.items || []).forEach(function (x, i) {
        var ref = x[0], pick = a.ans && a.ans[i]; if (pick == null || lihat[ref] || (x[1] === 'skb') !== !!jab || (jab && a.jab !== jab)) return;
        lihat[ref] = 1;
        var it = SC.resolve(bank, ref); if (!it) return;
        var asli = +String(x[3])[pick], ok = x[1] === 'tkp' ? it.sc[asli] >= 4 : asli === it.a;
        if (!ok) out.push({ ref: ref, s: x[1], m: x[2], fix: !!it.fix });
      });
    });
    return out;
  };
  SC.susunUlang = function (daftar, n) { var rng = SC.Rng(SC.GEN.seed()); return shuffle(rng, daftar.slice()).slice(0, n).map(function (x) { return { ref: x.ref, s: x.s, m: x.m, perm: x.fix ? ID5.slice() : shuffle(rng, ID5.slice()) }; }); };
  SC.susunKilat = function (bank) {
    var out = [], semua = function (s) { return Object.keys(SC.MATERI[s]); }, rng = SC.Rng(SC.GEN.seed());
    [['twk', 4], ['tiu', 4], ['tkp', 4]].forEach(function (x) { out = out.concat(SC.susunLatihan(bank, x[0], shuffle(rng, semua(x[0])).slice(0, x[1]), x[1])); });
    return out;
  };

  /* ================= penilaian ================= */
  SC.hitung = function (bank, att) {
    var skor = { twk: 0, tiu: 0, tkp: 0, skb: 0, total: 0 }, per = {}, kosong = 0, benar = 0, salah = 0;
    att.items.forEach(function (x, i) {
      var it = SC.resolve(bank, x.ref), pick = att.ans[i], tp = x.s === 'skb' && it ? it.tp : '', key = x.s + '.' + x.m + (tp ? '.' + tp : '');
      var st = per[key] = per[key] || { s: x.s, m: x.m, n: 0, ok: 0, poin: 0 }; if (tp) st.tp = tp;
      st.n++;
      if (pick == null) { kosong++; return; }
      if (!it) return;
      var orig = x.perm[pick];
      if (x.s === 'tkp') { var p = it.sc[orig]; skor.tkp += p; st.poin += p; if (p === 5) st.ok++; }
      else if (orig === it.a) { skor[x.s] += 5; st.ok++; st.poin += 5; benar++; }
      else salah++;
    });
    skor.total = skor.twk + skor.tiu + skor.tkp + skor.skb; if (!skor.skb) delete skor.skb;
    return { skor: skor, per: per, kosong: kosong, benar: benar, salah: salah };
  };

  /* ================= ujian (UI) ================= */
  function Ujian(root, bank, ex, onDone) {
    this.root = root; this.bank = bank; this.ex = ex; this.onDone = onDone;
    this.cache = {}; this.timer = null; this.render(); this.go(ex.cur || 0);
    var self = this;
    this.key = function (e) { self.onKey(e); };
    this.unload = function (e) { if (self.ex && !self.ex.selesai) { e.preventDefault(); e.returnValue = ''; } };
    d.addEventListener('keydown', this.key);
    w.addEventListener('beforeunload', this.unload);
    if (ex.ends) this.timer = setInterval(function () { self.tick(); }, 1000);
    else this.timer = setInterval(function () { self.tick(); }, 1000);
    this.tick();
  }
  Ujian.prototype.item = function (i) {
    var x = this.ex.items[i];
    if (!this.cache[i]) this.cache[i] = SC.resolve(this.bank, x.ref);
    return this.cache[i];
  };
  Ujian.prototype.save = function () { SC.store.set('active', this.ex); };
  Ujian.prototype.render = function () {
    var ex = this.ex, sim = ex.mode === 'simulasi', self = this;
    d.body.classList.add('ujian-aktif');
    var groups = {};
    ex.items.forEach(function (x, i) { (groups[x.s] = groups[x.s] || []).push(i); });
    var nav = Object.keys(groups).map(function (s) {
      return '<div class="nav-grp"><h3>' + s.toUpperCase() + '</h3><div class="nav-grid">' + groups[s].map(function (i) { return '<button type="button" class="nb" data-i="' + i + '" aria-label="Soal ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div></div>';
    }).join('');
    this.root.innerHTML =
      '<div class="cat' + (sim ? ' cat-sim' : ' cat-lat') + '">' +
      '<header class="cat-top"><div class="cat-id"><b>' + esc(ex.title) + '</b>' + (sim ? '<span>' + esc(ex.nama || 'Peserta') + '</span><span>No. peserta ' + esc(ex.noPeserta) + '</span>' : '<span>' + ex.items.length + ' soal</span>') + '</div>' +
      '<div class="cat-tools"><button type="button" class="fs-btn" data-fs="-1" aria-label="Perkecil huruf">A−</button><button type="button" class="fs-btn" data-fs="1" aria-label="Perbesar huruf">A+</button></div>' +
      '<div class="cat-timer" role="timer"><span>' + (ex.ends ? 'Sisa waktu' : 'Waktu berjalan') + '</span><b class="tm">--:--:--</b></div></header>' +
      '<div class="cat-mbar"><button type="button" class="btn btn-line open-nav">Daftar soal <span class="mcount"></span></button><button type="button" class="btn btn-finish selesai">Selesai</button></div>' +
      '<div class="cat-body"><main class="cat-soal" aria-live="polite"><div class="soal-head"><span class="soal-no">Soal nomor <b class="no"></b></span><span class="soal-tag"></span><span class="soal-materi"></span></div>' +
      '<div class="soal-q"></div><fieldset class="opsi-list"><legend class="sr">Pilihan jawaban</legend></fieldset><div class="umpan" hidden></div>' +
      '<nav class="cat-actions" aria-label="Navigasi soal"><button type="button" class="btn btn-line prev">‹ Sebelumnya</button><button type="button" class="btn btn-ragu ragu" aria-pressed="false">Ragu-ragu</button><button type="button" class="btn btn-ink next">Simpan &amp; lanjut ›</button></nav></main>' +
      '<aside class="cat-nav" aria-label="Daftar nomor soal"><div class="nav-head"><h2>Nomor soal</h2><button type="button" class="nav-close" aria-label="Tutup daftar soal">×</button></div>' +
      '<ul class="legend"><li><i class="lg-ok"></i>Sudah dijawab</li><li><i class="lg-ragu"></i>Ragu-ragu</li><li><i class="lg-no"></i>Belum dijawab</li></ul>' + nav +
      '<p class="nav-count"></p><button type="button" class="btn btn-finish selesai">Selesai ujian</button></aside></div>' +
            '<dialog class="dlg" id="dlg-selesai"><form method="dialog"><h2>Selesaikan ujian?</h2><p class="dlg-info"></p><div class="dlg-act"><button class="btn btn-line" value="batal">Kembali ke soal</button><button class="btn btn-ink" value="ya">Ya, selesai</button></div></form></dialog></div>';
    var r = this.root;
    $('.prev', r).onclick = function () { self.go(self.ex.cur - 1); };
    $('.next', r).onclick = function () { self.go(self.ex.cur + 1 < self.ex.items.length ? self.ex.cur + 1 : self.ex.cur); if (self.ex.cur === self.ex.items.length - 1) self.closeNav(); };
    $('.ragu', r).onclick = function () { self.toggleRagu(); };
    $$('.nb', r).forEach(function (b) { b.onclick = function () { self.go(+b.getAttribute('data-i')); self.closeNav(); }; });
    $$('.selesai', r).forEach(function (b) { b.onclick = function () { self.konfirmasi(); }; });
    $('.open-nav', r).onclick = function () { $('.cat', r).classList.add('nav-open'); };
    $('.nav-close', r).onclick = function () { self.closeNav(); };
    $$('.fs-btn', r).forEach(function (b) { b.onclick = function () { var v = Math.min(3, Math.max(-1, (SC.store.get('fs', 0) + +b.getAttribute('data-fs')))); SC.store.set('fs', v); self.applyFs(); }; });
    $('.opsi-list', r).addEventListener('change', function (e) { if (e.target.name === 'opsi') self.pick(+e.target.value); });
    this.applyFs(); this.refreshNav();
  };
  Ujian.prototype.applyFs = function () { $('.cat', this.root).style.setProperty('--fs', String(1 + SC.store.get('fs', 0) * 0.1)); };
  Ujian.prototype.closeNav = function () { var c = $('.cat', this.root); if (c) c.classList.remove('nav-open'); };
  Ujian.prototype.go = function (i) {
    var ex = this.ex; if (i < 0 || i >= ex.items.length) return;
    ex.cur = i; this.save();
    var x = ex.items[i], it = this.item(i), r = this.root;
    $('.no', r).textContent = i + 1;
    $('.soal-tag', r).textContent = x.s.toUpperCase();
    $('.soal-materi', r).textContent = SC.namaMateri(x.s, x.m, it && it.tp);
    if (!it) { $('.soal-q', r).innerHTML = '<p>Soal ini tidak lagi tersedia di bank soal.</p>'; $('.opsi-list', r).innerHTML = ''; return; }
    $('.soal-q', r).innerHTML = it.q;
    var locked = ex.instant && ex.ans[i] != null;
    $('.opsi-list', r).innerHTML = '<legend class="sr">Pilihan jawaban</legend>' + x.perm.map(function (orig, k) {
      return '<label class="opsi' + (it.fig ? ' opsi-fig' : '') + '"><input type="radio" name="opsi" value="' + k + '"' + (ex.ans[i] === k ? ' checked' : '') + (locked ? ' disabled' : '') + '><span class="bub">' + LET[k] + '</span><span class="ot">' + it.o[orig] + '</span></label>';
    }).join('');
    $('.ragu', r).setAttribute('aria-pressed', ex.ragu[i] ? 'true' : 'false');
    $('.prev', r).disabled = i === 0;
    var last = i === ex.items.length - 1;
    $('.next', r).innerHTML = last ? 'Simpan' : '<span class="lg">Simpan &amp; lanjut</span><span class="sm">Lanjut</span> ›';
    this.umpan();
    this.refreshNav();
    var q = $('.cat-soal', r); if (q && q.getBoundingClientRect().top < 0) q.scrollIntoView({ block: 'start' });
  };
  Ujian.prototype.pick = function (k) {
    var ex = this.ex, i = ex.cur;
    if (ex.instant && ex.ans[i] != null) return;
    ex.ans[i] = k; this.save(); this.refreshNav();
    if (ex.instant) { $$('.opsi input', this.root).forEach(function (el) { el.disabled = true; }); this.umpan(); }
  };
  Ujian.prototype.umpan = function () {
    var ex = this.ex, i = ex.cur, box = $('.umpan', this.root), it = this.item(i), x = ex.items[i];
    if (!ex.instant || ex.ans[i] == null || !it) { box.hidden = true; box.innerHTML = ''; $$('.opsi', this.root).forEach(function (l) { l.classList.remove('is-key', 'is-wrong'); }); return; }
    var orig = x.perm[ex.ans[i]], labels = $$('.opsi', this.root), html;
    if (x.s === 'tkp') {
      var best = x.perm.indexOf(it.sc.indexOf(5)), p = it.sc[orig];
      labels.forEach(function (l, k) { l.classList.toggle('is-key', k === best); l.querySelector('.ot').insertAdjacentHTML('beforeend', '<span class="poin">' + it.sc[x.perm[k]] + ' poin</span>'); });
      html = '<p class="umpan-h ' + (p >= 4 ? 'ok' : 'no') + '">Pilihanmu bernilai ' + p + ' poin.' + (p < 5 ? ' Jawaban paling tepat: ' + LET[best] + ' (5 poin).' : '') + '</p>';
    } else {
      var key = x.perm.indexOf(it.a), ok = orig === it.a;
      labels.forEach(function (l, k) { l.classList.toggle('is-key', k === key); l.classList.toggle('is-wrong', !ok && k === ex.ans[i]); });
      html = '<p class="umpan-h ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Benar, +5 poin.' : 'Kurang tepat. Jawaban benar: ' + LET[key] + '.') + '</p>';
    }
    box.innerHTML = html + '<div class="bahas">' + it.p + '</div>'; box.hidden = false;
  };
  Ujian.prototype.toggleRagu = function () {
    var ex = this.ex; ex.ragu[ex.cur] = !ex.ragu[ex.cur]; this.save();
    $('.ragu', this.root).setAttribute('aria-pressed', ex.ragu[ex.cur] ? 'true' : 'false'); this.refreshNav();
  };
  Ujian.prototype.refreshNav = function () {
    var ex = this.ex, dij = 0, rg = 0;
    $$('.nb', this.root).forEach(function (b) {
      var i = +b.getAttribute('data-i'), a = ex.ans[i] != null, g = ex.ragu[i];
      if (a) dij++; if (g) rg++;
      b.className = 'nb' + (g ? ' st-ragu' : a ? ' st-ok' : '') + (i === ex.cur ? ' st-cur' : '');
      if (i === ex.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    var n = ex.items.length;
    $('.nav-count', this.root).textContent = 'Dijawab ' + dij + ' dari ' + n + (rg ? ', ragu-ragu ' + rg : '') + '.';
    $('.mcount', this.root).textContent = dij + '/' + n;
  };
  Ujian.prototype.tick = function () {
    var ex = this.ex, el = $('.tm', this.root); if (!el) return;
    if (ex.ends) {
      var left = ex.ends - Date.now();
      el.textContent = SC.jam(left);
      $('.cat-timer', this.root).classList.toggle('low', left < 5 * 60000);
      if (left <= 0) { SC.toast('Waktu habis. Jawaban disimpan otomatis.'); this.selesai(); }
    } else el.textContent = SC.jam(Date.now() - ex.start);
  };
  Ujian.prototype.konfirmasi = function () {
    var ex = this.ex, self = this, kosong = ex.ans.filter(function (a) { return a == null; }).length, rg = ex.ragu.filter(Boolean).length;
    var dlg = $('#dlg-selesai', this.root);
    $('.dlg-info', dlg).textContent = (kosong ? kosong + ' soal belum dijawab' : 'Semua soal sudah dijawab') + (rg ? ' dan ' + rg + ' soal masih ditandai ragu-ragu' : '') + '. Setelah selesai, jawaban tidak bisa diubah.';
    if (typeof dlg.showModal === 'function') {
      dlg.onclose = function () { if (dlg.returnValue === 'ya') self.selesai(); };
      dlg.returnValue = ''; dlg.showModal();
    } else if (w.confirm($('.dlg-info', dlg).textContent + ' Selesaikan sekarang?')) self.selesai();
  };
  Ujian.prototype.destroy = function () {
    clearInterval(this.timer); d.removeEventListener('keydown', this.key); w.removeEventListener('beforeunload', this.unload);
    d.body.classList.remove('ujian-aktif');
  };
  Ujian.prototype.selesai = function () {
    var ex = this.ex; if (ex.selesai) return; ex.selesai = true;
    this.destroy();
    var res = SC.hitung(this.bank, ex), now = Date.now();
    var att = {
      id: ex.id, mode: ex.mode, title: ex.title, paket: ex.paket || null, tanggal: ex.tanggal || null, kategori: ex.kategori || 'umum', nama: ex.nama || '', jab: ex.jab || undefined,
      date: now, used: now - ex.start, dur: ex.ends ? ex.ends - ex.start : 0,
      items: ex.items.map(function (x) { return [x.ref, x.s, x.m, x.perm.join('')]; }), ans: ex.ans, ragu: ex.ragu,
      skor: res.skor, per: res.per, kosong: res.kosong, benar: res.benar, salah: res.salah, subtes: ex.subtes
    };
    if (ex.mode === 'simulasi') att.lulus = SC.evaluasi(res.skor, att.kategori).lulus;
    SC.history.add(att); SC.store.del('active');
    this.onDone(att);
  };
  Ujian.prototype.onKey = function (e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'radio') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key.toLowerCase(), map = { a: 0, b: 1, c: 2, d: 3, e: 4, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 };
    if (k in map && !(this.ex.instant && this.ex.ans[this.ex.cur] != null)) { var inp = $$('.opsi input', this.root)[map[k]]; if (inp) { inp.checked = true; this.pick(map[k]); } e.preventDefault(); }
    else if (k === 'arrowright') { this.go(this.ex.cur + 1); e.preventDefault(); }
    else if (k === 'arrowleft') { this.go(this.ex.cur - 1); e.preventDefault(); }
    else if (k === 'r') { this.toggleRagu(); e.preventDefault(); }
  };
  SC.Ujian = Ujian;

  function attItems(att) { return att.items.map(function (a) { return { ref: a[0], s: a[1], m: a[2], perm: a[3].split('').map(Number) }; }); }
  SC.attItems = attItems; SC.refOf = refOf;

  /* ================= hasil ================= */
  SC.renderHasil = function (root, att, bank, base) {
    var sim = att.mode === 'simulasi', skb = att.mode === 'skb', sk = att.skor, ev = sim ? SC.evaluasi(sk, att.kategori) : null;
    var per = Object.keys(att.per).map(function (k) { return att.per[k]; }).sort(function (a, b) { return a.s === b.s ? (a.ok / a.n) - (b.ok / b.n) : ['twk', 'tiu', 'tkp', 'skb'].indexOf(a.s) - ['twk', 'tiu', 'tkp', 'skb'].indexOf(b.s); });
    var rows = per.map(function (p) {
      var pct = Math.round(p.ok / p.n * 100);
      return '<tr><td>' + p.s.toUpperCase() + '</td><td>' + esc(SC.namaMateri(p.s, p.m, p.tp)) + '</td><td>' + (p.s === 'tkp' ? p.poin + ' poin dari ' + p.n * 5 : p.ok + ' dari ' + p.n + ' benar') + '</td><td><span class="mini"><span style="width:' + (p.s === 'tkp' ? Math.round(p.poin / (p.n * 5) * 100) : pct) + '%"></span></span></td></tr>';
    }).join('');
    var K = SC.RULES.kategori[att.kategori || 'umum'];
    var tabel = sim ? '<table class="cat-score"><thead><tr><th>Subtes</th><th>Nilai</th><th>Ambang batas</th><th>Keterangan</th></tr></thead><tbody>' +
      ['twk', 'tiu', 'tkp'].map(function (s) { var pg = K[s]; return '<tr><td>' + s.toUpperCase() + '</td><td><b>' + sk[s] + '</b></td><td>' + (pg != null ? pg : '–') + '</td><td>' + (pg == null ? '–' : sk[s] >= pg ? '<span class="ok">Memenuhi</span>' : '<span class="no">Tidak memenuhi</span>') + '</td></tr>'; }).join('') +
      '<tr class="tot"><td>Total</td><td><b>' + sk.total + '</b></td><td>' + (K.total != null ? K.total : '–') + '</td><td>' + (ev.lulus ? '<span class="ok">Memenuhi ambang batas</span>' : '<span class="no">Belum memenuhi</span>') + '</td></tr></tbody></table>' : '';
    var nSoal = att.items.length, dijawab = nSoal - att.kosong, nTkp = att.items.filter(function (x) { return x[1] === 'tkp'; }).length, nPg = nSoal - nTkp;
    root.innerHTML = '<section class="hasil wrap">' +
      '<p class="crumb-in"><a href="' + base + '">' + (sim ? 'Simulasi' : skb ? 'Latihan SKB' : 'Latihan') + '</a></p>' +
      '<h1 class="h-hasil">' + (sim ? 'Hasil ' + esc(att.title) : 'Hasil ' + esc(att.title)) + '</h1>' +
      '<p class="hasil-meta">' + SC.tanggal(att.date, true) + '. Dijawab ' + dijawab + ' dari ' + nSoal + ' soal dalam ' + SC.durasi(att.used) + '.</p>' +
      (sim ? '<div class="hasil-grid"><div class="papan-wrap">' + SC.renderPapan(sk, att.kategori) + '<p class="papan-cap">Garis tegak menandai ambang batas ' + esc(K.label.toLowerCase()) + ' (' + esc(K.ref || SC.RULES.ref) + ').</p></div><div>' + tabel +
        (ev.lulus ? '<p class="verdict ok">Nilaimu memenuhi semua ambang batas. Pertahankan, lalu kejar nilai total setinggi mungkin karena kelulusan SKD juga ditentukan peringkat.</p>' : '<p class="verdict no">Belum memenuhi: ' + ev.kurang.join(', ') + '. Fokuskan latihan pada materi dengan bar terpendek di bawah.</p>') + '</div></div>'
        : '<div class="lat-sum">' + (skb ? '<div><b>' + att.benar * 5 + '</b><span>nilai dari ' + nPg * 5 + ' (benar × 5)</span></div>' : '') + (nPg ? '<div><b>' + att.benar + '</b><span>benar dari ' + nPg + (nTkp ? ' soal TWK dan TIU' : ' soal') + '</span></div>' : '') + (nTkp ? '<div><b>' + sk.tkp + '</b><span>poin TKP dari ' + nTkp * 5 + '</span></div>' : '') + '<div><b>' + att.kosong + '</b><span>tidak dijawab</span></div></div>') +
      '<h2>Rincian per materi</h2><div class="tbl-wrap"><table class="per-materi"><thead><tr><th>Subtes</th><th>Materi</th><th>Hasil</th><th><span class="sr">Grafik</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="hasil-act"><a class="btn btn-ink" href="#/bahas/' + att.id + '">Lihat pembahasan</a><button type="button" class="btn btn-line ulang">Ulangi</button><button type="button" class="btn btn-line bagikan" data-bagikan>Bagikan hasil</button><a class="btn btn-line" href="' + SC.BASE + 'riwayat/">Riwayat nilai</a></div>' +
      '<aside class="dukung-card"><p>SiapCPNS gratis, tanpa iklan, dan tanpa login. Kalau latihan ini membantu, dukung pengembangannya lewat Saweria agar bank soal terus bertambah.</p><a class="btn btn-ink" href="' + SC.LINK.saweria + '" target="_blank" rel="noopener">Dukung di Saweria</a></aside></section>';
    $('.ulang', root).onclick = function () { w.dispatchEvent(new CustomEvent('sc-ulang', { detail: att })); };
    var poinTkp = sk.tkp + ' poin TKP dari ' + nTkp * 5;
    var txt = sim ? 'Nilai simulasi CAT SKD saya di SiapCPNS: TWK ' + sk.twk + ', TIU ' + sk.tiu + ', TKP ' + sk.tkp + ', total ' + sk.total + (ev.lulus ? ' (memenuhi ambang batas)' : '') + '. Coba juga:'
      : 'Hasil ' + att.title + ' saya di SiapCPNS: ' + (nPg ? att.benar + ' dari ' + nPg + ' soal benar' + (nTkp ? ' dan ' + poinTkp : '') : poinTkp) + '. Coba juga:';
    var url = location.origin + location.pathname, kb = String(att.paket || '').indexOf('b:') === 0 ? att.paket.slice(2) : '';
    if (kb) { url += '#/bareng/' + kb; txt = txt.replace(/ Coba juga:$/, ' Kerjakan soal yang sama (kode ' + kb + '), lalu bandingkan nilai kita:'); }
    SC.pasangBagikan($('.bagikan', root), $('.hasil-act', root), {
      teks: txt, url: url, judul: att.title, namaBerkas: 'hasil-' + (sim ? 'simulasi-skd' : 'latihan') + '-siapcpns.png',
      gambar: function () {
        return SC.kartuHasil(sim ? { sim: true, judul: 'Hasil ' + att.title, sesi: 'Kategori ' + K.label.toLowerCase(), skor: sk, kategori: att.kategori, lulus: ev.lulus }
          : { judul: att.title, sesi: 'Dijawab ' + dijawab + ' dari ' + nSoal + ' soal dalam ' + SC.durasi(att.used),
            utama: nPg ? att.benar + '/' + nPg : String(sk.tkp), label: nPg ? 'jawaban benar' + (nTkp ? ' dan ' + poinTkp : '') : 'poin TKP dari ' + nTkp * 5 });
      }
    });
    w.scrollTo(0, 0);
  };

  /* ================= kartu hasil untuk dibagikan ================= */
  // Gambar 1080x1080 dibuat di perangkat (kanvas), tidak ada data yang dikirim ke server.
  var KW = { kertas: '#F3F5F8', putih: '#FFFFFF', grafit: '#22262C', pudar: '#5A6472', garis: '#DFE3EA', tinta: '#C0265A', ok: '#157A4A', okLembut: '#E2F3EA' };
  var HURUF = '"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  var TAMPIL = '"Big Shoulders Display", "Arial Narrow", "Roboto Condensed", sans-serif';
  function pasHuruf(x, teks, lebar, ukuran, berat, keluarga, min) {
    var u = ukuran; min = min || 26;
    x.font = berat + ' ' + u + 'px ' + keluarga;
    while (u > min && x.measureText(teks).width > lebar) { u -= 2; x.font = berat + ' ' + u + 'px ' + keluarga; }
    return u;
  }
  function muatGambar(src) {
    return new Promise(function (ok, gagal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = gagal; i.src = src; });
  }
  SC.kartuHasil = function (o) {
    var SISI = 1080, TEPI = 80, lebar = SISI - 2 * TEPI;
    var huruf = d.fonts ? Promise.all([d.fonts.load('800 120px ' + TAMPIL), d.fonts.load('700 40px ' + TAMPIL), d.fonts.load('700 40px ' + HURUF), d.fonts.load('400 40px ' + HURUF)]).catch(function () { }) : Promise.resolve();
    return huruf.then(function () { return muatGambar(SC.BASE + 'assets/img/favicon.svg').catch(function () { return null; }); }).then(function (logo) {
      var c = d.createElement('canvas'); c.width = c.height = SISI;
      var x = c.getContext('2d');
      x.fillStyle = KW.putih; x.fillRect(0, 0, SISI, SISI);
      x.textBaseline = 'middle';
      if (logo) x.drawImage(logo, TEPI, 82, 64, 64);
      x.fillStyle = KW.grafit; x.font = '700 46px ' + HURUF; x.fillText('SiapCPNS', TEPI + (logo ? 82 : 0), 115);
      var tgl = ''; try { tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { }
      x.fillStyle = KW.pudar; x.font = '400 32px ' + HURUF; x.textAlign = 'right'; x.fillText(tgl, SISI - TEPI, 115); x.textAlign = 'left';
      x.fillStyle = KW.garis; x.fillRect(TEPI, 190, lebar, 3);
      x.textBaseline = 'alphabetic';
      x.fillStyle = KW.grafit; pasHuruf(x, o.judul, lebar, 96, 800, TAMPIL); x.fillText(o.judul, TEPI, 300);
      x.fillStyle = KW.pudar; pasHuruf(x, o.sesi, lebar, 38, 400, HURUF); x.fillText(o.sesi, TEPI, 358);
      if (o.sim) {
        var R = SC.RULES, K = R.kategori[o.kategori || 'umum'] || R.kategori.umum;
        var kiri = TEPI + 130, kanan = SISI - TEPI - 190, y = 440;
        ['twk', 'tiu', 'tkp'].forEach(function (s, i) {
          var v = o.skor[s] || 0, mx = R.maks[s], pg = K[s], yy = y + i * 108;
          x.fillStyle = KW.grafit; x.font = '800 60px ' + TAMPIL; x.textBaseline = 'middle'; x.fillText(s.toUpperCase(), TEPI, yy);
          x.fillStyle = KW.kertas; x.fillRect(kiri, yy - 14, kanan - kiri, 28);
          x.fillStyle = KW.garis; for (var t = 1; t < 10; t++) x.fillRect(kiri + (kanan - kiri) * t / 10, yy - 14, 2, 28);
          x.fillStyle = pg == null ? KW.grafit : v >= pg ? KW.ok : KW.tinta;
          x.fillRect(kiri, yy - 14, (kanan - kiri) * Math.min(1, v / mx), 28);
          if (pg != null) { var px = kiri + (kanan - kiri) * pg / mx; x.fillStyle = KW.grafit; x.fillRect(px - 2, yy - 26, 4, 52); }
          x.fillStyle = KW.grafit; x.font = '800 56px ' + TAMPIL; x.textAlign = 'right'; x.fillText(String(v), SISI - TEPI - 66, yy + 2);
          x.fillStyle = KW.pudar; x.font = '700 32px ' + TAMPIL; x.fillText('/' + mx, SISI - TEPI, yy + 8); x.textAlign = 'left';
        });
        x.textBaseline = 'alphabetic';
        x.fillStyle = KW.garis; x.fillRect(TEPI, 736, lebar, 3);
        x.fillStyle = KW.pudar; x.font = '700 40px ' + TAMPIL; x.fillText('TOTAL', TEPI, 790);
        x.fillStyle = KW.grafit; x.font = '800 150px ' + TAMPIL; x.fillText(String(o.skor.total), TEPI, 950);
        var lt = x.measureText(String(o.skor.total)).width;
        x.fillStyle = KW.pudar; x.font = '700 48px ' + TAMPIL; x.fillText('/550', TEPI + lt + 12, 950);
        if (o.lulus) {
          var label = 'Memenuhi ambang batas';
          x.font = '700 34px ' + HURUF; var lw = x.measureText(label).width + 56;
          x.fillStyle = KW.okLembut; x.fillRect(SISI - TEPI - lw, 882, lw, 68);
          x.fillStyle = KW.ok; x.textBaseline = 'middle'; x.fillText(label, SISI - TEPI - lw + 28, 917); x.textBaseline = 'alphabetic';
        }
      } else {
        x.fillStyle = KW.grafit; var u = pasHuruf(x, o.utama, lebar, 250, 800, TAMPIL, 120); x.fillText(o.utama, TEPI, 690);
        x.fillStyle = KW.tinta; x.fillRect(TEPI, 770, 120, 10);
        x.fillStyle = KW.grafit; pasHuruf(x, o.label, lebar, 46, 400, HURUF); x.fillText(o.label, TEPI, 846);
      }
      x.fillStyle = KW.kertas; x.fillRect(0, 984, SISI, 96);
      x.fillStyle = KW.grafit; x.textBaseline = 'middle';
      pasHuruf(x, 'Latihan CAT CPNS gratis di urusanku.id/siapcpns', lebar, 34, 400, HURUF);
      x.fillText('Latihan CAT CPNS gratis di urusanku.id/siapcpns', TEPI, 1032);
      return new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    });
  };
  // Tombol "Bagikan hasil": kirim gambar lewat menu bagikan HP; bila tidak bisa, tampilkan unduh gambar dan WhatsApp.
  SC.pasangBagikan = function (tombol, baris, o) {
    if (!tombol) return;
    var pesan = o.teks + ' ' + o.url, berkas = null, alamat = null;
    var janji = o.gambar().then(function (blob) { if (blob) berkas = new File([blob], o.namaBerkas, { type: 'image/png' }); return berkas; }).catch(function () { return null; });
    var panel = d.createElement('div'); panel.className = 'panel-bagikan'; panel.hidden = true;
    if (baris) baris.parentNode.insertBefore(panel, baris.nextSibling);
    function tampilPanel(f) {
      if (f && !alamat) alamat = URL.createObjectURL(f);
      panel.innerHTML = (f ? '<img src="' + alamat + '" alt="Gambar hasil" width="120" height="120">' : '') +
        '<div><p>' + (f ? 'Gambar hasil siap. Unduh gambarnya, lalu kirim lewat WhatsApp atau media sosial.' : 'Kirim hasilmu lewat WhatsApp atau salin teksnya.') + '</p><div class="panel-aksi">' +
        (f ? '<a class="btn btn-ink" href="' + alamat + '" download="' + esc(o.namaBerkas) + '">Unduh gambar</a>' : '') +
        '<a class="btn btn-line" href="https://wa.me/?text=' + encodeURIComponent(pesan) + '" target="_blank" rel="noopener">Kirim ke WhatsApp</a>' +
        '<button type="button" class="btn btn-line salin">Salin teks</button></div></div>';
      $('.salin', panel).onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(pesan).then(function () { SC.toast('Teks hasil disalin.'); }); };
      panel.hidden = false;
      if (panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
    }
    tombol.onclick = function () {
      (berkas ? Promise.resolve(berkas) : janji).then(function (f) {
        var isi = null;
        if (navigator.share) {
          if (f && navigator.canShare && navigator.canShare({ files: [f] })) isi = { files: [f], title: o.judul, text: pesan };
          else if (!f) isi = { title: o.judul, text: o.teks, url: o.url };
        }
        if (!isi) { tampilPanel(f); return; }
        navigator.share(isi).catch(function (e) { if (!e || e.name !== 'AbortError') tampilPanel(f); });
      });
    };
  };

  /* ================= pembahasan ================= */
  SC.renderBahas = function (root, att, bank, base) {
    var items = attItems(att), filt = 'semua';
    var counts = { salah: 0, ragu: 0, kosong: 0 };
    var data = items.map(function (x, i) {
      var it = SC.resolve(bank, x.ref), pick = att.ans[i], orig = pick == null ? null : x.perm[pick], st;
      if (!it) st = 'hilang';
      else if (pick == null) st = 'kosong';
      else if (x.s === 'tkp') st = it.sc[orig] === 5 ? 'benar' : 'kurang';
      else st = orig === it.a ? 'benar' : 'salah';
      if (st === 'salah' || st === 'kurang') counts.salah++;
      if (st === 'kosong') counts.kosong++;
      if (att.ragu[i]) counts.ragu++;
      return { x: x, it: it, i: i, pick: pick, st: st };
    });
    var subs = Array.from(new Set(items.map(function (x) { return x.s; })));
    var chips = [['semua', 'Semua (' + items.length + ')'], ['salah', 'Salah / belum maksimal (' + counts.salah + ')'], ['ragu', 'Ragu-ragu (' + counts.ragu + ')'], ['kosong', 'Tidak dijawab (' + counts.kosong + ')']].concat(subs.length > 1 ? subs.map(function (s) { return [s, s.toUpperCase()]; }) : []);
    root.innerHTML = '<section class="bahas-page wrap"><p class="crumb-in"><a href="#/hasil/' + att.id + '">Kembali ke hasil</a></p><h1>Pembahasan ' + esc(att.title) + '</h1>' +
      '<div class="chips" role="tablist">' + chips.map(function (c) { return '<button type="button" class="chip" data-f="' + c[0] + '" aria-pressed="' + (c[0] === 'semua') + '">' + c[1] + '</button>'; }).join('') + '</div><ol class="bahas-list"></ol></section>';
    function draw() {
      var list = $('.bahas-list', root);
      list.innerHTML = data.filter(function (r) {
        if (filt === 'semua') return true;
        if (filt === 'salah') return r.st === 'salah' || r.st === 'kurang';
        if (filt === 'ragu') return att.ragu[r.i];
        if (filt === 'kosong') return r.st === 'kosong';
        return r.x.s === filt;
      }).map(function (r) {
        var x = r.x, it = r.it;
        if (!it) return '<li class="bh" value="' + (r.i + 1) + '"><p>Soal ini sudah diperbarui atau dihapus dari bank soal.</p></li>';
        var key = x.s === 'tkp' ? x.perm.indexOf(it.sc.indexOf(5)) : x.perm.indexOf(it.a);
        var opts = x.perm.map(function (orig, k) {
          var cls = 'bo' + (k === key ? ' is-key' : '') + (k === r.pick ? ' is-pick' : '') + (k === r.pick && k !== key ? ' is-wrong' : '');
          return '<li class="' + cls + '"><span class="bub">' + LET[k] + '</span><span class="ot">' + it.o[orig] + (x.s === 'tkp' ? '<span class="poin">' + it.sc[orig] + ' poin</span>' : '') + '</span>' + (k === r.pick ? '<span class="tagpick">Jawabanmu</span>' : '') + '</li>';
        }).join('');
        var stTxt = { benar: x.s === 'tkp' ? '5 poin' : 'Benar', salah: 'Salah', kurang: x.s === 'tkp' && r.pick != null ? it.sc[x.perm[r.pick]] + ' poin' : '', kosong: 'Tidak dijawab' }[r.st];
        return '<li class="bh st-' + r.st + '" value="' + (r.i + 1) + '"><div class="bh-head"><span class="soal-tag">' + x.s.toUpperCase() + '</span><span class="soal-materi">' + esc(SC.namaMateri(x.s, x.m, it.tp)) + '</span><span class="bh-st">' + stTxt + (att.ragu[r.i] ? ', ditandai ragu-ragu' : '') + '</span></div>' +
          '<div class="soal-q">' + it.q + '</div><ul class="bo-list' + (it.fig ? ' fig-opts' : '') + '">' + opts + '</ul><div class="bahas"><h3>Pembahasan</h3>' + it.p + '</div>' +
          '<p class="lapor"><a href="https://github.com/Rahmat24434/siapcpns/issues/new?title=' + encodeURIComponent('Koreksi soal ' + x.ref) + '" target="_blank" rel="noopener">Laporkan kesalahan soal</a></p></li>';
      }).join('') || '<li class="kosong-list">Tidak ada soal pada filter ini.</li>';
    }
    $$('.chip', root).forEach(function (c) { c.onclick = function () { filt = c.getAttribute('data-f'); $$('.chip', root).forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); }); draw(); }; });
    draw(); w.scrollTo(0, 0);
  };

  /* ================= kode tryout bareng ================= */
  // Kode 6 huruf: lima huruf menentukan soal, satu huruf memastikan bank soalnya sama. Tidak ada data yang dikirim ke server.
  var HURUF_KODE = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function cekKode(n, bank) { return HURUF_KODE.charAt((n * 7 + (n >>> 9) + bank.items.length * 13) % 32); }
  SC.buatKode = function (bank) {
    var n = SC.GEN.seed() >>> 7, t = '', x = n; for (var i = 0; i < 5; i++) { t = HURUF_KODE.charAt(x % 32) + t; x = Math.floor(x / 32); }
    return t + cekKode(n, bank);
  };
  /* Hasil: {n: benih} bila sah, {salah: alasan} bila tidak. */
  SC.bacaKode = function (kode, bank) {
    var k = String(kode || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, 'Q').replace(/[I1]/g, 'L').replace(/0/g, 'Q'), n = 0;
    if (k.length !== 6) return { salah: 'Kode terdiri atas 6 huruf dan angka.' };
    for (var i = 0; i < 5; i++) { var j = HURUF_KODE.indexOf(k.charAt(i)); if (j < 0) return { salah: 'Kode tidak dikenali. Periksa lagi hurufnya.' }; n = n * 32 + j; }
    if (cekKode(n, bank) !== k.charAt(5)) return { salah: 'Kode ini salah ketik atau dibuat sebelum bank soal diperbarui. Minta temanmu membuat kode baru.' };
    return { n: n, kode: k };
  };

  /* ================= halaman simulasi ================= */
  function noPeserta() { var s = ''; for (var i = 0; i < 12; i++) s += Math.floor(Math.random() * 10); return s; }
  // Tanggal hari ini menurut WIB (YYYY-MM-DD), dipakai agar tryout harian berganti serentak untuk semua orang.
  SC.hariIni = function (geser) { return new Date(Date.now() + 7 * 3600000 + (geser || 0) * 86400000).toISOString().slice(0, 10); };
  SC.labelTanggal = function (iso) { var p = iso.split('-'); return SC.tanggal(new Date(+p[0], +p[1] - 1, +p[2]).getTime()); };
  function hashStr(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // Jumlah hari berturut-turut (sampai hari ini atau kemarin) yang diisi tryout harian.
  function runtunan() {
    var hari = {}; SC.history.all().forEach(function (a) { if (a.paket === 'harian' && a.tanggal) hari[a.tanggal] = 1; });
    var k = hari[SC.hariIni()] ? 0 : -1, n = 0;
    while (hari[SC.hariIni(k - n)]) n++;
    return n;
  }
  function hitungMundurSkd() {
    var n = SC.hariMenuju('2027-02-02'), akhir = SC.hariMenuju('2027-02-21');
    if (akhir < 0) return '';
    var isi = n > 0 ? 'SKD CPNS 2026 dimulai 2 Februari 2027, <b>' + n + ' hari lagi</b>. Satu tryout setiap hari sampai hari H membangun kecepatan dan ketahanan.'
      : 'SKD CPNS 2026 sedang berlangsung sampai 21 Februari 2027. Tetap jaga ritme dengan satu tryout per hari.';
    return '<p class="hitung-skd">' + isi + '</p>';
  }
  SC.simulasiPage = function () {
    var root = d.getElementById('app'), intro = d.querySelector('.page-intro'), ujian = null;
    root.innerHTML = '<p class="loading wrap">Memuat bank soal…</p>';
    SC.loadBank().then(function (bank) {
      function setIntro(v) { if (intro) intro.hidden = !v; }
      function route() {
        if (ujian && !(ujian.ex && ujian.ex.selesai)) return;
        var hsh = location.hash.replace(/^#\/?/, '').split('/');
        if (hsh[0] === 'hasil' || hsh[0] === 'bahas') {
          var att = SC.history.get(hsh[1]);
          setIntro(false);
          if (!att) { root.innerHTML = '<p class="wrap">Hasil tidak ditemukan di perangkat ini.</p>'; return; }
          return hsh[0] === 'hasil' ? SC.renderHasil(root, att, bank, '#/') : SC.renderBahas(root, att, bank, '#/');
        }
        if (hsh[0] === 'ujian') {
          var ex = SC.store.get('active', null);
          if (ex && ex.mode === 'simulasi' && !ex.selesai) { setIntro(false); return mulai(ex); }
          location.hash = '#/'; return;
        }
        if (hsh[0] === 'bareng' && hsh[1]) {
          var kd = SC.bacaKode(hsh[1], bank);
          if (kd.salah) { SC.toast(kd.salah); setIntro(true); setup(); return; }
          konfirmasi('b:' + kd.kode); return;
        }
        setIntro(true); setup();
      }
      function best(p) {
        var hs = SC.history.all().filter(function (a) { return a.mode === 'simulasi' && (p === 'harian' ? a.paket === 'harian' && a.tanggal === SC.hariIni() : (a.paket || 0) === p); });
        if (!hs.length) return null;
        return hs.reduce(function (b, a) { return a.skor.total > b.skor.total ? a : b; });
      }
      function setup() {
        var act = SC.store.get('active', null), pk = Object.keys(bank.paket).map(Number).sort(function (a, b) { return a - b; });
        var set = SC.store.get('simset', { nama: '', kategori: 'umum', durasi: 100 });
        root.innerHTML = '<section class="wrap sim-setup">' +
          (act && act.mode === 'simulasi' && !act.selesai ? '<div class="resume"><p>Ada ujian yang belum selesai: <b>' + esc(act.title) + '</b>' + (act.ends ? ', sisa waktu ' + SC.jam(act.ends - Date.now()) : '') + '.</p><div><a class="btn btn-ink" href="#/ujian">Lanjutkan ujian</a><button type="button" class="btn btn-line buang">Batalkan ujian itu</button></div></div>' : '') +
          hitungMundurSkd() +
          '<h2 id="pilih-paket">Pilih paket tryout</h2><ul class="paket-list">' +
          (function () {
            var b = best('harian'), r = runtunan();
            return '<li class="pk-harian"><div class="pk-name"><b>Tryout hari ini</b><span>' + SC.labelTanggal(SC.hariIni()) + '. Soal berganti setiap hari dan sama untuk semua orang, jadi nilaimu bisa dibandingkan dengan teman.</span></div>' +
              '<div class="pk-best">' + (b ? 'Nilaimu hari ini <b>' + b.skor.total + '</b>' : 'Belum dicoba hari ini') + (r > 1 ? '<span class="runtun">' + r + ' hari berturut-turut</span>' : '') + '</div>' +
              '<button type="button" class="btn btn-ink mulai" data-p="harian">Mulai</button></li>';
          })() +
          '<li class="pk-acak"><div class="pk-name"><b>Tryout acak</b><span>Soal diambil acak dari ' + SC.num(bank.items.length) + ' soal di bank, soal hitungan dan gambar dibuat baru</span></div><div class="pk-best">' + (best(0) ? 'Terbaik <b>' + best(0).skor.total + '</b>' : 'Belum dicoba') + '</div><button type="button" class="btn btn-ink mulai" data-p="0">Mulai</button></li></ul>' +
          '<h3 class="pk-judul">' + pk.length + ' paket tetap, 110 soal per paket</h3><ul class="pk-kisi">' + pk.map(function (p) {
            var b = best(p);
            return '<li><button type="button" class="mulai pk-kotak' + (b ? b.lulus ? ' lulus' : ' belum' : '') + '" data-p="' + p + '"><b>Paket ' + p + '</b><span>' + (b ? 'Terbaik ' + b.skor.total + (b.lulus ? ', memenuhi PG' : ', belum PG') : 'Belum dicoba') + '</span></button></li>';
          }).join('') + '</ul>' +
          '<div class="bareng"><div><h3>Tryout bareng teman</h3><p>Buat kode, lalu kirim ke teman. Semua yang memakai kode itu mendapat 110 soal yang sama, jadi nilainya bisa dibandingkan.</p><button type="button" class="btn btn-line" id="buat-kode">Buat kode baru</button><div id="kode-baru" hidden></div></div>' +
          '<div><h3>Punya kode?</h3><form id="f-kode"><label for="i-kode">Kode dari teman</label><div class="baris-kode"><input type="text" id="i-kode" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Contoh: K7Q2M9"><button class="btn btn-ink">Kerjakan</button></div><p class="salah-kode" role="alert"></p></form></div></div>' +
          '<p class="muted">Waktumu terbatas? Kerjakan <a href="' + SC.BASE + 'latihan/">tryout satu subtes</a> sekitar setengah jam. Setelah lulus SKD, lanjut ke <a href="' + SC.BASE + 'skb/">latihan SKB per jabatan</a>.</p>' +
          '<details class="sim-opt"><summary>Pengaturan peserta</summary><div class="form-grid">' +
          '<label>Nama di layar ujian<input type="text" id="f-nama" maxlength="40" value="' + esc(set.nama) + '" placeholder="Opsional"></label>' +
          '<label>Jenis kebutuhan (untuk ambang batas)<select id="f-kat">' + Object.keys(SC.RULES.kategori).map(function (k) { return '<option value="' + k + '"' + (set.kategori === k ? ' selected' : '') + '>' + esc(SC.RULES.kategori[k].label) + '</option>'; }).join('') + '</select></label>' +
          '<label>Durasi<select id="f-dur"><option value="100"' + (set.durasi == 100 ? ' selected' : '') + '>100 menit (umum)</option><option value="130"' + (set.durasi == 130 ? ' selected' : '') + '>130 menit (pelamar tunanetra)</option></select></label></div></details></section>';
        var simpan = function () { set = { nama: $('#f-nama').value.trim(), kategori: $('#f-kat').value, durasi: +$('#f-dur').value }; SC.store.set('simset', set); };
        $$('#f-nama,#f-kat,#f-dur', root).forEach(function (el) { el.onchange = simpan; });
        $$('.mulai', root).forEach(function (b) { b.onclick = function () { simpan(); var v = b.getAttribute('data-p'); konfirmasi(v === 'harian' ? 'harian' : +v); }; });
        $('#buat-kode').onclick = function () {
          var k = SC.buatKode(bank), url = location.origin + location.pathname + '#/bareng/' + k, pesan = 'Ayo tryout SKD bareng. Buka ' + url + ' atau masukkan kode ' + k + ' di SiapCPNS. Soal kita sama, nanti bandingkan nilainya.';
          var kot = $('#kode-baru'); kot.hidden = false;
          kot.innerHTML = '<p class="kode-besar">' + k + '</p><div class="kode-aksi"><button type="button" class="btn btn-line" data-salin>Salin tautan</button><a class="btn btn-line" href="https://wa.me/?text=' + encodeURIComponent(pesan) + '" target="_blank" rel="noopener">Kirim ke WhatsApp</a><button type="button" class="btn btn-ink" data-kerja>Kerjakan sekarang</button></div>';
          $('[data-salin]', kot).onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { SC.toast('Tautan disalin.'); }); };
          $('[data-kerja]', kot).onclick = function () { simpan(); location.hash = '#/bareng/' + k; };
        };
        $('#f-kode').onsubmit = function (e) {
          e.preventDefault(); var kd = SC.bacaKode($('#i-kode').value, bank);
          if (kd.salah) { $('.salah-kode', root).textContent = kd.salah; return; }
          simpan(); if (location.hash === '#/bareng/' + kd.kode) route(); else location.hash = '#/bareng/' + kd.kode;
        };
        var bb = $('.buang', root); if (bb) bb.onclick = function () { if (w.confirm('Ujian yang belum selesai akan dihapus. Lanjutkan?')) { SC.store.del('active'); setup(); } };
      }
      function konfirmasi(p) {
        var set = SC.store.get('simset', { nama: '', kategori: 'umum', durasi: 100 }), act = SC.store.get('active', null);
        var kode = String(p).indexOf('b:') === 0 ? String(p).slice(2) : '';
        if (act && !act.selesai && !w.confirm('Masih ada ujian yang belum selesai. Mulai ujian baru dan buang ujian itu?')) { if (kode) { location.hash = '#/'; } return; }
        setIntro(false); w.scrollTo(0, 0);
        root.innerHTML = '<section class="wrap konfirm"><h1>Konfirmasi data peserta</h1><table class="data-peserta"><tbody>' +
          '<tr><th>Nama</th><td>' + esc(set.nama || 'Peserta') + '</td></tr><tr><th>Jenis tes</th><td>Seleksi Kompetensi Dasar (SKD), ' + (p === 'harian' ? 'tryout harian ' + SC.labelTanggal(SC.hariIni()) : kode ? 'tryout bareng, kode ' + kode : p ? 'Paket ' + p : 'tryout acak') + '</td></tr>' +
          '<tr><th>Jumlah soal</th><td>110 (TWK 30, TIU 35, TKP 45)</td></tr><tr><th>Waktu</th><td>' + set.durasi + ' menit</td></tr><tr><th>Ambang batas</th><td>' + esc(SC.RULES.kategori[set.kategori].label) + '</td></tr></tbody></table>' +
          '<h2>Petunjuk</h2><ul class="petunjuk"><li>Pilih satu jawaban. Jawaban bisa diubah selama waktu masih berjalan.</li><li>Tandai <b>Ragu-ragu</b> untuk soal yang ingin dicek ulang. Nomor soal berwarna kuning.</li><li>TWK dan TIU: benar 5, salah atau kosong 0. TKP: setiap pilihan bernilai 1 sampai 5, kosong 0.</li><li>Ujian berakhir saat waktu habis atau kamu menekan <b>Selesai ujian</b>. Pintasan papan ketik: A–E memilih, panah kiri/kanan pindah soal, R ragu-ragu.</li></ul>' +
          '<label class="cek"><input type="checkbox" id="siap"> Saya sudah membaca petunjuk dan siap mengerjakan.</label><div class="konfirm-act"><a class="btn btn-line" href="#/">Kembali</a><button type="button" class="btn btn-ink" id="go" disabled>Mulai ujian</button></div></section>';
        $('#siap').onchange = function () { $('#go').disabled = !this.checked; };
        $('#go').onclick = function () {
          var harian = p === 'harian', tgl = SC.hariIni(), h = hashStr(kode ? 'siapcpns-bareng-' + kode : 'siapcpns-harian-' + tgl), sama = harian || kode;
          var seed = sama ? h : p ? 0x5C0000 + p : SC.GEN.seed();
          var items = SC.susunSimulasi(bank, sama ? null : p || null, seed, sama ? (h ^ 0x9E3779B9) >>> 0 : null), now = Date.now();
          var ex = { v: 1, id: 's' + now.toString(36), mode: 'simulasi', title: harian ? 'Tryout SKD harian ' + SC.labelTanggal(tgl) : kode ? 'Tryout bareng ' + kode : p ? 'Tryout SKD Paket ' + p : 'Tryout SKD acak', paket: harian ? 'harian' : p || 0, tanggal: harian ? tgl : null, kategori: set.kategori, nama: set.nama, noPeserta: noPeserta(),
            items: items, ans: items.map(function () { return null; }), ragu: items.map(function () { return false; }), cur: 0, start: now, ends: now + set.durasi * 60000, subtes: ['twk', 'tiu', 'tkp'] };
          SC.store.set('active', ex);
          if (location.hash === '#/ujian') route(); else location.hash = '#/ujian';
        };
      }
      function mulai(ex) {
        ujian = new SC.Ujian(root, bank, ex, function (att) { ujian = null; location.hash = '#/hasil/' + att.id; });
      }
      w.addEventListener('sc-ulang', function (e) { var a = e.detail; konfirmasi(a.paket || 0); });
      w.addEventListener('hashchange', route);
      route();
    }).catch(function (e) { root.innerHTML = '<p class="wrap">Bank soal gagal dimuat (' + esc(e.message) + '). Periksa koneksi lalu muat ulang halaman.</p>'; });
  };

  /* ================= halaman latihan ================= */
  SC.latihanPage = function () {
    var root = d.getElementById('app'), intro = d.querySelector('.page-intro'), ujian = null;
    root.innerHTML = '<p class="loading wrap">Memuat bank soal…</p>';
    SC.loadBank().then(function (bank) {
      function setIntro(v) { if (intro) intro.hidden = !v; }
      var qs = new URLSearchParams(location.search), st = SC.store.get('latset', { s: 'twk', m: {}, n: 10, instant: true, waktu: false, jenis: 'campur' });
      if (qs.get('s') && SC.MATERI[qs.get('s')]) { st.s = qs.get('s'); if (qs.get('m')) { st.m[st.s] = [qs.get('m')]; } if (/^(campur|bank|hafal)$/.test(qs.get('jenis') || '')) st.jenis = qs.get('jenis'); }
      function route() {
        if (ujian && !(ujian.ex && ujian.ex.selesai)) return;
        var hsh = location.hash.replace(/^#\/?/, '').split('/');
        if (hsh[0] === 'hasil' || hsh[0] === 'bahas') {
          var att = SC.history.get(hsh[1]); setIntro(false);
          if (!att) { root.innerHTML = '<p class="wrap">Hasil tidak ditemukan di perangkat ini.</p>'; return; }
          return hsh[0] === 'hasil' ? SC.renderHasil(root, att, bank, '#/') : SC.renderBahas(root, att, bank, '#/');
        }
        if (hsh[0] === 'ujian') {
          var ex = SC.store.get('active', null);
          if (ex && ex.mode === 'latihan' && !ex.selesai) { setIntro(false); ujian = new SC.Ujian(root, bank, ex, function (att) { ujian = null; location.hash = '#/hasil/' + att.id; }); return; }
          location.hash = '#/'; return;
        }
        setIntro(true); setup();
      }
      function hitungMateri(s, m) { return SC.GEN_MATERI.indexOf(m) >= 0 ? '∞' : bank.items.filter(function (it) { return it.s === s && it.m === m; }).length + (m === 'silogisme' || m === 'analitis' || m === 'induktif' || (s === 'twk' && SC.FAKTA) ? '+' : ''); }
      function setup() {
        var act = SC.store.get('active', null);
        var tabs = ['twk', 'tiu', 'tkp'].map(function (s) { return '<button type="button" class="tab" data-s="' + s + '" aria-selected="' + (st.s === s) + '">' + s.toUpperCase() + '<span>' + esc(SC.SUBTES[s]) + '</span></button>'; }).join('');
        var sel = st.m[st.s] && st.m[st.s].length ? st.m[st.s] : Object.keys(SC.MATERI[st.s]);
        var groups = st.s === 'tiu' ? Object.keys(SC.KELOMPOK_TIU).map(function (g) { return [g, SC.KELOMPOK_TIU[g]]; }) : [[null, Object.keys(SC.MATERI[st.s])]];
        var mats = groups.map(function (g) {
          return (g[0] ? '<p class="grp-lbl">Kemampuan ' + g[0] + '</p>' : '') + '<div class="mat-chips">' + g[1].map(function (m) {
            return '<label class="mchip"><input type="checkbox" value="' + m + '"' + (sel.indexOf(m) >= 0 ? ' checked' : '') + '><span>' + esc(SC.MATERI[st.s][m]) + ' <small>' + hitungMateri(st.s, m) + '</small></span></label>';
          }).join('') + '</div>';
        }).join('');
        root.innerHTML = '<section class="wrap lat-setup">' +
          (act && act.mode === 'latihan' && !act.selesai ? '<div class="resume"><p>Latihan belum selesai: <b>' + esc(act.title) + '</b>.</p><div><a class="btn btn-ink" href="#/ujian">Lanjutkan</a><button type="button" class="btn btn-line buang">Buang</button></div></div>' : '') +
          (function () {
            var sl = SC.soalSalah(bank), c = { twk: 0, tiu: 0, tkp: 0 }; sl.forEach(function (x) { c[x.s]++; });
            return '<div class="lat-cepat"><div><h2>Latihan kilat</h2><p>12 soal campuran TWK, TIU, dan TKP dalam 10 menit. Pas untuk sela waktu.</p><button type="button" class="btn btn-line" id="go-kilat">Mulai latihan kilat</button></div>' +
              '<div><h2>Ulangi yang salah</h2>' + (sl.length ? '<p>' + sl.length + ' soal yang terakhir kamu jawab masih salah, atau nilai TKP-nya di bawah 4: ' + ['twk', 'tiu', 'tkp'].filter(function (s) { return c[s]; }).map(function (s) { return s.toUpperCase() + ' ' + c[s]; }).join(', ') + '.</p><button type="button" class="btn btn-line" id="go-salah">Ulangi ' + Math.min(20, sl.length) + ' soal</button>' : '<p>Soal yang salah dari latihan dan simulasi akan terkumpul di sini supaya bisa diulang.</p>') + '</div></div>';
          })() +
          '<h2>Tryout satu subtes</h2><div class="sub-tryout">' + ['twk', 'tiu', 'tkp'].map(function (s) { return '<button type="button" class="pk-kotak" data-sub="' + s + '"><b>' + s.toUpperCase() + '</b><span>' + SC.RULES.jumlah[s] + ' soal, ' + SC.menitSubtes(s) + ' menit</span></button>'; }).join('') + '</div>' +
          '<h2>Atur latihan</h2><div class="tabs" role="tablist">' + tabs + '</div>' +
          '<fieldset class="fs-mat"><legend>Materi <button type="button" class="link-btn semua">Pilih semua</button></legend>' + mats + '</fieldset>' +
          '<div class="form-grid"><label>Jumlah soal<select id="f-n">' + [5, 10, 20, 30, 45, 60, 100].map(function (n) { return '<option' + (st.n === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
          '<label>Pembahasan<select id="f-mode"><option value="1"' + (st.instant ? ' selected' : '') + '>Langsung setelah menjawab</option><option value="0"' + (!st.instant ? ' selected' : '') + '>Di akhir latihan</option></select></label>' +
          '<label>Batas waktu<select id="f-w"><option value="0"' + (!st.waktu ? ' selected' : '') + '>Tanpa batas waktu</option><option value="1"' + (st.waktu ? ' selected' : '') + '>Seperti CAT (±54 detik per soal)</option></select></label>' +
          (st.s === 'twk' ? '<label>Jenis soal TWK<select id="f-jenis">' + [['campur', 'Kasus dan sedikit hafalan'], ['bank', 'Kasus dan pemahaman saja'], ['hafal', 'Hafalan saja, tanpa batas']].map(function (x) { return '<option value="' + x[0] + '"' + ((st.jenis || 'campur') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
          '<button type="button" class="btn btn-ink btn-big" id="go-lat">Mulai latihan</button></section>';
        $$('.tab', root).forEach(function (t) { t.onclick = function () { st.s = t.getAttribute('data-s'); SC.store.set('latset', st); setup(); }; });
        function mulaiSet(judul, items, instant, menit) {
          var cur = SC.store.get('active', null); if (cur && !cur.selesai && !w.confirm('Ada ujian/latihan yang belum selesai. Buang dan mulai latihan baru?')) return;
          var now = Date.now(), sub = ['twk', 'tiu', 'tkp'].filter(function (s) { return items.some(function (x) { return x.s === s; }); });
          SC.store.set('active', { v: 1, id: 'l' + now.toString(36), mode: 'latihan', title: judul, items: items, ans: items.map(function () { return null; }), ragu: items.map(function () { return false; }), cur: 0, start: now, ends: menit ? now + menit * 60000 : null, instant: instant, subtes: sub });
          w.scrollTo(0, 0); if (location.hash === '#/ujian') route(); else location.hash = '#/ujian';
        }
        $('#go-kilat').onclick = function () { mulaiSet('Latihan kilat 12 soal', SC.susunKilat(bank), false, 10); };
        $$('[data-sub]', root).forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-sub'); mulaiSet('Tryout ' + s.toUpperCase() + ' ' + SC.RULES.jumlah[s] + ' soal', SC.susunSubtes(bank, s), false, SC.menitSubtes(s)); }; });
        if ($('#go-salah')) $('#go-salah').onclick = function () { mulaiSet('Ulangi soal yang salah', SC.susunUlang(SC.soalSalah(bank), 20), true, 0); };
        $('.semua', root).onclick = function () { $$('.mchip input', root).forEach(function (c) { c.checked = true; }); };
        var bb = $('.buang', root); if (bb) bb.onclick = function () { SC.store.del('active'); setup(); };
        $('#go-lat').onclick = function () {
          var mats = $$('.mchip input', root).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
          if (!mats.length) { SC.toast('Pilih minimal satu materi.'); return; }
          st.m[st.s] = mats; st.n = +$('#f-n').value; st.instant = $('#f-mode').value === '1'; st.waktu = $('#f-w').value === '1'; if ($('#f-jenis')) st.jenis = $('#f-jenis').value; SC.store.set('latset', st);
          var items = SC.susunLatihan(bank, st.s, mats, st.n, st.jenis || 'campur'); if (!items.length) { SC.toast('Soal untuk materi ini belum tersedia.'); return; }
          var now = Date.now(), judul = 'Latihan ' + st.s.toUpperCase() + (mats.length === 1 ? ': ' + SC.MATERI[st.s][mats[0]] : '');
          var ex = { v: 1, id: 'l' + now.toString(36), mode: 'latihan', title: judul, items: items, ans: items.map(function () { return null; }), ragu: items.map(function () { return false; }), cur: 0, start: now, ends: st.waktu ? now + Math.round(items.length * 100 / 110 * 60000) : null, instant: st.instant, subtes: [st.s] };
          var cur = SC.store.get('active', null); if (cur && !cur.selesai && !w.confirm('Ada ujian/latihan yang belum selesai. Buang dan mulai latihan baru?')) return;
          SC.store.set('active', ex); w.scrollTo(0, 0);
          if (location.hash === '#/ujian') route(); else location.hash = '#/ujian';
        };
      }
      w.addEventListener('sc-ulang', function () { location.hash = '#/'; });
      w.addEventListener('hashchange', route);
      route();
    }).catch(function (e) { root.innerHTML = '<p class="wrap">Bank soal gagal dimuat (' + esc(e.message) + '). Periksa koneksi lalu muat ulang halaman.</p>'; });
  };
})(window, document);
