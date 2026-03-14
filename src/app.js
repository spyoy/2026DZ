/**
 * 应用主逻辑模块
 * @module app
 */

// 避免声明与全局变量同名的局部变量，直接使用全局对象的方法
const appGetData = typeof require !== 'undefined' ? require('./data.js').getData : (window.dataModule ? window.dataModule.getData : () => Promise.resolve({ records: [], categories: ['收入', '支出'], shops: ['默认店铺'], budgets: [] }));
const appSaveData = typeof require !== 'undefined' ? require('./data.js').saveData : (window.dataModule ? window.dataModule.saveData : () => Promise.resolve(true));
// 动态获取updateUI函数，确保使用最新的实现
const getAppUpdateUI = () => typeof require !== 'undefined' ? require('./ui.js').updateUI : (window.ui ? window.ui.updateUI : () => {});
const appInitTheme = typeof require !== 'undefined' ? require('./ui.js').initTheme : (window.ui ? window.ui.initTheme : () => {});
const appUpdateCharts = typeof require !== 'undefined' ? require('./charts.js').updateCharts : (window.charts ? window.charts.updateCharts : () => {});

/**
 * 全局数据
 * @type {Object}
 */
let data = {
    records: [],
    categories: ['收入', '支出'],
    shops: ['默认店铺'],
    shopInvestments: {} // 每个店铺的投资管理数据
};

/**
 * 初始化应用
 * @returns {Promise<void>}
 * @async
 */
async function init() {
    try {
        console.log('开始初始化');
        
        // 先使用默认数据快速显示UI
        data = {
            records: [],
            categories: ['收入', '支出'],
            shops: ['默认店铺'],
            shopInvestments: {}
        };
        
        // 立即更新UI，确保快速显示
        getAppUpdateUI()(data);
        
        // 初始化OCR功能
        if (typeof window !== 'undefined') {
            initOCR();
            initSmartSuggestions();
        }
        
        // 然后异步加载实际数据
        setTimeout(async () => {
            try {
                // 清除缓存，确保加载最新数据
                if (typeof window !== 'undefined' && window.dataModule && window.dataModule.clearCache) {
                    window.dataModule.clearCache();
                }
                data = await appGetData();
                console.log('加载的数据:', data);
                // 再次更新UI，显示实际数据
                getAppUpdateUI()(data);
                appUpdateCharts(data);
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
            shopInvestments: {}
        };
        getAppUpdateUI()(data);
    }
}

/**
 * 保存数据
 * @returns {Promise<boolean>} 保存是否成功
 * @async
 */
async function handleSaveData() {
    const result = await appSaveData(data);
    // 不需要重新加载数据，因为data变量已经是最新的
    // 只需要更新缓存
    return result;
}

/**
 * 添加分类
 */
function addCategory() {
    const categoryType = document.getElementById('category-type').value;
    const newCategoryInput = document.getElementById('new-category');
    const categoryName = newCategoryInput.value.trim();
    
    if (!categoryName) {
        showMessage('请输入分类名称', 'danger');
        return;
    }
    
    // 检查分类是否已存在
    if (data.categories.includes(categoryName)) {
        showMessage('分类已存在', 'danger');
        return;
    }
    
    // 添加分类
    data.categories.push(categoryName);
    
    // 保存数据
    handleSaveData().then(() => {
        // 更新UI
        getAppUpdateUI()(data);
        newCategoryInput.value = '';
        showMessage('分类添加成功', 'success');
    });
}

/**
 * 移除分类
 * @param {string} category 要移除的分类
 */
function removeCategory(category) {
    // 确保不会移除默认分类
    if (category === '收入' || category === '支出') {
        showMessage('默认分类不能删除', 'danger');
        return;
    }
    
    // 从数据中移除分类
    data.categories = data.categories.filter(c => c !== category);
    
    // 更新记录中的分类
    data.records.forEach(record => {
        if (record.category === category) {
            record.category = record.category === '收入' ? '收入' : '支出';
        }
    });
    
    // 保存数据
    handleSaveData().then(() => {
        // 更新UI
        getAppUpdateUI()(data);
        showMessage('分类删除成功', 'success');
    });
}

/**
 * 显示消息
 * @param {string} message 消息内容
 * @param {string} type 消息类型 (success, danger, info, warning)
 */
function showMessage(message, type) {
    const messageContainer = document.getElementById('message-container');
    if (!messageContainer) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    messageContainer.appendChild(alert);
    
    // 3秒后自动移除
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

/**
 * 智能提醒功能
 */
function initSmartReminders() {
    // 检查是否需要提醒
    checkReminders();
    
    // 每小时检查一次提醒
    setInterval(checkReminders, 60 * 60 * 1000);
}

/**
 * 检查提醒
 */
function checkReminders() {
    // 检查是否需要记录收支
    checkRecordReminder();
    
    // 检查异常支出
    checkAbnormalExpenses();
    
    // 检查预算超支
    checkBudgetOverrun();
}

/**
 * 检查是否需要记录收支提醒
 */
function checkRecordReminder() {
    const lastRecordTime = localStorage.getItem('lastRecordTime');
    const now = Date.now();
    
    // 如果没有记录过，或者超过24小时没有记录
    if (!lastRecordTime || (now - parseInt(lastRecordTime)) > 24 * 60 * 60 * 1000) {
        showReminder('该记录今天的收支了！', 'info');
    }
}

/**
 * 检查异常支出
 */
function checkAbnormalExpenses() {
    if (data.records.length < 3) return;
    
    // 获取最近的支出记录
    const recentExpenses = data.records
        .filter(record => record.category === '支出')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
    
    if (recentExpenses.length < 3) return;
    
    // 计算平均支出
    const avgExpense = recentExpenses.reduce((sum, record) => sum + record.amount, 0) / recentExpenses.length;
    
    // 检查最近的支出是否异常
    const latestExpense = recentExpenses[0];
    if (latestExpense.amount > avgExpense * 2) {
        showReminder(`检测到异常支出：¥${latestExpense.amount.toFixed(2)} (${latestExpense.description})`, 'warning');
    }
}

/**
 * 检查预算超支
 */
function checkBudgetOverrun() {
    // 简单的预算检查，实际应用中可能需要更复杂的预算管理
    const monthlyExpenses = data.records
        .filter(record => {
            const recordDate = new Date(record.date);
            const now = new Date();
            return record.category === '支出' && 
                   recordDate.getMonth() === now.getMonth() && 
                   recordDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, record) => sum + record.amount, 0);
    
    // 假设月预算为5000元
    const monthlyBudget = 5000;
    if (monthlyExpenses > monthlyBudget * 0.8) {
        showReminder(`本月支出已达 ¥${monthlyExpenses.toFixed(2)}，接近预算上限 ¥${monthlyBudget}`, 'warning');
    } else if (monthlyExpenses > monthlyBudget) {
        showReminder(`本月支出已超预算：¥${monthlyExpenses.toFixed(2)}，超出 ¥${(monthlyExpenses - monthlyBudget).toFixed(2)}`, 'danger');
    }
}

/**
 * 显示提醒
 * @param {string} message 提醒内容
 * @param {string} type 提醒类型 (success, danger, info, warning)
 */
function showReminder(message, type) {
    const messageContainer = document.getElementById('message-container');
    if (!messageContainer) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    messageContainer.appendChild(alert);
    
    // 5秒后自动移除
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

/**
 * 更新最后记录时间
 */
function updateLastRecordTime() {
    localStorage.setItem('lastRecordTime', Date.now().toString());
}

/**
 * 初始化OCR功能
 */
function initOCR() {
    const incomeOCRBtn = document.getElementById('income-ocr');
    const expenseOCRBtn = document.getElementById('expense-ocr');
    
    if (incomeOCRBtn) {
        incomeOCRBtn.addEventListener('click', function() {
            handleOCR('income');
        });
    }
    
    if (expenseOCRBtn) {
        expenseOCRBtn.addEventListener('click', function() {
            handleOCR('expense');
        });
    }
}

/**
 * 处理OCR识别
 * @param {string} type 类型 (income, expense)
 * @returns {Promise<void>}
 * @async
 */
async function handleOCR(type) {
    const fileInput = document.getElementById(`${type}-image`);
    const descriptionInput = document.getElementById(`${type}-description`);
    const ocrButton = document.getElementById(`${type}-ocr`);
    
    if (!fileInput.files || fileInput.files.length === 0) {
        showMessage('请先选择图片', 'danger');
        return;
    }
    
    const file = fileInput.files[0];
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
        showMessage('请选择图片文件', 'danger');
        return;
    }
    
    // 检查文件大小（限制为10MB）
    if (file.size > 10 * 1024 * 1024) {
        showMessage('图片文件过大，请选择小于10MB的图片', 'danger');
        return;
    }
    
    // 显示加载状态
    const originalText = ocrButton.textContent;
    ocrButton.textContent = '识别中...';
    ocrButton.disabled = true;
    
    try {
        // 检查Tesseract是否加载
        if (typeof Tesseract === 'undefined') {
            showMessage('OCR服务未加载，请刷新页面重试', 'danger');
            return;
        }
        
        // 使用Tesseract.js进行OCR识别
        const result = await Tesseract.recognize(
            file,
            'chi_sim', // 中文简体
            {
                logger: (info) => {
                    console.log(info);
                    // 更新识别进度
                    if (info.status === 'recognizing text' && info.progress) {
                        const progress = Math.round(info.progress * 100);
                        ocrButton.textContent = `识别中...${progress}%`;
                    }
                },
                pageSegMode: Tesseract.PageSegMode.AUTO
            }
        );
        
        // 将识别结果填充到描述字段
        const recognizedText = result.data.text.trim();
        if (recognizedText) {
            descriptionInput.value = recognizedText;
            showMessage('文字识别成功', 'success');
            
            // 触发智能建议更新
            updateSmartSuggestions();
        } else {
            showMessage('未识别到文字，请尝试更清晰的图片', 'warning');
        }
        
    } catch (error) {
        console.error('OCR识别错误:', error);
        
        // 提供更详细的错误信息
        let errorMessage = '识别失败，请重试';
        if (error.message.includes('NetworkError')) {
            errorMessage = '网络错误，请检查网络连接后重试';
        } else if (error.message.includes('Timeout')) {
            errorMessage = '识别超时，请尝试更清晰的图片';
        } else if (error.message.includes('Invalid image')) {
            errorMessage = '无效的图片文件，请选择其他图片';
        }
        
        showMessage(errorMessage, 'danger');
    } finally {
        // 恢复按钮状态
        ocrButton.textContent = originalText;
        ocrButton.disabled = false;
    }
}

/**
 * 初始化智能建议功能
 */
function initSmartSuggestions() {
    const incomeInput = document.getElementById('income');
    const expenseInput = document.getElementById('expense');
    const incomeDescription = document.getElementById('income-description');
    const expenseDescription = document.getElementById('expense-description');
    
    // 为输入字段添加事件监听器
    if (incomeInput) {
        incomeInput.addEventListener('input', updateSmartSuggestions);
    }
    
    if (expenseInput) {
        expenseInput.addEventListener('input', updateSmartSuggestions);
    }
    
    if (incomeDescription) {
        incomeDescription.addEventListener('input', updateSmartSuggestions);
    }
    
    if (expenseDescription) {
        expenseDescription.addEventListener('input', updateSmartSuggestions);
    }
}

/**
 * 更新智能建议
 */
function updateSmartSuggestions() {
    const incomeInput = document.getElementById('income');
    const expenseInput = document.getElementById('expense');
    const incomeDescription = document.getElementById('income-description');
    const expenseDescription = document.getElementById('expense-description');
    const suggestionsContainer = document.getElementById('smart-suggestions');
    const suggestionContent = document.getElementById('suggestion-content');
    
    if (!suggestionsContainer || !suggestionContent) return;
    
    // 获取输入值
    const income = parseFloat(incomeInput?.value) || 0;
    const expense = parseFloat(expenseInput?.value) || 0;
    const incomeDesc = incomeDescription?.value || '';
    const expenseDesc = expenseDescription?.value || '';
    
    // 生成智能建议
    const suggestions = generateSmartSuggestions(income, expense, incomeDesc, expenseDesc);
    
    // 更新建议内容
    if (suggestions.length === 0) {
        suggestionContent.textContent = '开始输入金额或描述，获取智能建议...';
    } else {
        suggestionContent.innerHTML = suggestions.map(suggestion => `
            <div style="padding: 8px 0; border-bottom: 1px solid rgba(52, 152, 219, 0.1);">
                <span style="font-weight: 500; color: var(--primary-color);">${suggestion.title}:</span> ${suggestion.content}
            </div>
        `).join('');
    }
}

/**
 * 生成智能建议
 * @param {number} income 收入金额
 * @param {number} expense 支出金额
 * @param {string} incomeDesc 收入描述
 * @param {string} expenseDesc 支出描述
 * @returns {Array} 智能建议数组
 */
function generateSmartSuggestions(income, expense, incomeDesc, expenseDesc) {
    const suggestions = [];
    
    // 基于金额的建议
    if (income > 0) {
        if (income > 10000) {
            suggestions.push({
                title: '大额收入',
                content: '建议将部分收入存入储蓄或进行投资'
            });
        }
    }
    
    if (expense > 0) {
        if (expense > 5000) {
            suggestions.push({
                title: '大额支出',
                content: '请注意控制支出，避免超出预算'
            });
        } else if (expense > 1000) {
            suggestions.push({
                title: '中等支出',
                content: '建议记录详细的支出类别，便于后续分析'
            });
        }
    }
    
    // 基于描述的建议
    if (incomeDesc) {
        if (incomeDesc.includes('工资') || incomeDesc.includes('薪水')) {
            suggestions.push({
                title: '工资收入',
                content: '建议设置每月预算，合理规划支出'
            });
        } else if (incomeDesc.includes('奖金') || incomeDesc.includes('红包')) {
            suggestions.push({
                title: '额外收入',
                content: '建议将部分额外收入用于储蓄或投资'
            });
        }
    }
    
    if (expenseDesc) {
        if (expenseDesc.includes('餐饮') || expenseDesc.includes('吃饭')) {
            suggestions.push({
                title: '餐饮支出',
                content: '建议控制餐饮支出，保持健康饮食'
            });
        } else if (expenseDesc.includes('购物') || expenseDesc.includes('消费')) {
            suggestions.push({
                title: '购物支出',
                content: '建议理性消费，避免冲动购物'
            });
        } else if (expenseDesc.includes('交通') || expenseDesc.includes('出行')) {
            suggestions.push({
                title: '交通支出',
                content: '建议选择经济实惠的出行方式'
            });
        }
    }
    
    // 收支平衡建议
    if (income > 0 && expense > 0) {
        const balance = income - expense;
        if (balance > 0) {
            suggestions.push({
                title: '收支平衡',
                content: `本月结余 ¥${balance.toFixed(2)}，建议进行合理的资金规划`
            });
        } else if (balance < 0) {
            suggestions.push({
                title: '收支不平衡',
                content: `本月赤字 ¥${Math.abs(balance).toFixed(2)}，建议控制支出`
            });
        }
    }
    
    return suggestions;
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.app = window.app || {};
    window.app.init = init;
    Object.defineProperty(window.app, 'data', {
        get: function() {
            return data;
        }
    });
    window.app.handleSaveData = handleSaveData;
    window.app.addCategory = addCategory;
    window.app.removeCategory = removeCategory;
    window.app.showMessage = showMessage;
    window.app.initSmartReminders = initSmartReminders;
    window.app.updateLastRecordTime = updateLastRecordTime;
    window.app.initOCR = initOCR;
    window.app.handleOCR = handleOCR;
    window.app.initSmartSuggestions = initSmartSuggestions;
    window.app.updateSmartSuggestions = updateSmartSuggestions;
    window.app.generateSmartSuggestions = generateSmartSuggestions;
}

// 仅在 Node.js 环境中导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { init, data, handleSaveData, addCategory, removeCategory, showMessage, initSmartReminders, updateLastRecordTime };
}
