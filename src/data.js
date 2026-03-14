// 数据管理

// 数据缓存
let cachedData = null;
let lastUpdateTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 获取数据（优先使用缓存）
async function getData() {
    const now = Date.now();
    if (cachedData && (now - lastUpdateTime) < CACHE_DURATION) {
        return cachedData;
    }
    
    try {
        if (window.electronAPI && window.electronAPI.readData) {
            console.log('使用Electron API读取数据');
            const data = await window.electronAPI.readData();
            // 确保数据结构完整
            if (!data.shops) {
                data.shops = ['默认店铺'];
            }
            if (!data.categories || data.categories.length === 0) {
                data.categories = ['收入', '支出'];
            }
            if (!data.budgets) {
                data.budgets = [];
            }
            
            cachedData = data;
            lastUpdateTime = now;
            return data;
        } else {
            // 备用方案：从localStorage读取数据
            console.log('使用localStorage读取数据');
            const storedData = localStorage.getItem('reconciliation_data');
            if (storedData) {
                const data = JSON.parse(storedData);
                // 确保数据结构完整
                if (!data.shops) {
                    data.shops = ['默认店铺'];
                }
                if (!data.categories || data.categories.length === 0) {
                    data.categories = ['收入', '支出'];
                }
                if (!data.budgets) {
                    data.budgets = [];
                }
                
                cachedData = data;
                lastUpdateTime = now;
                return data;
            } else {
                // 返回默认数据
                const defaultData = {
                    records: [],
                    categories: ['收入', '支出'],
                    shops: ['默认店铺'],
                    budgets: []
                };
                cachedData = defaultData;
                lastUpdateTime = now;
                return defaultData;
            }
        }
    } catch (error) {
        console.error('获取数据失败:', error);
        // 发生错误时返回缓存数据或默认数据
        if (cachedData) {
            return cachedData;
        } else {
            const defaultData = {
                records: [],
                categories: ['收入', '支出'],
                shops: ['默认店铺'],
                budgets: []
            };
            return defaultData;
        }
    }
}

// 保存数据
async function saveData(data) {
    try {
        console.log('保存数据:', data);
        if (window.electronAPI && window.electronAPI.saveData) {
            console.log('使用Electron API保存数据');
            const result = await window.electronAPI.saveData(data);
            console.log('保存结果:', result);
            if (result) {
                // 更新缓存
                cachedData = data;
                lastUpdateTime = Date.now();
            }
            return result;
        } else {
            // 备用方案：保存到localStorage
            console.log('使用localStorage保存数据');
            localStorage.setItem('reconciliation_data', JSON.stringify(data));
            console.log('保存成功');
            // 更新缓存
            cachedData = data;
            lastUpdateTime = Date.now();
            return true;
        }
    } catch (error) {
        console.error('保存数据失败:', error);
        return false;
    }
}

// 导出函数
export { getData, saveData };
