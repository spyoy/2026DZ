// UI更新逻辑

// 初始化主题
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // 检查本地存储中的主题设置
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        themeToggle.innerHTML = '<i class="bi bi-sun"></i> 亮色模式';
    }
    
    themeToggle.addEventListener('click', function() {
        body.classList.toggle('dark-theme');
        const isDark = body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        if (isDark) {
            themeToggle.innerHTML = '<i class="bi bi-sun"></i> 亮色模式';
        } else {
            themeToggle.innerHTML = '<i class="bi bi-moon"></i> 暗色模式';
        }
        
        // 更新图表主题
        if (window.updateCharts) {
            window.updateCharts();
        }
    });
}

// 更新UI
function updateUI(data) {
    updateCategoryOptions(data);
    updateCategoryButtons(data);
    updateCategoryList(data);
    updateShopButtons(data);
    updateShopOptions(data);
    updateShopList(data);
    updateBudgetOptions(data);
    updateBudgetTable(data);
    updateRecordsTable(data);
    updateSummary(data);
    updateDashboardOptions(data);
    updateReportOptions(data);
}

// 更新分类选项
function updateCategoryOptions(data) {
    const filterCategorySelect = document.getElementById('filter-category');
    
    if (filterCategorySelect) {
        filterCategorySelect.innerHTML = '<option value="">所有分类</option>';
        
        data.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterCategorySelect.appendChild(option);
        });
    }
}

// 更新分类按钮
function updateCategoryButtons(data) {
    const categoryButtons = document.getElementById('category-buttons');
    
    if (categoryButtons) {
        categoryButtons.innerHTML = '';
        
        data.categories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn-secondary';
            button.style.padding = '8px 16px';
            button.style.border = '1px solid #ddd';
            button.style.borderRadius = '4px';
            button.style.cursor = 'pointer';
            button.style.transition = 'all 0.3s ease';
            button.textContent = category;
            
            // 设置支出按钮为红色
            if (category === '支出') {
                button.style.backgroundColor = '#e74c3c';
                button.style.color = 'white';
            } else {
                button.style.backgroundColor = '#95a5a6';
            }
            
            button.addEventListener('click', function() {
                // 移除所有按钮的选中状态
                document.querySelectorAll('#category-buttons button').forEach(btn => {
                    btn.className = 'btn-secondary';
                    if (btn.textContent === '支出') {
                        btn.style.backgroundColor = '#e74c3c';
                    } else {
                        btn.style.backgroundColor = '#95a5a6';
                    }
                });
                // 设置当前按钮为选中状态
                this.className = 'btn-primary';
                if (this.textContent === '支出') {
                    this.style.backgroundColor = '#c0392b';
                } else {
                    this.style.backgroundColor = '#3498db';
                }
                // 更新隐藏输入框的值
                document.getElementById('category').value = category;
                // 触发验证
                if (window.validateForm) {
                    window.validateForm();
                }
            });
            
            categoryButtons.appendChild(button);
        });
    }
}

// 更新分类列表
function updateCategoryList(data) {
    const categoryList = document.getElementById('category-list');
    
    if (categoryList) {
        categoryList.innerHTML = '';
        
        data.categories.forEach(category => {
            const tag = document.createElement('div');
            tag.className = 'category-tag';
            tag.innerHTML = `
                <span>${category}</span>
                <button onclick="removeCategory('${category}')">×</button>
            `;
            categoryList.appendChild(tag);
        });
    }
}

// 更新店铺按钮
function updateShopButtons(data) {
    const shopButtons = document.getElementById('shop-buttons');
    
    if (shopButtons) {
        shopButtons.innerHTML = '';
        
        data.shops.forEach(shop => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn-secondary';
            button.style.padding = '8px 16px';
            button.style.border = '1px solid #ddd';
            button.style.borderRadius = '4px';
            button.style.cursor = 'pointer';
            button.style.transition = 'all 0.3s ease';
            button.textContent = shop;
            
            button.addEventListener('click', function() {
                // 移除所有按钮的选中状态
                document.querySelectorAll('#shop-buttons button').forEach(btn => {
                    btn.className = 'btn-secondary';
                    btn.style.backgroundColor = '#95a5a6';
                });
                // 设置当前按钮为选中状态
                this.className = 'btn-primary';
                this.style.backgroundColor = '#3498db';
                // 更新隐藏输入框的值
                document.getElementById('shop').value = shop;
                // 触发验证
                if (window.validateForm) {
                    window.validateForm();
                }
            });
            
            shopButtons.appendChild(button);
        });
        
        // 默认选中第一个店铺
        if (data.shops.length > 0) {
            const firstButton = shopButtons.querySelector('button');
            if (firstButton) {
                firstButton.click();
            }
        }
    }
}

// 更新店铺选项（用于筛选和其他下拉菜单）
function updateShopOptions(data) {
    const filterShopSelect = document.getElementById('filter-shop');
    
    if (filterShopSelect) {
        filterShopSelect.innerHTML = '<option value="">所有店铺</option>';
        
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            filterShopSelect.appendChild(option);
        });
    }
}

// 更新店铺列表
function updateShopList(data) {
    const shopList = document.getElementById('shop-list');
    if (shopList) {
        shopList.innerHTML = '';
        
        data.shops.forEach((shop, index) => {
            const tag = document.createElement('div');
            tag.className = 'category-tag';
            tag.innerHTML = `
                <button onclick="moveShopUp(${index})" ${index === 0 ? 'disabled' : ''} style="margin-right: 5px; background: none; border: 1px solid #ddd; border-radius: 4px; cursor: pointer; padding: 2px 6px;">↑</button>
                <button onclick="moveShopDown(${index})" ${index === data.shops.length - 1 ? 'disabled' : ''} style="margin-right: 5px; background: none; border: 1px solid #ddd; border-radius: 4px; cursor: pointer; padding: 2px 6px;">↓</button>
                <span>${shop}</span>
                <button onclick="removeShop('${shop}')">×</button>
            `;
            shopList.appendChild(tag);
        });
    }
}

// 更新仪表盘选项
function updateDashboardOptions(data) {
    const dashboardShopSelect = document.getElementById('dashboard-shop');
    if (dashboardShopSelect) {
        dashboardShopSelect.innerHTML = '<option value="">所有店铺</option>';
        
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            dashboardShopSelect.appendChild(option);
        });
    }
}

// 更新报表选项
function updateReportOptions(data) {
    const reportShopSelect = document.getElementById('report-shop');
    const reportCategorySelect = document.getElementById('report-category');
    
    if (reportShopSelect) {
        reportShopSelect.innerHTML = '<option value="">所有店铺</option>';
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            reportShopSelect.appendChild(option);
        });
    }
    
    if (reportCategorySelect) {
        reportCategorySelect.innerHTML = '<option value="">所有分类</option>';
        data.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            reportCategorySelect.appendChild(option);
        });
    }
}

// 更新预算选项
function updateBudgetOptions(data) {
    const budgetShopSelect = document.getElementById('budget-shop');
    if (budgetShopSelect) {
        budgetShopSelect.innerHTML = '';
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            budgetShopSelect.appendChild(option);
        });
    }
}

// 更新预算表格
function updateBudgetTable(data) {
    const budgetTable = document.getElementById('budget-table');
    if (budgetTable && budgetTable.querySelector('tbody')) {
        const tbody = budgetTable.querySelector('tbody');
        tbody.innerHTML = '';
        
        data.budgets.forEach(budget => {
            const row = document.createElement('tr');
            // 计算已使用金额
            const usedAmount = data.records
                .filter(record => record.shop === budget.shop)
                .filter(record => record.category === '支出')
                .reduce((sum, record) => sum + record.amount, 0);
            const remaining = budget.amount - usedAmount;
            const status = remaining > 0 ? '正常' : '超支';
            
            row.innerHTML = `
                <td>${budget.shop}</td>
                <td>¥${budget.amount.toFixed(2)}</td>
                <td>${budget.period}</td>
                <td>${budget.startDate}</td>
                <td>¥${usedAmount.toFixed(2)}</td>
                <td>¥${remaining.toFixed(2)}</td>
                <td>${status}</td>
                <td><button onclick="deleteBudget(${budget.id})" class="btn-danger">删除</button></td>
            `;
            tbody.appendChild(row);
        });
    }
}

// 更新记录表格
function updateRecordsTable(data) {
    const recordsTable = document.getElementById('records-table');
    if (recordsTable && recordsTable.querySelector('tbody')) {
        const tbody = recordsTable.querySelector('tbody');
        tbody.innerHTML = '';
        
        data.records.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.date}</td>
                <td>${record.shop}</td>
                <td>${record.category}</td>
                <td>¥${record.amount.toFixed(2)}</td>
                <td>${record.description || '-'}</td>
                <td>${record.image ? '<img src="' + record.image + '" style="width: 50px; height: 50px; object-fit: cover;">' : '-'}</td>
                <td>
                    <button onclick="editRecord(${record.id})" class="btn-secondary">编辑</button>
                    <button onclick="deleteRecord(${record.id})" class="btn-danger">删除</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
}

// 更新摘要
function updateSummary(data) {
    const income = data.records
        .filter(record => record.category === '收入')
        .reduce((sum, record) => sum + record.amount, 0);
    
    const expense = data.records
        .filter(record => record.category === '支出')
        .reduce((sum, record) => sum + record.amount, 0);
    
    const balance = income - expense;
    
    const totalIncomeElement = document.getElementById('total-income');
    const totalExpenseElement = document.getElementById('total-expense');
    const netBalanceElement = document.getElementById('net-balance');
    
    if (totalIncomeElement) {
        totalIncomeElement.textContent = `¥${income.toFixed(2)}`;
    }
    if (totalExpenseElement) {
        totalExpenseElement.textContent = `¥${expense.toFixed(2)}`;
    }
    if (netBalanceElement) {
        netBalanceElement.textContent = `¥${balance.toFixed(2)}`;
    }
    
    // 计算预测支出
    const predictedExpense = predictExpense(data);
    const predictedExpenseElement = document.getElementById('predicted-expense');
    if (predictedExpenseElement) {
        predictedExpenseElement.textContent = `¥${predictedExpense.toFixed(2)}`;
    }
}

// 预测支出
function predictExpense(data) {
    // 简单的预测逻辑：基于最近30天的平均支出
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentExpenses = data.records
        .filter(record => record.category === '支出')
        .filter(record => new Date(record.date) >= thirtyDaysAgo)
        .map(record => record.amount);
    
    if (recentExpenses.length === 0) {
        return 0;
    }
    
    const averageExpense = recentExpenses.reduce((sum, amount) => sum + amount, 0) / recentExpenses.length;
    return averageExpense * 30; // 预测一个月的支出
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.ui = window.ui || {};
    window.ui.initTheme = initTheme;
    window.ui.updateUI = updateUI;
}

// 导出函数
module.exports = { initTheme, updateUI };
