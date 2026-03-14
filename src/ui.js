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
    console.log('=== updateUI 被调用 ===');
    console.log('传入的data:', data);
    console.log('传入的shops:', data.shops);
    
    updateCategoryOptions(data);
    updateCategoryList(data);
    updateShopButtons(data);
    updateShopOptions(data);
    updateShopList(data);
    updateShopCards(data);
    updateRecordsTable(data);
    updateSummary(data);
    updateDashboardOptions(data);
    updateDashboard(data);
    updateReportOptions(data);
    updateCalendarView(data);
    updateInvestmentManagementUI(data);
    updateInvestorDashboardUI(data);
    
    console.log('=== updateUI 执行完成 ===');
}

// 更新分类选项
function updateCategoryOptions(data) {
    const filterCategorySelect = document.getElementById('filter-category');
    const incomeCategorySelect = document.getElementById('income-category');
    const expenseCategorySelect = document.getElementById('expense-category');
    
    // 更新筛选分类选项
    if (filterCategorySelect) {
        // 保存当前选中的值
        const currentValue = filterCategorySelect.value;
        
        filterCategorySelect.innerHTML = '<option value="">所有分类</option>';
        
        data.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterCategorySelect.appendChild(option);
        });
        
        // 恢复之前选中的值
        if (currentValue && data.categories.includes(currentValue)) {
            filterCategorySelect.value = currentValue;
        }
    }
    
    // 更新收入分类选项
    if (incomeCategorySelect) {
        incomeCategorySelect.innerHTML = '';
        data.categories.filter(cat => cat !== '支出').forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            incomeCategorySelect.appendChild(option);
        });
    }
    
    // 更新支出分类选项
    if (expenseCategorySelect) {
        expenseCategorySelect.innerHTML = '';
        data.categories.filter(cat => cat !== '收入').forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            expenseCategorySelect.appendChild(option);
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
                document.querySelectorAll('#category-buttons button').forEach(btn => {
                    btn.className = 'btn-secondary';
                    if (btn.textContent === '支出') {
                        btn.style.backgroundColor = '#e74c3c';
                    } else {
                        btn.style.backgroundColor = '#95a5a6';
                    }
                });
                this.className = 'btn-primary';
                if (this.textContent === '支出') {
                    this.style.backgroundColor = '#c0392b';
                } else {
                    this.style.backgroundColor = '#3498db';
                }
                document.getElementById('category').value = category;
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
                document.querySelectorAll('#shop-buttons button').forEach(btn => {
                    btn.className = 'btn-secondary';
                    btn.style.backgroundColor = '#95a5a6';
                });
                this.className = 'btn-primary';
                this.style.backgroundColor = '#3498db';
                document.getElementById('shop').value = shop;
                if (window.validateForm) {
                    window.validateForm();
                }
            });
            
            shopButtons.appendChild(button);
        });
        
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
        // 保存当前选中的值
        const currentValue = filterShopSelect.value;
        
        filterShopSelect.innerHTML = '<option value="">所有店铺</option>';
        
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            filterShopSelect.appendChild(option);
        });
        
        // 恢复之前选中的值
        if (currentValue && data.shops.includes(currentValue)) {
            filterShopSelect.value = currentValue;
        }
    }
}

// 更新店铺列表
function updateShopList(data) {
    console.log('=== updateShopList 被调用 ===');
    console.log('传入的shops:', data.shops);
    
    const shopList = document.getElementById('shop-list');
    console.log('shopList元素:', shopList);
    
    if (shopList) {
        shopList.innerHTML = '';
        
        data.shops.forEach((shop, index) => {
            console.log('添加店铺到列表:', shop);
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
        
        console.log('更新后的shopList.innerHTML:', shopList.innerHTML);
    }
    
    console.log('=== updateShopList 执行完成 ===');
}

// 更新店铺卡片
function updateShopCards(data) {
    const shopCardsContainer = document.getElementById('shop-cards');
    if (shopCardsContainer) {
        shopCardsContainer.innerHTML = '';
        
        const shopStats = data.shops.map(shop => {
            const income = data.records
                .filter(record => record.shop === shop && record.category === '收入')
                .reduce((sum, record) => sum + record.amount, 0);
            
            const expense = data.records
                .filter(record => record.shop === shop && record.category === '支出')
                .reduce((sum, record) => sum + record.amount, 0);
            
            const profit = income - expense;
            const profitMargin = income > 0 ? (profit / income) * 100 : 0;
            
            return { shop, income, expense, profit, profitMargin };
        });
        
        shopStats.forEach(stat => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${stat.shop}</h3>
                <div class="value">¥${stat.profit.toFixed(2)}</div>
                <p style="margin-top: 10px; font-size: 14px;">
                    收入: ¥${stat.income.toFixed(2)} | 支出: ¥${stat.expense.toFixed(2)}
                </p>
                <p style="font-size: 14px;">利润率: ${stat.profitMargin.toFixed(1)}%</p>
            `;
            shopCardsContainer.appendChild(card);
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

// 更新仪表盘
function updateDashboard(data) {
    const dashboardShopElement = document.getElementById('dashboard-shop');
    const dashboardShop = dashboardShopElement ? dashboardShopElement.value : '';
    const dashboardPeriodElement = document.getElementById('dashboard-period');
    const dashboardPeriod = dashboardPeriodElement ? dashboardPeriodElement.value : 'month';
    
    let filteredRecords = [...data.records];
    if (dashboardShop) {
        filteredRecords = filteredRecords.filter(r => r.shop === dashboardShop);
    }
    
    const now = new Date();
    let startDate;
    switch (dashboardPeriod) {
        case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case 'quarter':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
        case 'year':
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
        default:
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
    
    filteredRecords = filteredRecords.filter(r => new Date(r.date) >= startDate);
    
    const income = filteredRecords
        .filter(r => r.category === '收入')
        .reduce((sum, r) => sum + r.amount, 0);
    
    const expense = filteredRecords
        .filter(r => r.category === '支出')
        .reduce((sum, r) => sum + r.amount, 0);
    
    const balance = income - expense;
    
    const dashboardIncome = document.getElementById('dashboard-income');
    const dashboardExpense = document.getElementById('dashboard-expense');
    const dashboardBalance = document.getElementById('dashboard-balance');
    const dashboardShopCount = document.getElementById('dashboard-shop-count');
    
    if (dashboardIncome) dashboardIncome.textContent = `¥${income.toFixed(2)}`;
    if (dashboardExpense) dashboardExpense.textContent = `¥${expense.toFixed(2)}`;
    if (dashboardBalance) dashboardBalance.textContent = `¥${balance.toFixed(2)}`;
    if (dashboardShopCount) dashboardShopCount.textContent = data.shops.length;
    
    const dashboardRecentRecordsElement = document.getElementById('dashboard-recent-records');
    const recentRecordsTable = dashboardRecentRecordsElement ? dashboardRecentRecordsElement.querySelector('tbody') : null;
    if (recentRecordsTable) {
        recentRecordsTable.innerHTML = '';
        const recentRecords = [...data.records]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 10);
        
        recentRecords.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.date}</td>
                <td>${record.shop}</td>
                <td>${record.category}</td>
                <td>¥${record.amount.toFixed(2)}</td>
                <td>${record.description || '-'}</td>
            `;
            recentRecordsTable.appendChild(row);
        });
    }
    
    const insightsContainer = document.getElementById('dashboard-insights');
    if (insightsContainer) {
        const insights = [];
        
        if (balance > 0) {
            insights.push('<div class="insight-item success">盈利状态良好，继续保持！</div>');
        } else if (balance < 0) {
            insights.push('<div class="insight-item danger">当前处于亏损状态，请注意控制支出</div>');
        }
        
        if (expense > income * 0.8) {
            insights.push('<div class="insight-item warning">支出比例较高，建议优化开支</div>');
        }
        
        insightsContainer.innerHTML = insights.length > 0 ? insights.join('') : '<div class="insight-item">暂无洞察</div>';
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

// 更新记录表格
function updateRecordsTable(data) {
    console.log('=== updateRecordsTable 被调用 ===');
    const recordsTable = document.getElementById('records-table');
    if (recordsTable && recordsTable.querySelector('tbody')) {
        const tbody = recordsTable.querySelector('tbody');
        tbody.innerHTML = '';
        
        const filterShopElement = document.getElementById('filter-shop');
        const filterCategoryElement = document.getElementById('filter-category');
        
        const filterShop = filterShopElement ? filterShopElement.value : '';
        const filterCategory = filterCategoryElement ? filterCategoryElement.value : '';
        
        console.log('筛选店铺:', filterShop);
        console.log('筛选分类:', filterCategory);
        console.log('所有记录数量:', data.records.length);
        
        let filteredRecords = data.records;
        
        if (filterShop) {
            filteredRecords = filteredRecords.filter(record => record.shop === filterShop);
            console.log('筛选店铺后记录数量:', filteredRecords.length);
        }
        
        if (filterCategory) {
            filteredRecords = filteredRecords.filter(record => record.category === filterCategory);
            console.log('筛选分类后记录数量:', filteredRecords.length);
        }
        
        filteredRecords.forEach(record => {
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
        console.log('=== updateRecordsTable 执行完成 ===');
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
}

// 日历视图相关变量
let currentDate = new Date();
let currentData = null;

// 初始化日历视图
function initCalendarView(data) {
    console.log('=== 初始化日历视图 ===');
    currentData = data;
    
    // 绑定视图切换按钮
    const tableViewBtn = document.getElementById('table-view-btn');
    const calendarViewBtn = document.getElementById('calendar-view-btn');
    const tableView = document.getElementById('table-view');
    const calendarView = document.getElementById('calendar-view');
    
    if (tableViewBtn && calendarViewBtn && tableView && calendarView) {
        tableViewBtn.addEventListener('click', function() {
            tableView.style.display = 'block';
            calendarView.style.display = 'none';
            tableViewBtn.className = 'btn-primary';
            calendarViewBtn.className = 'btn-secondary';
        });
        
        calendarViewBtn.addEventListener('click', function() {
            tableView.style.display = 'none';
            calendarView.style.display = 'block';
            tableViewBtn.className = 'btn-secondary';
            calendarViewBtn.className = 'btn-primary';
            // 切换到日历视图时更新日历
            updateCalendarView();
        });
    }
    
    // 绑定月份切换按钮
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() - 1);
            updateCalendarView();
        });
    }
    
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() + 1);
            updateCalendarView();
        });
    }
    
    console.log('=== 日历视图初始化完成 ===');
}

// 更新日历视图
function updateCalendarView(data) {
    console.log('=== 更新日历视图 ===');
    console.log('当前日期:', currentDate);
    console.log('传入的数据:', data);
    console.log('全局数据:', currentData);
    
    const useData = data || currentData;
    if (!useData) {
        console.log('没有可用的数据');
        return;
    }
    
    currentData = useData;
    const calendarContainer = document.getElementById('calendar-container');
    const currentMonthElement = document.getElementById('current-month');
    
    if (!calendarContainer || !currentMonthElement) {
        console.log('日历容器不存在');
        return;
    }
    
    // 更新当前月份显示
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    currentMonthElement.textContent = `${year}年${monthNames[month]}`;
    
    // 清空日历容器（保留头部）
    const headerRows = calendarContainer.querySelectorAll('div[style*="font-weight: bold"]');
    const headers = [];
    if (headerRows && headerRows.forEach) {
        headerRows.forEach(header => headers.push(header));
    }
    calendarContainer.innerHTML = '';
    headers.forEach(header => calendarContainer.appendChild(header));
    
    // 计算当月第一天是星期几
    const firstDay = new Date(year, month, 1);
    const firstDayOfWeek = firstDay.getDay();
    
    // 计算当月有多少天
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // 添加上个月的占位天数
    for (let i = 0; i < firstDayOfWeek; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day-cell';
        emptyCell.style.opacity = '0.3';
        calendarContainer.appendChild(emptyCell);
    }
    
    // 添加当月的天数
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day-cell';
        
        const dayNumber = document.createElement('div');
        dayNumber.className = 'calendar-day-number';
        dayNumber.textContent = day;
        dayCell.appendChild(dayNumber);
        
        // 检查当天是否有记录
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        
        const filterShop = document.getElementById('filter-shop') ? document.getElementById('filter-shop').value : '';
        const filterCategory = document.getElementById('filter-category') ? document.getElementById('filter-category').value : '';
        
        let dayRecords = useData.records ? useData.records.filter(record => record.date === dateStr) : [];
        
        if (filterShop) {
            dayRecords = dayRecords.filter(record => record.shop === filterShop);
        }
        
        if (filterCategory) {
            dayRecords = dayRecords.filter(record => record.category === filterCategory);
        }
        
        if (dayRecords.length > 0) {
            const recordsList = document.createElement('div');
            recordsList.className = 'calendar-records-list';
            
            dayRecords.forEach(record => {
                const recordItem = document.createElement('div');
                recordItem.className = `calendar-record-item ${record.category === '收入' ? 'income' : 'expense'}`;
                recordItem.textContent = `${record.category}: ¥${record.amount.toFixed(2)}`;
                if (record.description) {
                    recordItem.textContent += ` (${record.description})`;
                }
                recordsList.appendChild(recordItem);
            });
            
            dayCell.appendChild(recordsList);
        }
        
        // 标记今天
        const today = new Date();
        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
            dayCell.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
            dayCell.style.border = '2px solid #3498db';
        }
        
        calendarContainer.appendChild(dayCell);
    }
    
    console.log('=== 日历视图更新完成 ===');
}

// 更新投资分红管理UI
function updateInvestmentManagementUI(data) {
    updateShopSelectForInvestment(data);
    updateInvestorsTable(data);
    updateDividendRecords(data);
    updateInvestmentMetrics(data);
}

// 更新股东列表
function updateInvestorsTable(data) {
    const tableBody = document.querySelector('#investors-table tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const investmentShopSelectElement = document.getElementById('investment-shop-select');
    const selectedShop = investmentShopSelectElement ? investmentShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    if (shopData.investors.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="9" style="text-align: center; color: #999;">暂无股东数据</td>';
        tableBody.appendChild(row);
        return;
    }
    
    const totalInvestment = shopData.investors.reduce((sum, investor) => sum + investor.initialInvestment, 0);
    
    shopData.investors.forEach((investor, index) => {
        const row = document.createElement('tr');
        const recovered = shopData.dividends ? shopData.dividends.filter(d => d.investor === investor.name).reduce((sum, d) => sum + d.amount, 0) : 0;
        const recoveryProgress = investor.initialInvestment > 0 ? (recovered / investor.initialInvestment) * 100 : 0;
        const status = recoveryProgress >= 100 ? '已回本' : '回本中';
        const profit = recovered - investor.initialInvestment;
        const percentage = totalInvestment > 0 ? (investor.initialInvestment / totalInvestment) * 100 : 0;
        
        row.innerHTML = `
            <td>${investor.name}</td>
            <td>¥${investor.initialInvestment.toFixed(2)}</td>
            <td>${percentage.toFixed(2)}%</td>
            <td>¥${recovered.toFixed(2)}</td>
            <td>${recoveryProgress.toFixed(1)}%</td>
            <td>${status}</td>
            <td>${investor.mode || '默认'}</td>
            <td>¥${Math.max(0, profit).toFixed(2)}</td>
            <td>
                <button class="btn-sm btn-primary">编辑</button>
                <button class="btn-sm btn-danger" onclick="removeInvestor('${selectedShop}', ${index})">删除</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// 更新分红记录
function updateDividendRecords(data) {
    const tableBody = document.querySelector('#dividend-records-table tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const investmentShopSelectElement = document.getElementById('investment-shop-select');
    const selectedShop = investmentShopSelectElement ? investmentShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    if (!shopData.dividends || shopData.dividends.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" style="text-align: center; color: #999;">暂无分红记录</td>';
        tableBody.appendChild(row);
        return;
    }
    
    shopData.dividends.forEach((dividend, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${dividend.investor}</td>
            <td>${dividend.month}</td>
            <td>¥${dividend.amount.toFixed(2)}</td>
            <td>
                <button class="btn-sm btn-primary">编辑</button>
                <button class="btn-sm btn-danger" onclick="removeDividendRecord('${selectedShop}', ${index})">删除</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// 更新投资核心指标
function updateInvestmentMetrics(data) {
    const investmentShopSelectElement = document.getElementById('investment-shop-select');
    const selectedShop = investmentShopSelectElement ? investmentShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    // 计算总投资金额
    const totalInvestment = shopData.investors.reduce((sum, investor) => sum + investor.initialInvestment, 0);
    // 计算已回笼资金
    const recoveredTotal = shopData.dividends ? shopData.dividends.reduce((sum, dividend) => sum + dividend.amount, 0) : 0;
    // 计算剩余资金
    const remainingFunds = Math.max(0, totalInvestment - recoveredTotal);
    // 计算剩余需要回笼的资金
    const remainingToRecover = Math.max(0, totalInvestment - recoveredTotal);
    // 计算已盈利金额
    const profitAmount = Math.max(0, recoveredTotal - totalInvestment);
    // 计算投资回报率
    const roi = totalInvestment > 0 ? (profitAmount / totalInvestment) * 100 : 0;
    
    // 计算年化收益率
    let annualizedReturn = 0;
    if (totalInvestment > 0 && shopData.dividends && shopData.dividends.length > 0) {
        // 计算投资周期（月）
        const sortedDividends = [...shopData.dividends].sort((a, b) => new Date(a.month || a.date) - new Date(b.month || b.date));
        if (sortedDividends.length > 0) {
            const firstDividendDate = new Date(sortedDividends[0].month || sortedDividends[0].date);
            const lastDividendDate = new Date(sortedDividends[sortedDividends.length - 1].month || sortedDividends[sortedDividends.length - 1].date);
            const monthsInvested = (lastDividendDate.getFullYear() - firstDividendDate.getFullYear()) * 12 + 
                                (lastDividendDate.getMonth() - firstDividendDate.getMonth()) + 1;
            
            if (monthsInvested > 0) {
                // 简单年化收益率计算
                annualizedReturn = (roi / monthsInvested) * 12;
            }
        }
    }
    
    // 计算盈利增长率
    let profitGrowthRate = 0;
    if (shopData.dividends && shopData.dividends.length >= 2) {
        // 按月份分组并排序
        const monthlyDividends = {};
        shopData.dividends.forEach(dividend => {
            const month = dividend.month || (dividend.date ? dividend.date.substring(0, 7) : '');
            if (month) {
                if (!monthlyDividends[month]) {
                    monthlyDividends[month] = 0;
                }
                monthlyDividends[month] += dividend.amount;
            }
        });
        
        const sortedMonths = Object.keys(monthlyDividends).sort();
        if (sortedMonths.length >= 2) {
            const firstMonthDividend = monthlyDividends[sortedMonths[0]];
            const lastMonthDividend = monthlyDividends[sortedMonths[sortedMonths.length - 1]];
            if (firstMonthDividend > 0) {
                profitGrowthRate = ((lastMonthDividend - firstMonthDividend) / firstMonthDividend) * 100;
            }
        }
    }
    
    // 计算预计回本时间
    let expectedRecoveryTime = '暂无分红记录';
    if (shopData.dividends && shopData.dividends.length > 0) {
        if (remainingToRecover <= 0) {
            expectedRecoveryTime = '已回本';
        } else {
            // 计算平均每月分红金额
            const monthlyDividends = {};
            shopData.dividends.forEach(dividend => {
                const month = dividend.month || (dividend.date ? dividend.date.substring(0, 7) : '');
                if (month) {
                    if (!monthlyDividends[month]) {
                        monthlyDividends[month] = 0;
                    }
                    monthlyDividends[month] += dividend.amount;
                }
            });
            
            const monthsWithDividends = Object.keys(monthlyDividends);
            if (monthsWithDividends.length > 0) {
                // 按月份排序
                const sortedMonths = monthsWithDividends.sort();
                
                // 计算最近3个月的平均分红（如果有）
                let avgMonthlyDividend = 0;
                let recentMonthsCount = 0;
                
                if (sortedMonths.length >= 3) {
                    // 取最近3个月的数据
                    const recentMonths = sortedMonths.slice(-3);
                    const recentDividends = recentMonths.map(month => monthlyDividends[month]);
                    avgMonthlyDividend = recentDividends.reduce((sum, val) => sum + val, 0) / recentMonths.length;
                    recentMonthsCount = 3;
                } else {
                    // 使用所有可用数据
                    const totalMonthlyDividends = Object.values(monthlyDividends).reduce((sum, val) => sum + val, 0);
                    avgMonthlyDividend = totalMonthlyDividends / monthsWithDividends.length;
                    recentMonthsCount = monthsWithDividends.length;
                }
                
                if (avgMonthlyDividend > 0) {
                    // 计算基础回本时间
                    const monthsNeeded = Math.ceil(remainingToRecover / avgMonthlyDividend);
                    
                    // 考虑趋势因素：如果最近3个月的分红呈上升趋势，调整预测
                    let adjustedMonthsNeeded = monthsNeeded;
                    if (sortedMonths.length >= 3) {
                        const recentMonths = sortedMonths.slice(-3);
                        const recentDividends = recentMonths.map(month => monthlyDividends[month]);
                        
                        // 计算趋势
                        const trend = recentDividends[2] - recentDividends[0];
                        if (trend > 0) {
                            // 分红呈上升趋势，调整回本时间
                            const trendFactor = 1 - Math.min(0.3, trend / avgMonthlyDividend);
                            adjustedMonthsNeeded = Math.ceil(monthsNeeded * trendFactor);
                        }
                    }
                    
                    // 格式化输出
                    if (adjustedMonthsNeeded <= 1) {
                        expectedRecoveryTime = '预计1个月内';
                    } else if (adjustedMonthsNeeded <= 6) {
                        expectedRecoveryTime = `预计${adjustedMonthsNeeded}个月内`;
                    } else if (adjustedMonthsNeeded <= 12) {
                        expectedRecoveryTime = `预计${Math.ceil(adjustedMonthsNeeded / 3)}个季度内`;
                    } else {
                        expectedRecoveryTime = `预计${Math.ceil(adjustedMonthsNeeded / 12)}年内`;
                    }
                    
                    // 添加置信度
                    const confidence = Math.min(100, recentMonthsCount * 33);
                    expectedRecoveryTime += ` (${confidence}% 置信度)`;
                } else {
                    expectedRecoveryTime = '需要更多分红数据';
                }
            } else {
                expectedRecoveryTime = '需要更多分红数据';
            }
        }
    }
    
    // 更新DOM元素
    const recoveredTotalElement = document.getElementById('recovered-total');
    if (recoveredTotalElement) recoveredTotalElement.textContent = `¥${recoveredTotal.toFixed(2)}`;
    const remainingFundsElement = document.getElementById('remaining-funds');
    if (remainingFundsElement) remainingFundsElement.textContent = `¥${remainingFunds.toFixed(2)}`;
    const profitAmountElement = document.getElementById('profit-amount');
    if (profitAmountElement) profitAmountElement.textContent = `¥${profitAmount.toFixed(2)}`;
    const roiElement = document.getElementById('roi');
    if (roiElement) roiElement.textContent = `${roi.toFixed(1)}%`;
    const annualizedReturnElement = document.getElementById('annualized-return');
    if (annualizedReturnElement) annualizedReturnElement.textContent = `${annualizedReturn.toFixed(1)}%`;
    const profitGrowthRateElement = document.getElementById('profit-growth-rate');
    if (profitGrowthRateElement) profitGrowthRateElement.textContent = `${profitGrowthRate.toFixed(1)}%`;
    const expectedRecoveryTimeElement = document.getElementById('expected-recovery-time');
    if (expectedRecoveryTimeElement) expectedRecoveryTimeElement.textContent = expectedRecoveryTime;
}

// 更新投资管理的店铺选择器
function updateShopSelectForInvestment(data) {
    const shopSelect = document.getElementById('investment-shop-select');
    if (shopSelect) {
        // 保存当前选中的值
        const currentValue = shopSelect.value;
        
        // 清空并重新生成选项
        shopSelect.innerHTML = '';
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            shopSelect.appendChild(option);
        });
        
        // 恢复之前的选择或选择第一个店铺
        if (currentValue && data.shops.includes(currentValue)) {
            shopSelect.value = currentValue;
        } else if (data.shops.length > 0) {
            shopSelect.value = data.shops[0];
        }
        
        // 移除旧的事件监听器，避免重复绑定
        const newShopSelect = document.getElementById('investment-shop-select');
        if (newShopSelect) {
            // 使用事件委托或确保只绑定一次
            newShopSelect.onchange = function() {
                if (window.updateUI && window.app && window.app.data) {
                    window.updateUI(window.app.data);
                }
            };
        }
    }
}

// 更新投资人仪表盘UI
function updateInvestorDashboardUI(data) {
    updateInvestorDashboardShopSelect(data);
    updateInvestorOverview(data);
    updateInvestorDetailsTable(data);
    updateInvestorRecentDividends(data);
    updateInvestorTrendChart(data);
}

// 更新投资者仪表盘的店铺选择器
function updateInvestorDashboardShopSelect(data) {
    const shopSelect = document.getElementById('investor-dashboard-shop-select');
    if (shopSelect) {
        // 保存当前选中的值
        const currentValue = shopSelect.value;
        
        // 清空并重新生成选项
        shopSelect.innerHTML = '';
        data.shops.forEach(shop => {
            const option = document.createElement('option');
            option.value = shop;
            option.textContent = shop;
            shopSelect.appendChild(option);
        });
        
        // 恢复之前的选择或选择第一个店铺
        if (currentValue && data.shops.includes(currentValue)) {
            shopSelect.value = currentValue;
        } else if (data.shops.length > 0) {
            shopSelect.value = data.shops[0];
        }
        
        // 移除旧的事件监听器，避免重复绑定
        const newShopSelect = document.getElementById('investor-dashboard-shop-select');
        if (newShopSelect) {
            // 使用事件委托或确保只绑定一次
            newShopSelect.onchange = function() {
                if (window.updateUI && window.app && window.app.data) {
                    window.updateUI(window.app.data);
                }
            };
        }
    }
}

// 更新投资者概览
function updateInvestorOverview(data) {
    const investorDashboardShopSelectElement = document.getElementById('investor-dashboard-shop-select');
    const selectedShop = investorDashboardShopSelectElement ? investorDashboardShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    // 计算总投资金额
    const totalInvestment = shopData.investors.reduce((sum, investor) => sum + investor.initialInvestment, 0);
    // 计算已回笼资金
    const recoveredTotal = shopData.dividends ? shopData.dividends.reduce((sum, dividend) => sum + dividend.amount, 0) : 0;
    // 计算剩余需要回笼的资金
    const remainingToRecover = Math.max(0, totalInvestment - recoveredTotal);
    // 计算纯利润
    const totalProfit = Math.max(0, recoveredTotal - totalInvestment);
    // 计算投资回报率
    const roi = totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;
    
    // 计算年化收益率
    let annualizedReturn = 0;
    if (totalInvestment > 0 && shopData.dividends && shopData.dividends.length > 0) {
        // 计算投资周期（月）
        const sortedDividends = [...shopData.dividends].sort((a, b) => new Date(a.month || a.date) - new Date(b.month || b.date));
        if (sortedDividends.length > 0) {
            const firstDividendDate = new Date(sortedDividends[0].month || sortedDividends[0].date);
            const lastDividendDate = new Date(sortedDividends[sortedDividends.length - 1].month || sortedDividends[sortedDividends.length - 1].date);
            const monthsInvested = (lastDividendDate.getFullYear() - firstDividendDate.getFullYear()) * 12 + 
                                (lastDividendDate.getMonth() - firstDividendDate.getMonth()) + 1;
            
            if (monthsInvested > 0) {
                // 简单年化收益率计算
                annualizedReturn = (roi / monthsInvested) * 12;
            }
        }
    }
    
    // 计算盈利增长率
    let profitGrowthRate = 0;
    if (shopData.dividends && shopData.dividends.length >= 2) {
        // 按月份分组并排序
        const monthlyDividends = {};
        shopData.dividends.forEach(dividend => {
            const month = dividend.month || (dividend.date ? dividend.date.substring(0, 7) : '');
            if (month) {
                if (!monthlyDividends[month]) {
                    monthlyDividends[month] = 0;
                }
                monthlyDividends[month] += dividend.amount;
            }
        });
        
        const sortedMonths = Object.keys(monthlyDividends).sort();
        if (sortedMonths.length >= 2) {
            const firstMonthDividend = monthlyDividends[sortedMonths[0]];
            const lastMonthDividend = monthlyDividends[sortedMonths[sortedMonths.length - 1]];
            if (firstMonthDividend > 0) {
                profitGrowthRate = ((lastMonthDividend - firstMonthDividend) / firstMonthDividend) * 100;
            }
        }
    }
    
    // 计算预计回本时间
    let expectedRecoveryTime = '暂无分红记录';
    if (shopData.dividends && shopData.dividends.length > 0) {
        if (remainingToRecover <= 0) {
            expectedRecoveryTime = '已回本';
        } else {
            // 计算平均每月分红金额
            const monthlyDividends = {};
            shopData.dividends.forEach(dividend => {
                const month = dividend.month || (dividend.date ? dividend.date.substring(0, 7) : '');
                if (month) {
                    if (!monthlyDividends[month]) {
                        monthlyDividends[month] = 0;
                    }
                    monthlyDividends[month] += dividend.amount;
                }
            });
            
            const monthsWithDividends = Object.keys(monthlyDividends);
            if (monthsWithDividends.length > 0) {
                // 按月份排序
                const sortedMonths = monthsWithDividends.sort();
                
                // 计算最近3个月的平均分红（如果有）
                let avgMonthlyDividend = 0;
                let recentMonthsCount = 0;
                
                if (sortedMonths.length >= 3) {
                    // 取最近3个月的数据
                    const recentMonths = sortedMonths.slice(-3);
                    const recentDividends = recentMonths.map(month => monthlyDividends[month]);
                    avgMonthlyDividend = recentDividends.reduce((sum, val) => sum + val, 0) / recentMonths.length;
                    recentMonthsCount = 3;
                } else {
                    // 使用所有可用数据
                    const totalMonthlyDividends = Object.values(monthlyDividends).reduce((sum, val) => sum + val, 0);
                    avgMonthlyDividend = totalMonthlyDividends / monthsWithDividends.length;
                    recentMonthsCount = monthsWithDividends.length;
                }
                
                if (avgMonthlyDividend > 0) {
                    // 计算基础回本时间
                    const monthsNeeded = Math.ceil(remainingToRecover / avgMonthlyDividend);
                    
                    // 考虑趋势因素：如果最近3个月的分红呈上升趋势，调整预测
                    let adjustedMonthsNeeded = monthsNeeded;
                    if (sortedMonths.length >= 3) {
                        const recentMonths = sortedMonths.slice(-3);
                        const recentDividends = recentMonths.map(month => monthlyDividends[month]);
                        
                        // 计算趋势
                        const trend = recentDividends[2] - recentDividends[0];
                        if (trend > 0) {
                            // 分红呈上升趋势，调整回本时间
                            const trendFactor = 1 - Math.min(0.3, trend / avgMonthlyDividend);
                            adjustedMonthsNeeded = Math.ceil(monthsNeeded * trendFactor);
                        }
                    }
                    
                    // 格式化输出
                    if (adjustedMonthsNeeded <= 1) {
                        expectedRecoveryTime = '预计1个月内';
                    } else if (adjustedMonthsNeeded <= 6) {
                        expectedRecoveryTime = `预计${adjustedMonthsNeeded}个月内`;
                    } else if (adjustedMonthsNeeded <= 12) {
                        expectedRecoveryTime = `预计${Math.ceil(adjustedMonthsNeeded / 3)}个季度内`;
                    } else {
                        expectedRecoveryTime = `预计${Math.ceil(adjustedMonthsNeeded / 12)}年内`;
                    }
                    
                    // 添加置信度
                    const confidence = Math.min(100, recentMonthsCount * 33);
                    expectedRecoveryTime += ` (${confidence}% 置信度)`;
                } else {
                    expectedRecoveryTime = '需要更多分红数据';
                }
            } else {
                expectedRecoveryTime = '需要更多分红数据';
            }
        }
    }
    
    // 更新DOM元素
    const investorTotalInvestmentElement = document.getElementById('investor-total-investment');
    if (investorTotalInvestmentElement) investorTotalInvestmentElement.textContent = `¥${totalInvestment.toFixed(2)}`;
    const investorRecoveredTotalElement = document.getElementById('investor-recovered-total');
    if (investorRecoveredTotalElement) investorRecoveredTotalElement.textContent = `¥${recoveredTotal.toFixed(2)}`;
    const investorTotalProfitElement = document.getElementById('investor-total-profit');
    if (investorTotalProfitElement) investorTotalProfitElement.textContent = `¥${totalProfit.toFixed(2)}`;
    const investorRoiElement = document.getElementById('investor-roi');
    if (investorRoiElement) investorRoiElement.textContent = `${roi.toFixed(1)}%`;
    const investorAnnualizedReturnElement = document.getElementById('investor-annualized-return');
    if (investorAnnualizedReturnElement) investorAnnualizedReturnElement.textContent = `${annualizedReturn.toFixed(1)}%`;
    const investorProfitGrowthRateElement = document.getElementById('investor-profit-growth-rate');
    if (investorProfitGrowthRateElement) investorProfitGrowthRateElement.textContent = `${profitGrowthRate.toFixed(1)}%`;
    const investorExpectedRecoveryTimeElement = document.getElementById('investor-expected-recovery-time');
    if (investorExpectedRecoveryTimeElement) investorExpectedRecoveryTimeElement.textContent = expectedRecoveryTime;
}

// 更新股东投资详情表
function updateInvestorDetailsTable(data) {
    const tableBody = document.querySelector('#investor-details-table tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const investorDashboardShopSelectElement = document.getElementById('investor-dashboard-shop-select');
    const selectedShop = investorDashboardShopSelectElement ? investorDashboardShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    if (shopData.investors.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="6" style="text-align: center; color: #999;">暂无股东数据</td>';
        tableBody.appendChild(row);
        return;
    }
    
    shopData.investors.forEach(investor => {
        const row = document.createElement('tr');
        // 计算已回笼资金和回本进度
        const recovered = shopData.dividends ? shopData.dividends.filter(d => d.investor === investor.name).reduce((sum, d) => sum + d.amount, 0) : 0;
        const recoveryProgress = investor.initialInvestment > 0 ? (recovered / investor.initialInvestment) * 100 : 0;
        const status = recoveryProgress >= 100 ? '已回本' : '回本中';
        const profit = recovered - investor.initialInvestment;
        
        row.innerHTML = `
            <td>${investor.name}</td>
            <td>¥${investor.initialInvestment.toFixed(2)}</td>
            <td>¥${recovered.toFixed(2)}</td>
            <td>${recoveryProgress.toFixed(1)}%</td>
            <td>${status}</td>
            <td>¥${Math.max(0, profit).toFixed(2)}</td>
        `;
        tableBody.appendChild(row);
    });
}

// 更新最近分红记录
function updateInvestorRecentDividends(data) {
    const tableBody = document.querySelector('#investor-recent-dividends tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const investorDashboardShopSelectElement = document.getElementById('investor-dashboard-shop-select');
    const selectedShop = investorDashboardShopSelectElement ? investorDashboardShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    if (!shopData.dividends || shopData.dividends.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" style="text-align: center; color: #999;">暂无分红记录</td>';
        tableBody.appendChild(row);
        return;
    }
    
    // 按日期排序，显示最近的分红记录
    const recentDividends = [...shopData.dividends].sort((a, b) => new Date(b.date || b.month) - new Date(a.date || a.month)).slice(0, 10);
    
    recentDividends.forEach(dividend => {
        const row = document.createElement('tr');
        const date = dividend.date || dividend.month;
        row.innerHTML = `
            <td>${date}</td>
            <td>${dividend.investor}</td>
            <td>¥${dividend.amount.toFixed(2)}</td>
            <td>已发放</td>
        `;
        tableBody.appendChild(row);
    });
}

// 更新投资者趋势图表
function updateInvestorTrendChart(data) {
    const ctx = document.getElementById('investor-trend-chart');
    if (!ctx) return;
    
    const investorDashboardShopSelectElement = document.getElementById('investor-dashboard-shop-select');
    const selectedShop = investorDashboardShopSelectElement ? investorDashboardShopSelectElement.value : (data.shops[0] || '');
    const shopData = data.shopInvestments[selectedShop] || { investors: [], dividends: [] };
    
    if (!shopData.dividends || shopData.dividends.length === 0) {
        return;
    }
    
    // 按月份分组分红数据
    const monthlyDividends = {};
    shopData.dividends.forEach(dividend => {
        const month = dividend.month || (dividend.date ? dividend.date.substring(0, 7) : '');
        if (month) {
            if (!monthlyDividends[month]) {
                monthlyDividends[month] = 0;
            }
            monthlyDividends[month] += dividend.amount;
        }
    });
    
    // 准备图表数据
    const labels = Object.keys(monthlyDividends).sort();
    const values = labels.map(month => monthlyDividends[month]);
    
    const colors = window.charts.getChartColors();
    
    const config = {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: '分红金额',
                data: values,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '分红趋势',
                color: colors.text
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '¥' + value;
                        },
                        color: colors.text
                    },
                    grid: {
                        color: colors.grid
                    }
                },
                x: {
                    ticks: {
                        color: colors.text
                    },
                    grid: {
                        color: colors.grid
                    }
                }
            },
            legend: {
                labels: {
                    color: colors.text
                }
            }
        }
    };
    
    // 使用charts.js的lazyLoadChart函数
    if (window.charts && window.charts.lazyLoadChart) {
        window.charts.lazyLoadChart('investor-trend-chart', config);
    } else if (typeof Chart !== 'undefined') {
        const canvasContext = ctx.getContext('2d');
        if (canvasContext) {
            new Chart(canvasContext, config);
        }
    }
}

// 显示消息
function showMessage(message, type = 'success') {
    const messageContainer = document.getElementById('message-container');
    if (!messageContainer) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    messageContainer.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.ui = window.ui || {};
    window.ui.initTheme = initTheme;
    window.ui.updateUI = updateUI;
    window.ui.initCalendarView = initCalendarView;
    window.showMessage = showMessage;
}

// 仅在 Node.js 环境中导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { initTheme, updateUI };
}
