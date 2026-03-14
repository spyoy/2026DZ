/**
 * 数据管理模块
 * @module data
 */

/**
 * 数据缓存
 * @type {Object|null}
 */
let cachedData = null;

/**
 * 最后更新时间
 * @type {number}
 */
let lastUpdateTime = 0;

/**
 * 缓存持续时间（10分钟）
 * @type {number}
 */
const CACHE_DURATION = 10 * 60 * 1000;

/**
 * 最大缓存大小（10MB）
 * @type {number}
 */
const MAX_CACHE_SIZE = 10 * 1024 * 1024;

/**
 * 获取全局对象
 * @returns {Object} 全局对象
 */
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

/**
 * 检查缓存大小
 * @param {Object} data 要检查的数据
 * @returns {boolean} 是否在缓存大小限制内
 */
function checkCacheSize(data) {
    try {
        const dataSize = JSON.stringify(data).length;
        return dataSize <= MAX_CACHE_SIZE;
    } catch (error) {
        return false;
    }
}

/**
 * 获取数据（优先使用缓存）
 * @returns {Promise<Object>} 数据对象
 * @async
 */
async function getData() {
    const now = Date.now();
    // 检查缓存是否有效
    if (cachedData && (now - lastUpdateTime) < CACHE_DURATION) {
        return cachedData;
    }
    
    try {
        // 优先使用测试环境中的模拟 electronAPI
        const isDevelopment = typeof process !== 'undefined' && process.env.NODE_ENV === 'development';
        
        // 统一的数据处理函数
        const processData = (data) => {
            // 处理返回null的情况
            if (!data) {
                const defaultData = {
                    records: [],
                    categories: ['收入', '支出'],
                    shops: ['默认店铺'],
                    shopInvestments: {}
                };
                if (checkCacheSize(defaultData)) {
                    cachedData = defaultData;
                    lastUpdateTime = now;
                }
                return defaultData;
            }
            
            // 确保数据结构完整
            const result = {
                records: data.records || [],
                categories: data.categories && data.categories.length > 0 ? data.categories : ['收入', '支出'],
                shops: data.shops || ['默认店铺'],
                shopInvestments: data.shopInvestments || {}
            };
            
            // 检查缓存大小，只有在合理大小时才缓存
            if (checkCacheSize(result)) {
                cachedData = result;
                lastUpdateTime = now;
            }
            return result;
        };
        
        if (typeof global !== 'undefined' && global.window && global.window.electronAPI && typeof global.window.electronAPI.readData === 'function') {
            if (isDevelopment) {
                console.log('使用测试环境中的 Electron API 读取数据');
            }
            const data = await global.window.electronAPI.readData();
            return processData(data);
        } else if (typeof window !== 'undefined' && window.electronAPI && typeof window.electronAPI.readData === 'function') {
            if (isDevelopment) {
                console.log('使用Electron API读取数据');
            }
            const data = await window.electronAPI.readData();
            return processData(data);
        } else {
            // 备用方案：从localStorage读取数据
            if (isDevelopment) {
                console.log('使用localStorage读取数据');
            }
            const storedData = localStorage.getItem('reconciliation_data');
            if (storedData) {
                try {
                    const data = JSON.parse(storedData);
                    return processData(data);
                } catch (parseError) {
                    console.error('解析localStorage数据失败:', parseError);
                    // 解析失败时返回默认数据
                    const defaultData = {
                        records: [],
                        categories: ['收入', '支出'],
                        shops: ['默认店铺'],
                        shopInvestments: {}
                    };
                    return defaultData;
                }
            } else {
                // 返回默认数据
                const defaultData = {
                    records: [],
                    categories: ['收入', '支出'],
                    shops: ['默认店铺'],
                    shopInvestments: {}
                };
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
                shopInvestments: {}
            };
            return defaultData;
        }
}

/**
 * 保存数据
 * @param {Object} data 要保存的数据
 * @returns {Promise<boolean>} 保存是否成功
 * @async
 */
async function saveData(data) {
    try {
        // 只在开发环境打印日志，生产环境关闭
        const isDevelopment = typeof process !== 'undefined' && process.env.NODE_ENV === 'development';
        if (isDevelopment) {
            console.log('保存数据');
        }
        
        // 统一的保存结果处理
        const handleSaveResult = (result) => {
            if (isDevelopment) {
                console.log('保存结果:', result);
            }
            if (result && checkCacheSize(data)) {
                // 更新缓存
                cachedData = data;
                lastUpdateTime = Date.now();
            }
            return result;
        };
        
        // 优先使用测试环境中的模拟 electronAPI，与 getData 函数使用完全相同的条件判断
        if (typeof global !== 'undefined' && global.window && global.window.electronAPI && typeof global.window.electronAPI.saveData === 'function') {
            if (isDevelopment) {
                console.log('使用测试环境中的 Electron API 保存数据');
            }
            const result = await global.window.electronAPI.saveData(data);
            return handleSaveResult(result);
        } else if (typeof window !== 'undefined' && window.electronAPI && typeof window.electronAPI.saveData === 'function') {
            if (isDevelopment) {
                console.log('使用Electron API保存数据');
            }
            const result = await window.electronAPI.saveData(data);
            return handleSaveResult(result);
        } else {
            // 备用方案：保存到localStorage
            if (isDevelopment) {
                console.log('使用localStorage保存数据');
            }
            // 优化：使用 try-catch 避免 JSON.stringify 失败
            try {
                const serializedData = JSON.stringify(data);
                // 检查数据大小
                if (serializedData.length > MAX_CACHE_SIZE) {
                    console.warn('数据大小超过最大缓存限制');
                }
                localStorage.setItem('reconciliation_data', serializedData);
                if (isDevelopment) {
                    console.log('保存成功');
                }
                // 更新缓存
                if (checkCacheSize(data)) {
                    cachedData = data;
                    lastUpdateTime = Date.now();
                }
                return true;
            } catch (jsonError) {
                console.error('JSON序列化失败:', jsonError);
                return false;
            }
        }
    } catch (error) {
        console.error('保存数据失败:', error);
        return false;
    }
}

/**
 * 清除缓存（用于测试）
 */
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

// 仅在 Node.js 环境中导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getData, saveData, clearCache };
}
