// Generates the DapurRasa business-flow page (draw.io XML).
const fs = require('fs');
const path = require('path');

const C = {
  ink: '#2C1E16', muted: '#6E5D53',
  terra: '#D35400', terraDark: '#9E3D00', terraLight: '#FDEBE0',
  green: '#27AE60', greenDark: '#1F7A44', greenLight: '#EAF7EF',
  amber: '#F39C12', amberDark: '#B26B00', amberLight: '#FFF4E0',
  line: '#8C7166', white: '#FFFFFF', red: '#C0392B', redLight: '#FFF5F5'
};

const esc = (v) => String(v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cells = [];
const add = (id, value, style, x, y, w, h) => cells.push(
  `<mxCell id="${id}" value="${esc(value)}" style="${style}" vertex="1" parent="1">` +
  `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`
);

const box = (id, label, x, y, w, h, kind = 'customer') => {
  const styles = {
    customer: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.white};strokeColor=${C.terra};strokeWidth=1.6;fontColor=${C.ink};fontSize=11;fontStyle=1;arcSize=6;`,
    start: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.greenLight};strokeColor=${C.green};strokeWidth=1.8;fontColor=${C.ink};fontSize=11;fontStyle=1;arcSize=10;`,
    success: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.greenLight};strokeColor=${C.green};strokeWidth=1.6;fontColor=${C.ink};fontSize=11;fontStyle=1;arcSize=6;`,
    fail: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.redLight};strokeColor=${C.red};strokeWidth=1.4;dashed=1;fontColor=${C.ink};fontSize=11;fontStyle=1;arcSize=6;`,
    system: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.greenLight};strokeColor=${C.green};strokeWidth=1.4;fontColor=${C.ink};fontSize=11;fontStyle=0;arcSize=6;`,
    admin: `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.amberLight};strokeColor=${C.amber};strokeWidth=1.4;fontColor=${C.ink};fontSize=11;fontStyle=0;arcSize=6;`
  };
  add(id, label, styles[kind], x, y, w, h);
};

const diamond = (id, label, x, y, w, h) => add(id, label,
  `rhombus;whiteSpace=wrap;html=1;fillColor=${C.amberLight};strokeColor=${C.amber};strokeWidth=1.6;fontColor=${C.ink};fontSize=11;fontStyle=1;` +
  `align=center;verticalAlign=middle;`, x, y, w, h);

const edge = (id, source, target, opts = {}) => {
  const st = [
    'edgeStyle=orthogonalEdgeStyle', 'rounded=1', 'orthogonalLoop=1',
    'jettySize=auto', 'html=1', `strokeColor=${opts.color || C.line}`,
    `strokeWidth=${opts.width || 1.4}`, `dashed=${opts.dashed ? 1 : 0}`,
    'startArrow=none', 'endArrow=block', 'endFill=1',
    'fontSize=9', `fontColor=${C.muted}`, 'labelBackgroundColor=#FFFFFF'
  ];
  if (opts.exit) st.push(`exitX=${opts.exit[0]};exitY=${opts.exit[1]}`);
  if (opts.entry) st.push(`entryX=${opts.entry[0]};entryY=${opts.entry[1]}`);
  const pts = opts.points
    ? `<Array as="points">${opts.points.map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join('')}</Array>`
    : '';
  cells.push(
    `<mxCell id="${id}" value="${opts.label ? esc(opts.label) : ''}" style="${st.join(';')};" edge="1" parent="1" source="${source}" target="${target}">` +
    `<mxGeometry relative="1" as="geometry">${pts}</mxGeometry></mxCell>`
  );
};

// ---------- canvas backgrounds ----------
add('title', 'DapurRasa — Business Flow', `text;html=1;align=left;verticalAlign=middle;fontSize=20;fontStyle=1;fontColor=${C.ink};`, 30, 6, 900, 30);
add('subtitle', 'Customer journey · sistem backend · operasional admin/staff  (mobile app React Native + WebView)', `text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=${C.muted};`, 30, 32, 1200, 18);

const band = (id, x, y, w, h, fill, stroke) => add(id, '',
  `rounded=0;whiteSpace=wrap;html=1;fillColor=${fill};strokeColor=${stroke};`, x, y, w, h);
band('band-customer', 30, 128, 2170, 490, '#FFFFFF', '#EADFD7');
band('band-system', 30, 638, 2170, 360, '#F3FBF6', '#D5EBDD');
band('band-admin', 30, 1018, 2170, 320, '#FFFAF1', '#F3E2C6');

const actor = (id, label, y, fill, stroke) => add(id, label,
  `rounded=1;whiteSpace=wrap;html=1;fillColor=${fill};strokeColor=${stroke};strokeWidth=1.4;fontColor=${C.ink};fontSize=10;fontStyle=1;arcSize=12;`,
  45, y, 140, 54);
actor('actor-cust', 'PELANGGAN<br>Mobile App', 144, C.terraLight, C.terra);
actor('actor-sys', 'SISTEM<br>Backend & DB', 654, C.greenLight, C.green);
actor('actor-admin', 'ADMIN / STAFF<br>CMS Portal', 1034, C.amberLight, C.amber);

// ---------- phase headers ----------
const phases = [
  ['1 · JELAJAH', 'Browse &amp; discover', 200],
  ['2 · PESAN', 'Cart &amp; checkout', 600],
  ['3 · BAYAR', 'Payment', 1000],
  ['4 · ANTAR', 'Fulfillment', 1400],
  ['5 · LOYALITAS', 'Retention', 1800]
];
phases.forEach(([title, sub, x], i) => {
  add(`phase-${i + 1}`, `<b>${title}</b><br><font style="font-size:10px">${sub}</font>`,
    `rounded=1;whiteSpace=wrap;html=1;fillColor=${C.ink};strokeColor=${C.ink};fontColor=#FFFFFF;fontSize=12;fontStyle=1;arcSize=8;`,
    x, 56, 360, 54);
});

// ---------- customer lane ----------
box('c1', '<b>Mulai</b><br>Buka aplikasi DapurRasa', 230, 170, 300, 64, 'start');
box('c2', 'Beranda<br>banner · kategori · flash sale · rekomendasi', 230, 254, 300, 80);
box('c3', 'Jelajah kategori<br>cari, filter &amp; urutkan produk', 230, 354, 300, 72);
box('c4', 'Detail produk<br>harga · diskon · rating · ulasan', 230, 446, 300, 72);
box('c5', 'Tambah ke keranjang<br>pilih jumlah &amp; catatan', 230, 538, 300, 64);

box('c6', 'Keranjang<br>ubah qty · cek ringkasan', 630, 170, 300, 64);
diamond('d1', 'Sudah<br>login?', 690, 254, 180, 96);
box('c7', 'Login / Daftar<br>email · telepon · Google · WhatsApp', 630, 370, 300, 76);
box('c8', 'Checkout<br>alamat · ongkir · voucher', 630, 466, 300, 88);

box('c9', 'Pilih metode bayar<br>RasaPay · Transfer · QRIS', 1030, 170, 300, 72);
box('c10', 'Konfirmasi<br>&amp; bayar', 1030, 262, 300, 64);
box('c11', 'Status pembayaran<br>invoice &amp; order ID', 1030, 346, 300, 80, 'success');
box('c12', 'Pembayaran gagal<br>coba lagi', 1030, 446, 300, 64, 'fail');

box('c13', 'Lacak pesanan<br>status real-time', 1430, 170, 300, 72);
box('c14', 'Pesanan diantar<br>kurir / driver', 1430, 262, 300, 64);
box('c15', 'Pesanan diterima<br>status completed', 1430, 346, 300, 72, 'success');
box('c16', 'Konfirmasi terima<br>&amp; beri rating', 1430, 438, 300, 72);

box('c17', 'Beri ulasan<br>&amp; foto', 1830, 170, 300, 72);
box('c18', 'Simpan menu<br>favorit', 1830, 262, 300, 64);
box('c19', 'Kumpulkan koin<br>&amp; voucher', 1830, 346, 300, 64);
box('c20', 'Pesan lagi<br>(repeat order)', 1830, 430, 300, 64);
add('note-repeat', 'Repeat order mengulang alur dari Beranda', `text;html=1;align=left;verticalAlign=middle;fontSize=9;fontStyle=2;fontColor=${C.muted};`, 1830, 506, 300, 28);

// ---------- system lane ----------
box('s1', 'Katalog &amp; konten<br>categories · products · promotions · banners', 230, 690, 300, 76, 'system');
box('s2', 'Pencarian &amp; rekomendasi<br>filter · sort · rating', 230, 786, 300, 72, 'system');
box('s3', 'Autentikasi &amp; sesi<br>users · role', 630, 690, 300, 72, 'system');
box('s4', 'Validasi checkout<br>stok · harga · voucher · ongkir', 630, 782, 300, 80, 'system');
box('s5', 'Buat order (pending)<br>orders + order_items', 1030, 690, 300, 76, 'system');
box('s6', 'Payment gateway<br>RasaPay · transfer · QRIS', 1030, 786, 300, 72, 'system');
diamond('d2', 'Pembayaran<br>berhasil?', 1090, 876, 180, 90);
box('s7', 'Update status<br>paid → processing → in_delivery → completed', 1430, 690, 300, 88, 'system');
box('s8', 'Notifikasi &amp; invoice<br>push / WhatsApp', 1430, 798, 300, 72, 'system');
box('s9', 'Simpan ulasan, rating<br>&amp; favorit', 1830, 690, 300, 80, 'system');
box('s10', 'Koin cashback &amp;<br>voucher loyalitas', 1830, 790, 300, 72, 'system');

// ---------- admin lane ----------
box('a1', 'Login CMS<br>role admin / staff', 230, 1050, 300, 56, 'admin');
box('a2', 'CRUD kategori, produk<br>banner &amp; promo', 230, 1126, 300, 80, 'admin');
box('a3', 'Atur stok, harga<br>&amp; status produk', 230, 1226, 300, 64, 'admin');
box('a4', 'Pantau pesanan<br>yang masuk', 630, 1050, 300, 80, 'admin');
box('a4b', 'Kelola pembatalan<br>&amp; refund', 630, 1150, 300, 64, 'admin');
box('a5', 'Verifikasi pembayaran<br>manual (transfer)', 1030, 1050, 300, 80, 'admin');
box('a5b', 'Rekonsiliasi<br>&amp; refund', 1030, 1150, 300, 64, 'admin');
box('a6', 'Proses pesanan<br>(processing)', 1430, 1050, 300, 80, 'admin');
box('a7', 'Serahkan ke kurir<br>(in_delivery)', 1430, 1150, 300, 80, 'admin');
box('a8', 'Laporan penjualan<br>&amp; pelanggan', 1830, 1050, 300, 80, 'admin');
box('a9', 'Kelola promo, voucher<br>&amp; koin', 1830, 1150, 300, 80, 'admin');
box('a10', 'Kelola banner<br>&amp; konten CMS', 1830, 1250, 300, 64, 'admin');

// ---------- customer edges ----------
edge('e01', 'c1', 'c2');
edge('e02', 'c2', 'c3');
edge('e03', 'c3', 'c4');
edge('e04', 'c4', 'c5');
edge('e05', 'c5', 'c6', { exit: [1, 0.5], entry: [0, 0.5], points: [[580, 570], [580, 202]] });
edge('e06', 'c6', 'd1', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e07', 'd1', 'c7', { label: 'Belum', exit: [0.5, 1], entry: [0.5, 0] });
edge('e08', 'c7', 'c8', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e09', 'd1', 'c8', { label: 'Sudah', exit: [1, 0.5], entry: [1, 0.5], points: [[955, 302], [955, 510]] });
edge('e10', 'c8', 'c9', { label: 'lanjut bayar', exit: [1, 0.5], entry: [0, 0.5], points: [[980, 510], [980, 206]] });
edge('e11', 'c9', 'c10', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e12', 'c10', 's6', { exit: [0, 0.5], entry: [0, 0.5], points: [[1005, 294], [1005, 822]] });
edge('e14', 'd2', 'c11', { label: 'Ya', color: C.greenDark, exit: [0, 0.5], entry: [0, 0.5], points: [[985, 921], [985, 386]] });
edge('e15', 'd2', 'c12', { label: 'Tidak', color: C.red, exit: [1, 0.5], entry: [1, 0.5], points: [[1385, 921], [1385, 478]] });
edge('e16', 'c12', 'c10', { label: 'coba lagi', dashed: true, exit: [1, 0.5], entry: [1, 0.5], points: [[1355, 478], [1355, 294]] });
edge('e17', 'c11', 'c13', { exit: [1, 0.5], entry: [0, 0.5], points: [[1400, 386], [1400, 206]] });
edge('e18', 'c13', 'c14', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e19', 'c14', 'c15', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e20', 'c15', 'c16', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e21', 'c16', 'c17', { label: 'selesai', exit: [1, 0.5], entry: [0, 0.5], points: [[1815, 474], [1815, 206]] });
edge('e22', 'c17', 'c18', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e23', 'c18', 'c19', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e24', 'c19', 'c20', { exit: [0.5, 1], entry: [0.5, 0] });

// ---------- customer <-> system ----------
edge('e25', 'c3', 's1', { label: 'minta katalog', exit: [0, 0.5], entry: [0, 0.5], points: [[205, 390], [205, 728]] });
edge('e26', 's1', 's2', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e27', 'c8', 's4', { label: 'validasi checkout', exit: [0.5, 1], entry: [0.5, 0] });
edge('e28', 's4', 's5', { label: 'lolos validasi', exit: [1, 0.5], entry: [0, 0.5], points: [[980, 822], [980, 728]] });
edge('e29', 's5', 'c9', { label: 'order pending', exit: [1, 0.5], entry: [1, 0.5], points: [[1365, 728], [1365, 206]] });
edge('e30', 's5', 'a4', { label: 'order baru', dashed: true, exit: [0, 0.5], entry: [1, 0.5], points: [[965, 728], [965, 1090]] });
edge('e31', 'd2', 's7', { label: 'Ya', color: C.greenDark, exit: [0.5, 1], entry: [0, 0.5], points: [[1180, 995], [1415, 995], [1415, 734]] });
edge('e32', 's7', 's8', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e36', 'c15', 's7', { label: 'completed', color: C.greenDark, exit: [1, 0.5], entry: [1, 0.5], points: [[1805, 382], [1805, 778]] });
edge('e37', 'c17', 's9', { label: 'simpan ulasan & favorit', exit: [1, 0.5], entry: [1, 0.5], points: [[2160, 206], [2160, 730]] });
edge('e40', 's6', 'a5', { label: 'notifikasi pembayaran', dashed: true, exit: [1, 0.5], entry: [1, 0.5], points: [[1355, 822], [1355, 1090]] });

// ---------- system <-> admin ----------
edge('e33', 's7', 'a6', { label: 'siap diproses', exit: [1, 0.5], entry: [1, 0.5], points: [[1745, 734], [1745, 1090]] });
edge('e34', 'a6', 'a7', { exit: [0.5, 1], entry: [0.5, 0] });
edge('e35', 'a7', 's8', { label: 'in_delivery', exit: [1, 0.5], entry: [1, 0.5], points: [[1775, 1190], [1775, 834]] });
edge('e38', 'a2', 's1', { label: 'CRUD katalog', dashed: true, exit: [0, 0.5], entry: [0, 0.5], points: [[190, 1166], [190, 728]] });
edge('e39', 'a3', 's4', { label: 'stok & harga', dashed: true, exit: [1, 0.5], entry: [0, 0.5], points: [[560, 1258], [560, 822]] });
edge('e41', 'a9', 'a10', { exit: [0.5, 1], entry: [0.5, 0] });

// ---------- footer ----------
add('legend', 'Garis penuh = alur utama    |    Garis putus-putus = aksi pendukung (CMS, retry, notifikasi).',
  `text;html=1;align=left;verticalAlign=middle;fontSize=9;fontColor=${C.muted};`, 40, 1350, 800, 20);
add('disclaimer', 'Catatan: checkout, pembayaran, dan backend API belum diimplementasikan di repo ini (lihat README). Diagram ini menggambarkan alur bisnis yang dirancang.',
  `text;html=1;align=left;verticalAlign=middle;fontSize=9;fontStyle=2;fontColor=${C.muted};`, 40, 1372, 1500, 20);

// ---------- output ----------
const xml = `<mxfile host="app.diagrams.net" modified="2026-12-02T00:00:00.000Z" agent="DapurRasa diagram generator" version="24.7.17" type="device">
  <diagram id="business-flow" name="1. Business Flow">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2240" pageHeight="1420" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cells.map((c) => '        ' + c).join('\n')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;

fs.writeFileSync(path.join(__dirname, 'dapurrasa-business-flow.drawio'), xml, 'utf8');
console.log('Wrote dapurrasa-business-flow.drawio (' + cells.length + ' cells)');
