// Generates the DapurRasa ERD page (draw.io XML).
const fs = require('fs');
const path = require('path');

const C = {
  ink: '#2C1E16', muted: '#6E5D53', line: '#8C7166',
  terra: '#D35400', terraDark: '#9E3D00', terraLight: '#FFF3EC',
  green: '#27AE60', greenDark: '#1F7A44', greenLight: '#F1FBF5',
  row: '#FFFFFF', fkRow: '#FFF8EE', headerText: '#FFFFFF'
};

const esc = (v) => String(v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cells = [];
const CELL_H = 24;
const HEAD_H = 32;

const tables = [
  {
    id: 'users', name: 'users', x: 70, y: 480, w: 330,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['', 'name', 'VARCHAR(150)'],
      ['UQ', 'email', 'VARCHAR(191)'], ['UQ', 'phone_number', 'VARCHAR(20)'],
      ['', 'password_hash', 'VARCHAR(255)'], ['', 'avatar_url', 'VARCHAR(255)'],
      ['', 'role', 'ENUM (3 roles)'], ['', 'address', 'TEXT'],
      ['', 'city', 'VARCHAR(100)'], ['', 'postal_code', 'VARCHAR(10)'],
      ['', 'email_verified_at', 'TIMESTAMP'], ['', 'created_at', 'TIMESTAMP'],
      ['', 'updated_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'categories', name: 'categories', x: 470, y: 90, w: 300,
    fields: [
      ['PK', 'id', 'INT'], ['', 'name', 'VARCHAR(100)'],
      ['UQ', 'slug', 'VARCHAR(120)'], ['', 'icon_url', 'VARCHAR(255)'],
      ['', 'description', 'TEXT'], ['', 'is_active', 'BOOLEAN'],
      ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'products', name: 'products', x: 870, y: 90, w: 330,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'category_id', 'INT'],
      ['', 'name', 'VARCHAR(200)'], ['UQ', 'slug', 'VARCHAR(220)'],
      ['', 'description', 'TEXT'], ['', 'price', 'DECIMAL(12,2)'],
      ['', 'discount_price', 'DECIMAL(12,2)'], ['', 'is_discount', 'BOOLEAN'],
      ['', 'is_hot', 'BOOLEAN'], ['', 'stock', 'INT'],
      ['', 'unit', 'VARCHAR(50)'], ['', 'image_url', 'VARCHAR(255)'],
      ['', 'rating', 'DECIMAL(2,1)'], ['', 'sold_count', 'INT'],
      ['', 'status', 'ENUM (3 status)'],
      ['', 'created_at', 'TIMESTAMP'], ['', 'updated_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'orders', name: 'orders', x: 470, y: 480, w: 340,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'user_id', 'BIGINT UNSIGNED'],
      ['UQ', 'invoice_number', 'VARCHAR(50)'], ['', 'total_amount', 'DECIMAL(12,2)'],
      ['', 'discount_amount', 'DECIMAL(12,2)'], ['', 'shipping_fee', 'DECIMAL(12,2)'],
      ['', 'grand_total', 'DECIMAL(12,2)'], ['', 'payment_method', 'VARCHAR(50)'],
      ['', 'payment_status', 'ENUM (4 status)'],
      ['', 'order_status', 'ENUM (5 status)'],
      ['', 'shipping_address', 'TEXT'], ['', 'notes', 'TEXT'],
      ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'order_items', name: 'order_items', x: 870, y: 590, w: 300,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'order_id', 'BIGINT UNSIGNED'],
      ['FK', 'product_id', 'BIGINT UNSIGNED'], ['', 'quantity', 'INT'],
      ['', 'unit_price', 'DECIMAL(12,2)'], ['', 'subtotal', 'DECIMAL(12,2)']
    ]
  },
  {
    id: 'promotions', name: 'promotions', x: 1300, y: 90, w: 340,
    fields: [
      ['PK', 'id', 'INT'], ['', 'title', 'VARCHAR(150)'],
      ['UQ', 'code', 'VARCHAR(50)'], ['', 'discount_type', 'ENUM (2 types)'],
      ['', 'discount_val', 'DECIMAL(10,2)'], ['', 'min_order_amount', 'DECIMAL(12,2)'],
      ['', 'max_discount_amount', 'DECIMAL(12,2)'], ['', 'start_at', 'DATETIME'],
      ['', 'end_at', 'DATETIME'], ['', 'is_active', 'BOOLEAN'],
      ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'banners', name: 'banners', x: 1300, y: 430, w: 300,
    fields: [
      ['PK', 'id', 'INT'], ['', 'title', 'VARCHAR(150)'],
      ['', 'image_url', 'VARCHAR(255)'], ['', 'target_url', 'VARCHAR(255)'],
      ['', 'display_order', 'INT'], ['', 'is_active', 'BOOLEAN'],
      ['', 'start_date', 'DATETIME'], ['', 'end_date', 'DATETIME'],
      ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'store_settings', name: 'store_settings', x: 1300, y: 720, w: 300,
    fields: [
      ['PK', 'id', 'INT'], ['UQ', 'key_name', 'VARCHAR(100)'],
      ['', 'value', 'TEXT'], ['', 'updated_at', 'TIMESTAMP']
    ]
  },
  // ---------- recommended extensions ----------
  {
    id: 'user_addresses', name: 'user_addresses', x: 70, y: 1000, w: 330, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'user_id', 'BIGINT UNSIGNED'],
      ['', 'label', 'VARCHAR(50)'], ['', 'recipient_name', 'VARCHAR(150)'],
      ['', 'phone', 'VARCHAR(20)'], ['', 'address', 'TEXT'],
      ['', 'city', 'VARCHAR(100)'], ['', 'postal_code', 'VARCHAR(10)'],
      ['', 'latitude', 'DECIMAL(10,7)'], ['', 'longitude', 'DECIMAL(10,7)'],
      ['', 'is_primary', 'BOOLEAN']
    ]
  },
  {
    id: 'carts', name: 'carts', x: 470, y: 1000, w: 300, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'user_id', 'BIGINT UNSIGNED'],
      ['', 'updated_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'cart_items', name: 'cart_items', x: 470, y: 1140, w: 300, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'cart_id', 'BIGINT UNSIGNED'],
      ['FK', 'product_id', 'BIGINT UNSIGNED'], ['', 'quantity', 'INT'],
      ['', 'unit_price', 'DECIMAL(12,2)'], ['', 'notes', 'TEXT']
    ]
  },
  {
    id: 'payments', name: 'payments', x: 870, y: 1000, w: 300, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'order_id', 'BIGINT UNSIGNED'],
      ['', 'method', 'VARCHAR(50)'], ['', 'provider_ref', 'VARCHAR(100)'],
      ['', 'amount', 'DECIMAL(12,2)'], ['', 'status', 'VARCHAR(30)'],
      ['', 'paid_at', 'DATETIME']
    ]
  },
  {
    id: 'reviews', name: 'reviews', x: 1300, y: 1000, w: 300, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'user_id', 'BIGINT UNSIGNED'],
      ['FK', 'product_id', 'BIGINT UNSIGNED'], ['FK', 'order_id', 'BIGINT UNSIGNED'],
      ['', 'rating', 'TINYINT'], ['', 'comment', 'TEXT'], ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'promotion_redemptions', name: 'promotion_redemptions', x: 1700, y: 1000, w: 320, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'promotion_id', 'INT'],
      ['FK', 'user_id', 'BIGINT UNSIGNED'], ['FK', 'order_id', 'BIGINT UNSIGNED'],
      ['', 'discount_amount', 'DECIMAL(12,2)'], ['', 'redeemed_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'order_status_histories', name: 'order_status_histories', x: 870, y: 1240, w: 300, ext: true,
    fields: [
      ['PK', 'id', 'BIGINT UNSIGNED'], ['FK', 'order_id', 'BIGINT UNSIGNED'],
      ['', 'status', 'VARCHAR(30)'], ['FK', 'changed_by', 'BIGINT UNSIGNED'],
      ['', 'notes', 'TEXT'], ['', 'created_at', 'TIMESTAMP']
    ]
  },
  {
    id: 'favorites', name: 'favorites', x: 1300, y: 1240, w: 300, ext: true,
    fields: [
      ['PK,FK', 'user_id', 'BIGINT UNSIGNED'], ['PK,FK', 'product_id', 'BIGINT UNSIGNED'],
      ['', 'created_at', 'TIMESTAMP']
    ]
  }
];

const tableHeight = (t) => HEAD_H + t.fields.length * CELL_H;

function addTable(t) {
  const h = tableHeight(t);
  const headerFill = t.ext ? C.green : C.terra;
  const stroke = t.ext ? C.greenDark : C.terraDark;
  const dashed = t.ext ? 'dashed=1;' : '';
  cells.push(
    `<mxCell id="${t.id}" value="${esc(t.name)}" style="shape=table;startSize=${HEAD_H};container=1;collapsible=0;childLayout=tableLayout;fixedRows=1;rowLines=1;fontStyle=1;align=center;resizeLast=1;fillColor=${headerFill};strokeColor=${stroke};strokeWidth=1.6;fontColor=${C.headerText};fontSize=12;${dashed}" vertex="1" parent="1">` +
    `<mxGeometry x="${t.x}" y="${t.y}" width="${t.w}" height="${h}" as="geometry"/></mxCell>`
  );
  t.fields.forEach(([key, field, type], i) => {
    const rowId = `${t.id}_r${i}`;
    const isKey = key.includes('PK');
    const isFk = key.includes('FK');
    const rowFill = isFk ? C.fkRow : C.row;
    cells.push(
      `<mxCell id="${rowId}" value="" style="shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;fillColor=${rowFill};collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;top=0;left=0;right=0;bottom=0;" vertex="1" parent="${t.id}">` +
      `<mxGeometry y="${HEAD_H + i * CELL_H}" width="${t.w}" height="${CELL_H}" as="geometry"/></mxCell>`
    );
    const keyW = 36, fieldW = 148, typeW = t.w - keyW - fieldW;
    const base = `shape=partialRectangle;connectable=0;fillColor=${rowFill};top=0;left=0;bottom=1;overflow=hidden;`;
    cells.push(
      `<mxCell id="${rowId}_k" value="${esc(key)}" style="${base}right=1;align=center;spacingLeft=0;fontSize=8;fontStyle=1;fontColor=${isFk ? C.greenDark : C.terraDark};" vertex="1" parent="${rowId}">` +
      `<mxGeometry width="${keyW}" height="${CELL_H}" as="geometry"/></mxCell>`
    );
    cells.push(
      `<mxCell id="${rowId}_f" value="${esc(field)}" style="${base}right=1;align=left;spacingLeft=6;fontSize=10;fontStyle=${isKey ? 1 : 0};fontColor=${C.ink};" vertex="1" parent="${rowId}">` +
      `<mxGeometry x="${keyW}" width="${fieldW}" height="${CELL_H}" as="geometry"/></mxCell>`
    );
    cells.push(
      `<mxCell id="${rowId}_t" value="${esc(type)}" style="${base}right=0;align=left;spacingLeft=4;fontSize=8.5;fontColor=${C.muted};" vertex="1" parent="${rowId}">` +
      `<mxGeometry x="${keyW + fieldW}" width="${typeW}" height="${CELL_H}" as="geometry"/></mxCell>`
    );
  });
}

// background must be drawn before the tables so it never hides them
cells.push(
  `<mxCell id="ext-bg" value="" style="rounded=1;whiteSpace=wrap;html=1;fillColor=${C.greenLight};strokeColor=${C.green};strokeWidth=1.4;dashed=1;arcSize=3;" vertex="1" parent="1"><mxGeometry x="40" y="930" width="2010" height="570" as="geometry"/></mxCell>`
);
tables.forEach(addTable);

// ---------- relationship helper ----------
const rel = (id, source, target, opts = {}) => {
  const st = [
    `edgeStyle=${opts.ortho ? 'orthogonalEdgeStyle' : 'entityRelationEdgeStyle'}`,
    'rounded=1', 'html=1',
    'startArrow=ERmandOne', 'startFill=0', 'endArrow=ERmany', 'endFill=0',
    `strokeColor=${opts.color || C.line}`, `strokeWidth=${opts.width || 1.5}`,
    `dashed=${opts.dashed ? 1 : 0}`, 'fontSize=9', `fontColor=${C.muted}`,
    'labelBackgroundColor=#FFFFFF'
  ];
  if (opts.ortho) st.push('orthogonalLoop=1', 'jettySize=auto');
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

// core relationships (row-level ports keep the lines on the right columns)
rel('r-users-orders', 'users_r0', 'orders_r1');
rel('r-categories-products', 'categories_r0', 'products_r1');
rel('r-products-order_items', 'products_r0', 'order_items_r2');
rel('r-orders-order_items', 'orders_r0', 'order_items_r1');

// extension relationships (dashed green, orthogonal routing)
const ext = { dashed: true, color: C.green, ortho: true };
rel('r-users-addresses', 'users', 'user_addresses', { ...ext, exit: [0.5, 1], entry: [0.5, 0] });
rel('r-users-carts', 'users', 'carts', { ...ext, exit: [0.8, 1], entry: [0.5, 0], points: [[334, 900], [620, 900]] });
rel('r-carts-items', 'carts', 'cart_items', { ...ext, exit: [0.5, 1], entry: [0.5, 0] });
rel('r-products-cart_items', 'products', 'cart_items', { ...ext, exit: [1, 0.6], entry: [1, 0.5], points: [[1265, 354], [1265, 1218]] });
rel('r-orders-payments', 'orders', 'payments', { ...ext, exit: [0.5, 1], entry: [0.5, 0], points: [[640, 950], [1020, 950]] });
rel('r-orders-status', 'orders', 'order_status_histories', { ...ext, exit: [1, 0.5], entry: [0, 0.5], points: [[845, 680], [845, 1328]] });
rel('r-users-reviews', 'users', 'reviews', { ...ext, exit: [1, 0.5], entry: [0.5, 0], points: [[435, 885], [1450, 885]] });
rel('r-products-reviews', 'products', 'reviews', { ...ext, exit: [1, 0.35], entry: [0, 0.5], points: [[1235, 244], [1235, 1090]] });
rel('r-users-favorites', 'users', 'favorites', { ...ext, exit: [1, 0.7], entry: [1, 0.5], points: [[455, 721], [455, 915], [1650, 915], [1650, 1292]] });
rel('r-products-favorites', 'products', 'favorites', { ...ext, exit: [1, 0.45], entry: [1, 0.5], points: [[1250, 288], [1250, 405], [1640, 405], [1640, 1292]] });
rel('r-promo-redemptions', 'promotions', 'promotion_redemptions', { ...ext, exit: [1, 0.5], entry: [0, 0.5], points: [[1675, 238], [1675, 1088]] });

// ---------- labels / notes ----------
cells.push(
  `<mxCell id="title" value="ERD DapurRasa — E-Commerce &amp; CMS" style="text;html=1;align=left;verticalAlign=middle;fontSize=20;fontStyle=1;fontColor=${C.ink};" vertex="1" parent="1"><mxGeometry x="40" y="14" width="900" height="32" as="geometry"/></mxCell>`
);
cells.push(
  `<mxCell id="subtitle" value="Skema inti dari skema_database_mysql_dapurrasa.md + tabel rekomendasi yang diturunkan dari fitur UI" style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=${C.muted};" vertex="1" parent="1"><mxGeometry x="40" y="46" width="1000" height="20" as="geometry"/></mxCell>`
);
const legendText = '<b>PK</b> Primary Key &nbsp;&nbsp; <b style="color:#1F7A44">FK</b> Foreign Key &nbsp;&nbsp; <b>UQ</b> Unique &nbsp;&nbsp; <span style="color:#27AE60">- - -</span> relasi tabel rekomendasi';
cells.push(
  `<mxCell id="legend" value="${esc(legendText)}" style="text;html=1;align=right;verticalAlign=middle;fontSize=10;fontColor=${C.muted};" vertex="1" parent="1"><mxGeometry x="1080" y="20" width="700" height="40" as="geometry"/></mxCell>`
);
cells.push(
  `<mxCell id="core-label" value="SKEMA INTI" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=1;fontColor=${C.terraDark};" vertex="1" parent="1"><mxGeometry x="70" y="62" width="200" height="20" as="geometry"/></mxCell>`
);
const extLabelText = '<b>REKOMENDASI TABEL TAMBAHAN</b> &nbsp;—&nbsp; diturunkan dari fitur UI (alamat, keranjang, pembayaran, ulasan, favorit, voucher); belum ada di skema MySQL saat ini';
cells.push(
  `<mxCell id="ext-label" value="${esc(extLabelText)}" style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=${C.greenDark};" vertex="1" parent="1"><mxGeometry x="60" y="1464" width="1400" height="24" as="geometry"/></mxCell>`
);
cells.push(
  `<mxCell id="note-promo" value="Promo dipakai saat checkout lewat kode voucher. Skema inti belum menyimpan relasi promo→order; nilai diskon disalin ke orders.discount_amount." style="text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;fontSize=9;fontStyle=2;fontColor=${C.muted};" vertex="1" parent="1"><mxGeometry x="1300" y="866" width="340" height="50" as="geometry"/></mxCell>`
);
cells.push(
  `<mxCell id="note-ext" value="Tabel lain yang mungkin dibutuhkan: notifications, wallets &amp; wallet_transactions, product_images, stores, admin_activity_logs." style="text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;fontSize=9;fontStyle=2;fontColor=${C.muted};" vertex="1" parent="1"><mxGeometry x="1700" y="1224" width="320" height="90" as="geometry"/></mxCell>`
);

// ---------- output ----------
const xml = `<mxfile host="app.diagrams.net" modified="2026-12-02T00:00:00.000Z" agent="DapurRasa diagram generator" version="24.7.17" type="device">
  <diagram id="erd" name="2. ERD">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2100" pageHeight="1560" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cells.map((c) => '        ' + c).join('\n')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;

fs.writeFileSync(path.join(__dirname, 'dapurrasa-erd.drawio'), xml, 'utf8');
console.log('Wrote dapurrasa-erd.drawio (' + cells.length + ' cells)');
