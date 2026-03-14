// 应用主逻辑
const { getData, saveData } = require('./data.js');
const { updateUI, initTheme } = require('./ui.js');
const { updateCharts } = require('./charts.js');

// 全局数据
let data = {
    records: [],
    categories: ['收入', '支出'],
    shops: ['默认店铺'],
    budgets: []
};

// 初始化
async function init() {
    try {
        console.log('开始初始化');
        
        // 先使用默认数据快速显示UI
        data = {
            records: [],
            categories: ['收入', '支出'],
            shops: ['默认店铺'],
            budgets: []
        };
        
        // 立即更新UI，确保快速显示
        updateUI(data);
        
        // 然后异步加载实际数据
        setTimeout(async () => {
            try {
                data = await getData();
                // 再次更新UI，显示实际数据
                updateUI(data);
                updateCharts(data);
            } catch (error) {
                console.error('数据加载错误:', error);
            }
        }, 500);
        
    } catch (error) {
        console.error('初始化错误:', error);
        // 发生错误时，使用默认数据
        data = {
            records: [],
            categories: ['收入', '支出'],
            shops: ['默认店铺'],
            budgets: []
        };
        updateUI(data);
    }
}

// 保存数据
async function handleSaveData() {
    return await saveData(data);
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.app = window.app || {};
    window.app.init = init;
    window.app.data = data;
    window.app.handleSaveData = handleSaveData;
}

// 导出函数
module.exports = { init, data, handleSaveData };
