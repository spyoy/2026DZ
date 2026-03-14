// 数据管理

// 数据缓存
let cachedData = null;
let lastUpdateTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 获取全局对象
const getGlobal = () => {
    if (typeof window !== 'undefined') {
        return window;
    } else if (typeof global !== 'undefined') {
        // 在测试环境中，electronAPI 可能在 global.window 中
        if (global.window && global.window.electronAPI) {
            return global.window;
        }
        return global;
    }
    return {};
};

// 获取数据（优先使用缓存）
async function getData() {
    const now = Date.now();
    if (cachedData && (now - lastUpdateTime) < CACHE_DURATION) {
        return cachedData;
    }
    
    try {
        // 优先使用测试环境中的模拟 electronAPI
        if (typeof global !== 'undefined' && global.window && global.window.electronAPI && typeof global.window.electronAPI.readData === 'function') {
            console.log('使用测试环境中的 Electron API 读取数据');
            const data = await global.window.electronAPI.readData();
            
            // 处理返回null的情况
            if (!data) {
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
            
            // 确保数据结构完整
            const result = {
                records: data.records || [],
                categories: data.categories && data.categories.length > 0 ? data.categories : ['收入', '支出'],
                shops: data.shops || ['默认店铺'],
                budgets: data.budgets || []
            };
            
            cachedData = result;
            lastUpdateTime = now;
            return result;
        } else if (typeof window !== 'undefined' && window.electronAPI && typeof window.electronAPI.readData === 'function') {
            console.log('使用Electron API读取数据');
            const data = await window.electronAPI.readData();
            
            // 处理返回null的情况
            if (!data) {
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
            
            // 确保数据结构完整
            const result = {
                records: data.records || [],
                categories: data.categories && data.categories.length > 0 ? data.categories : ['收入', '支出'],
                shops: data.shops || ['默认店铺'],
                budgets: data.budgets || []
            };
            
            cachedData = result;
            lastUpdateTime = now;
            return result;
        } else {
            // 备用方案：从localStorage读取数据
            console.log('使用localStorage读取数据');
            const storedData = localStorage.getItem('reconciliation_data');
            if (storedData) {
                const data = JSON.parse(storedData);
                // 确保数据结构完整
                const result = {
                    records: data.records || [],
                    categories: data.categories && data.categories.length > 0 ? data.categories : ['收入', '支出'],
                    shops: data.shops || ['默认店铺'],
                    budgets: data.budgets || []
                };
                
                cachedData = result;
                lastUpdateTime = now;
                return result;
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
        // 发生错误时返回默认数据，不使用缓存以确保测试一致性
        const defaultData = {
            records: [],
            categories: ['收入', '支出'],
            shops: ['默认店铺'],
            budgets: []
        };
        return defaultData;
    }
}

// 保存数据
async function saveData(data) {
    try {
        console.log('保存数据:', data);
        // 优先使用测试环境中的模拟 electronAPI，与 getData 函数使用完全相同的条件判断
        if (typeof global !== 'undefined' && global.window && global.window.electronAPI && typeof global.window.electronAPI.saveData === 'function') {
            console.log('使用测试环境中的 Electron API 保存数据');
            const result = await global.window.electronAPI.saveData(data);
            console.log('保存结果:', result);
            if (result) {
                // 更新缓存
                cachedData = data;
                lastUpdateTime = Date.now();
            }
            return result;
        } else if (typeof window !== 'undefined' && window.electronAPI && typeof window.electronAPI.saveData === 'function') {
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

// 清除缓存（用于测试）
function clearCache() {
    cachedData = null;
    lastUpdateTime = 0;
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.dataModule = window.dataModule || {};
    window.dataModule.getData = getData;
    window.dataModule.saveData = saveData;
    window.dataModule.clearCache = clearCache;
}

// 导出函数
module.exports = { getData, saveData, clearCache };
