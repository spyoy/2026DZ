// 测试app.js模块
const { init, data, handleSaveData } = require('../src/app.js');

// 模拟依赖
jest.mock('../src/data.js', () => ({
  getData: jest.fn(),
  saveData: jest.fn()
}));

jest.mock('../src/ui.js', () => ({
  updateUI: jest.fn(),
  initTheme: jest.fn()
}));

jest.mock('../src/charts.js', () => ({
  updateCharts: jest.fn()
}));

const { getData, saveData } = require('../src/data.js');
const { updateUI, initTheme } = require('../src/ui.js');
const { updateCharts } = require('../src/charts.js');

describe('app.js', () => {
  beforeEach(() => {
    // 重置mock
    jest.clearAllMocks();
  });

  describe('init', () => {
    test('应该初始化应用并加载数据', async () => {
      // 模拟getData返回测试数据
      const testData = {
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      };
      getData.mockResolvedValue(testData);
      
      // 运行初始化函数
      await init();
      
      // 等待setTimeout执行
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // 验证updateUI被调用了两次（一次使用默认数据，一次使用实际数据）
      expect(updateUI).toHaveBeenCalledTimes(2);
      
      // 验证第一次调用使用默认数据
      expect(updateUI).toHaveBeenNthCalledWith(1, {
        records: [],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      });
      
      // 验证第二次调用使用实际数据
      expect(updateUI).toHaveBeenNthCalledWith(2, testData);
      
      // 验证updateCharts被调用
      expect(updateCharts).toHaveBeenCalledWith(testData);
    });

    test('应该在数据加载失败时使用默认数据', async () => {
      // 模拟getData抛出错误
      getData.mockRejectedValue(new Error('加载失败'));
      
      // 运行初始化函数
      await init();
      
      // 等待setTimeout执行
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // 验证updateUI被调用
      expect(updateUI).toHaveBeenCalled();
    });
  });

  describe('handleSaveData', () => {
    test('应该调用saveData保存数据', async () => {
      // 模拟saveData返回true
      saveData.mockResolvedValue(true);
      
      // 运行handleSaveData函数
      const result = await handleSaveData();
      
      // 验证saveData被调用
      expect(saveData).toHaveBeenCalledWith(data);
      // 验证返回值
      expect(result).toBe(true);
    });
  });
});