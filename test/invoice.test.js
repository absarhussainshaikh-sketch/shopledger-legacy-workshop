var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function calculate(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    pricing: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 uses explicit 5% and 12% GST rates without a coupon', function () {
  var order = {
    id: 1001,
    coupon: '',
    items: [
      { id: 2, name: 'Unpolished Toor Dal 1kg', hsn: '0713', gstRate: 5, price: 165, qty: 2 },
      { id: 7, name: 'Pasteurized Table Butter 500g', hsn: '0405', gstRate: 12, price: 260, qty: 1 }
    ]
  };
  var result = calculate(order);

  assert.deepEqual(result.invoice, {
    subtotal: 590,
    discount: 0,
    tax: 47.7,
    cgst: 23.85,
    sgst: 23.85,
    total: 637.7,
    rows: [
      { name: 'Unpolished Toor Dal 1kg', sku: '-', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 },
      { name: 'Pasteurized Table Butter 500g', sku: '-', hsn: '0405', qty: 1, price: 260, gstPercent: 12, line: 260, lineTax: 31.2 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 590, discount: 0, taxable: 590, tax: 47.7, cgst: 23.85, sgst: 23.85, total: 637.7,
    lines: [
      { id: 2, name: 'Unpolished Toor Dal 1kg', hsn: '0713', gstPercent: 5, gross: 330, discount: 0, taxable: 330, tax: 16.5, net: 346.5 },
      { id: 7, name: 'Pasteurized Table Butter 500g', hsn: '0405', gstPercent: 12, gross: 260, discount: 0, taxable: 260, tax: 31.2, net: 291.2 }
    ]
  });
});

test('CURRENT BEHAVIOUR: #1002 matches checkout GST after SAVE10', function () {
  var order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', hsn: '1006', gstRate: 5, price: 640, qty: 1 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', gstRate: 5, price: 190, qty: 2 }
    ]
  };
  var result = calculate(order);

  assert.equal(result.invoice.subtotal, 1020);
  assert.equal(result.invoice.tax, 45.9);
  assert.equal(result.invoice.discount, 102);
  assert.equal(result.invoice.cgst, 22.95);
  assert.equal(result.invoice.sgst, 22.95);
  assert.equal(result.invoice.total, 963.9);
  assert.deepEqual(result.pricing, {
    subtotal: 1020, discount: 102, taxable: 918, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
    lines: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', hsn: '1006', gstPercent: 5, gross: 640, discount: 64, taxable: 576, tax: 28.8, net: 604.8 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', gstPercent: 5, gross: 380, discount: 38, taxable: 342, tax: 17.1, net: 359.1 }
    ]
  });
});

test('CURRENT BEHAVIOUR: #1004 matches checkout capped SAVE10 discount', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', gstRate: 5, price: 1120, qty: 2 }
    ]
  };
  var result = calculate(order);

  assert.equal(result.invoice.subtotal, 2240);
  assert.equal(result.invoice.tax, 104.5);
  assert.equal(result.invoice.discount, 150);
  assert.equal(result.invoice.cgst, 52.25);
  assert.equal(result.invoice.sgst, 52.25);
  assert.equal(result.invoice.total, 2194.5);
  assert.deepEqual(result.pricing, {
    subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
    lines: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', gstPercent: 5, gross: 2240, discount: 150, taxable: 2090, tax: 104.5, net: 2194.5 }
    ]
  });
});

test('CURRENT BEHAVIOUR: #1008 has matching 18% invoice and checkout totals without a coupon', function () {
  var order = {
    id: 1008,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', hsn: '0902', gstRate: 18, price: 140, qty: 1 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', gstRate: 18, price: 180, qty: 2 }
    ]
  };
  var result = calculate(order);

  assert.deepEqual(result.invoice, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 500, discount: 0, taxable: 500, tax: 90, cgst: 45, sgst: 45, total: 590,
    lines: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', hsn: '0902', gstPercent: 18, gross: 140, discount: 0, taxable: 140, tax: 25.2, net: 165.2 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', gstPercent: 18, gross: 360, discount: 0, taxable: 360, tax: 64.8, net: 424.8 }
    ]
  });
});

test('invoice matches checkout for HSN GST and capped SAVE10 discount', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 }
    ]
  };
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var result = invoice.computeInvoiceFigures(order);

  assert.equal(result.subtotal, checkout.subtotal);
  assert.equal(result.discount, checkout.discount);
  assert.equal(result.tax, checkout.tax);
  assert.equal(result.cgst, checkout.cgst);
  assert.equal(result.sgst, checkout.sgst);
  assert.equal(result.total, checkout.total);
  assert.equal(result.rows[0].gstPercent, checkout.lines[0].gstPercent);
  assert.equal(result.rows[0].lineTax, checkout.lines[0].tax);
});
