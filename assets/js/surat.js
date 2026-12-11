/* SiapCPNS — pembuat contoh surat lamaran sekaligus surat pernyataan CPNS 2026.
   Data hanya diproses di peramban: tidak dikirim dan tidak disimpan. */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(v) { if (!v) return '…'; var p = v.split('-'); return +p[2] + ' ' + BULAN[+p[1] - 1] + ' ' + p[0]; }
  SC.suratPage = function () {
    var f = d.getElementById('surat-form'), out = d.getElementById('surat-prev');
    if (!f || !out) return;
    var today = new Date(); f.tanggal.value = today.toISOString().slice(0, 10);
    function v(n) { var x = (f[n].value || '').trim(); return x ? SC.esc(x) : '<span style="color:#999">[' + f[n].getAttribute('data-ph') + ']</span>'; }
    function render() {
      out.innerHTML =
        '<p class="kanan">' + v('kota') + ', ' + tgl(f.tanggal.value) + '</p>' +
        '<p>Perihal: Lamaran Calon Pegawai Negeri Sipil Tahun Anggaran 2026</p>' +
        '<p>Kepada Yth.<br>' + v('tujuan') + '<br>di tempat</p>' +
        '<p>Dengan hormat,<br>Saya yang bertanda tangan di bawah ini:</p>' +
        '<table style="border:0;width:auto;font:inherit"><tbody>' +
        [['Nama', 'nama'], ['NIK', 'nik'], ['Tempat, tanggal lahir', 'ttl'], ['Pendidikan terakhir', 'pendidikan'], ['Alamat', 'alamat'], ['Nomor HP / surel', 'kontak']].map(function (r) {
          return '<tr><td style="border:0;padding:.05em 1em .05em 0">' + r[0] + '</td><td style="border:0;padding:.05em .4em">:</td><td style="border:0;padding:.05em 0">' + v(r[1]) + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p>dengan ini mengajukan lamaran untuk mengikuti Seleksi Calon Pegawai Negeri Sipil Tahun Anggaran 2026 pada ' + v('instansi') + ' untuk jabatan ' + v('jabatan') + ' dengan lokasi formasi ' + v('lokasi') + '.</p>' +
        '<p>Bersama ini saya menyatakan dengan sesungguhnya bahwa saya:</p><ol>' +
        '<li>tidak pernah dipidana dengan pidana penjara berdasarkan putusan pengadilan yang telah memiliki kekuatan hukum tetap karena melakukan tindak pidana dengan pidana penjara 2 (dua) tahun atau lebih;</li>' +
        '<li>tidak pernah diberhentikan dengan hormat tidak atas permintaan sendiri atau tidak dengan hormat sebagai PNS, PPPK, prajurit Tentara Nasional Indonesia, atau anggota Kepolisian Negara Republik Indonesia, atau diberhentikan tidak dengan hormat sebagai pegawai swasta;</li>' +
        '<li>tidak berkedudukan sebagai calon PNS, PNS, prajurit Tentara Nasional Indonesia, atau anggota Kepolisian Negara Republik Indonesia;</li>' +
        '<li>tidak menjadi anggota atau pengurus partai politik atau terlibat politik praktis;</li>' +
        '<li>bersedia ditempatkan di seluruh wilayah Negara Kesatuan Republik Indonesia atau negara lain yang ditentukan oleh instansi pemerintah;</li>' +
        (f.tambahan.value.trim() ? '<li>' + SC.esc(f.tambahan.value.trim()) + '</li>' : '') +
        '<li>semua data dan dokumen yang saya sampaikan adalah benar. Apabila di kemudian hari terbukti tidak benar, saya bersedia dinyatakan gugur atau dibatalkan kelulusannya serta menerima sanksi sesuai ketentuan peraturan perundang-undangan.</li></ol>' +
        '<p>Demikian surat lamaran dan pernyataan ini saya buat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.</p>' +
        '<div class="ttd"><p>Hormat saya,</p><span class="meterai">Meterai Rp10.000<br>(tempel atau elektronik)</span><p>' + v('nama') + '</p></div>';
    }
    f.addEventListener('input', render);
    d.getElementById('btn-cetak').onclick = function () { d.body.classList.add('cetak-surat'); w.print(); setTimeout(function () { d.body.classList.remove('cetak-surat'); }, 500); };
    d.getElementById('btn-salin').onclick = function () {
      var t = out.innerText.replace(/\n{3,}/g, '\n\n');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { SC.toast('Teks surat disalin.'); });
    };
    render();
  };
})(window, document);
