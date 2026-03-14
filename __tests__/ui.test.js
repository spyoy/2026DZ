// 测试ui.js模块
const { initTheme, updateUI } = require('../src/ui.js');

// 模拟DOM
global.document = {
  getElementById: jest.fn(id => {
    switch (id) {
      case 'theme-toggle':
        return {
          innerHTML: '',
          addEventListener: jest.fn()
        };
      case 'filter-category':
        return {
          value: '',
          innerHTML: '',
          appendChild: jest.fn(),
          options: []
        };
      case 'income-category':
      case 'expense-category':
      case 'filter-shop':
      case 'shop-buttons':
      case 'shop-list':
      case 'shop-cards':
      case 'dashboard-shop':
      case 'dashboard-period':
      case 'dashboard-income':
      case 'dashboard-expense':
      case 'dashboard-balance':
      case 'dashboard-shop-count':
      case 'dashboard-recent-records':
      case 'dashboard-insights':
      case 'report-shop':
      case 'report-category':
      case 'records-table':
      case 'total-income':
      case 'total-expense':
      case 'net-balance':
      case 'table-view-btn':
      case 'calendar-view-btn':
      case 'table-view':
      case 'calendar-view':
      case 'prev-month':
      case 'next-month':
      case 'calendar-container':
      case 'current-month':
      case 'investment-shop-select':
      case 'investors-table':
      case 'dividend-records-table':
      case 'recovered-total':
      case 'remaining-funds':
      case 'profit-amount':
      case 'roi':
      case 'annualized-return':
      case 'profit-growth-rate':
      case 'expected-recovery-time':
      case 'investor-dashboard-shop-select':
      case 'investor-total-investment':
      case 'investor-recovered-total':
      case 'investor-total-profit':
      case 'investor-roi':
      case 'investor-annualized-return':
      case 'investor-profit-growth-rate':
      case 'investor-expected-recovery-time':
      case 'investor-details-table':
        return {
          innerHTML: '',
          appendChild: jest.fn(),
          addEventListener: jest.fn(),
          style: {},
          value: '',
          className: '',
          querySelector: jest.fn(),
          querySelectorAll: jest.fn(),
          textContent: ''
        };
      default:
        return null;
    }
  }),
  querySelector: jest.fn(),
  querySelectorAll: jest.fn(),
  createElement: jest.fn(() => ({
    innerHTML: '',
    appendChild: jest.fn(),
    addEventListener: jest.fn(),
    style: {},
    value: '',
    className: '',
    textContent: ''
  }))
};

global.document.querySelectorAll = jest.fn(() => [{
  className: '',
  style: {},
  textContent: ''
}]);

global.document.querySelector = jest.fn(() => ({
  innerHTML: '',
  appendChild: jest.fn()
}));

// 模拟localStorage
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn()
};

// 模拟window
global.window = {
  updateCharts: jest.fn(),
  validateForm: jest.fn(),
  app: {
    data: {}
  }
};

describe('ui.js', () => {
  beforeEach(() => {
    // 重置mock
    jest.clearAllMocks();
  });

  describe('initTheme', () => {
    test('应该初始化主题设置', () => {
      initTheme();
      // 验证DOM操作
      expect(global.document.getElementById).toHaveBeenCalledWith('theme-toggle');
    });
  });

  describe('updateUI', () => {
    test('应该更新UI界面', () => {
      const testData = {
        records: [{ id: 1, amount: 100, category: '收入', shop: '店铺1', date: '2026-03-01' }],
        categories: ['收入', '支出'],
        shops: ['店铺1'],
        shopInvestments: {}
      };

      updateUI(testData);
      // 验证各种UI更新函数被调用
      expect(global.document.getElementById).toHaveBeenCalled();
    });
  });
});
