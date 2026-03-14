// 测试charts.js模块
const { updateCharts } = require('../src/charts.js');

// 模拟DOM和Chart
const mockCanvas = {
  getContext: jest.fn().mockReturnValue({})
};

const mockChart = {
  data: {},
  options: {},
  update: jest.fn(),
  destroy: jest.fn()
};

const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.prototype.observe = jest.fn();
mockIntersectionObserver.prototype.unobserve = jest.fn();
mockIntersectionObserver.prototype.disconnect = jest.fn();

// 模拟全局对象
global.document = {
  getElementById: jest.fn(id => {
    if (id.includes('chart')) {
      return mockCanvas;
    }
    return null;
  }),
  body: {
    classList: {
      contains: jest.fn().mockReturnValue(false)
    }
  }
};

global.Chart = jest.fn(() => mockChart);
global.IntersectionObserver = mockIntersectionObserver;
global.requestAnimationFrame = jest.fn(callback => callback());

describe('charts.js', () => {
  beforeEach(() => {
    // 重置mock
    jest.clearAllMocks();
  });

  describe('updateCharts', () => {
    test('应该更新所有图表', async () => {
      const testData = {
        records: [{ id: 1, amount: 100, category: '收入', shop: '店铺1', date: '2026-03-01' }],
        categories: ['收入', '支出'],
        shops: ['店铺1'],
        shopInvestments: {}
      };

      await updateCharts(testData);

      // 验证requestAnimationFrame被调用
      expect(global.requestAnimationFrame).toHaveBeenCalled();
    });
  });
});
