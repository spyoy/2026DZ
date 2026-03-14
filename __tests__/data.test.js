// 测试data.js模块
const { getData, saveData, clearCache } = require('../src/data.js');

// 模拟localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => store[key] = value.toString()),
    clear: jest.fn(() => store = {})
  };
})();
global.localStorage = localStorageMock;

// 模拟window
const electronAPIMock = {
  readData: jest.fn(),
  saveData: jest.fn()
};
global.window = {
  electronAPI: electronAPIMock
};

describe('data.js', () => {
  beforeEach(() => {
    // 重置mock
    jest.clearAllMocks();
    // 重新设置electronAPI
    global.window.electronAPI = electronAPIMock;
    // 清除localStorage
    localStorage.clear();
    // 清除缓存
    clearCache();
  });

  describe('getData', () => {
    test('应该返回默认数据当没有缓存和存储数据时', async () => {
      // 模拟electronAPI.readData返回null
      electronAPIMock.readData.mockResolvedValue(null);
      
      const result = await getData();
      
      expect(result).toEqual({
        records: [],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      });
    });

    test('应该从localStorage读取数据当electronAPI不可用时', async () => {
      // 模拟electronAPI为undefined
      delete global.window.electronAPI;
      
      // 设置localStorage数据
      const testData = {
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出', '投资'],
        shops: ['店铺1', '店铺2'],
        shopInvestments: {}
      };
      localStorage.setItem('reconciliation_data', JSON.stringify(testData));
      
      const result = await getData();
      
      expect(result).toEqual(testData);
    });

    test('应该处理数据结构不完整的情况', async () => {
      // 模拟electronAPI返回不完整的数据
      const incompleteData = {
        records: [{ id: 1, amount: 100 }]
        // 缺少categories, shops, shopInvestments
      };
      electronAPIMock.readData.mockResolvedValue(incompleteData);
      
      const result = await getData();
      
      expect(result).toEqual({
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      });
    });

    test('应该在发生错误时返回默认数据', async () => {
      // 模拟electronAPI.readData抛出错误
      electronAPIMock.readData.mockRejectedValue(new Error('读取失败'));
      
      const result = await getData();
      
      expect(result).toEqual({
        records: [],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      });
    });
  });

  describe('saveData', () => {
    test('应该使用electronAPI保存数据', async () => {
      const testData = {
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      };
      
      // 模拟electronAPI.saveData返回true
      electronAPIMock.saveData.mockResolvedValue(true);
      
      const result = await saveData(testData);
      
      expect(result).toBe(true);
      expect(electronAPIMock.saveData).toHaveBeenCalledWith(testData);
    });

    test('应该使用localStorage保存数据当electronAPI不可用时', async () => {
      // 模拟electronAPI为undefined
      delete global.window.electronAPI;
      
      const testData = {
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      };
      
      const result = await saveData(testData);
      
      expect(result).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith('reconciliation_data', JSON.stringify(testData));
    });

    test('应该在发生错误时返回false', async () => {
      const testData = {
        records: [{ id: 1, amount: 100 }],
        categories: ['收入', '支出'],
        shops: ['默认店铺'],
        shopInvestments: {}
      };
      
      // 模拟electronAPI.saveData抛出错误
      electronAPIMock.saveData.mockRejectedValue(new Error('保存失败'));
      
      const result = await saveData(testData);
      
      expect(result).toBe(false);
    });
  });
});