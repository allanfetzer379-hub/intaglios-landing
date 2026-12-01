(() => {
  'use strict';
  const amount = 1380;
  window.LANDING_CONFIG = Object.freeze({
    productName: '龍陽丸',
    productSku: 'nk-long-yang-wan',
    productText: '龍陽丸',
    pixelProduct: 'lyw',
    amount,
    currency: 'TWD',
    newPrice: new Intl.NumberFormat('en-US').format(amount) + ' TWD',
    orderUrl: './order.html',
    orderCountdownMinutes: 15,
    countdownMinutes: 48,
    exitPopup: true,
    passEntryParameters: true,
  });
})();
