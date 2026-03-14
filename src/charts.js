// 图表渲染逻辑

// 图表实例池
const chartInstances = {};
// 图表配置缓存
const chartConfigs = {};
// 交集观察器实例
const intersectionObservers = {};

// 获取当前主题的图表颜色
function getChartColors() {
    const isDark = document.body.classList.contains('dark-theme');
    return {
        text: isDark ? '#e0e0e0' : '#333',
        grid: isDark ? '#444' : '#ddd',
        income: 'rgba(75, 192, 192, 0.6)',
        expense: 'rgba(255, 99, 132, 0.6)',
        balance: 'rgba(54, 162, 235, 0.6)',
        profit: 'rgba(54, 162, 235, 0.6)',
        profitRate: 'rgba(255, 206, 86, 0.6)'
    };
}

// 获取或创建图表实例
function getChartInstance(canvasId, config) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) {
        return null;
    }
    const canvasContext = ctx.getContext('2d');
    if (!canvasContext) {
        return null;
    }
    
    // 如果图表实例已存在，更新配置而不是销毁重建
    if (chartInstances[canvasId]) {
        try {
            chartInstances[canvasId].data = config.data;
            chartInstances[canvasId].options = config.options;
            chartInstances[canvasId].update('none'); // 使用'none'动画模式提高性能
            return chartInstances[canvasId];
        } catch (error) {
            // 如果更新失败，销毁并重新创建
            chartInstances[canvasId].destroy();
        }
    }
    
    // 创建新的图表实例
    chartInstances[canvasId] = new Chart(canvasContext, config);
    return chartInstances[canvasId];
}

// 懒加载图表
function lazyLoadChart(canvasId, config) {
    // 缓存配置
    chartConfigs[canvasId] = config;
    
    // 如果已经有观察器，先清理
    if (intersectionObservers[canvasId]) {
        intersectionObservers[canvasId].disconnect();
    }
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                getChartInstance(canvasId, config);
                // 只观察一次
                observer.unobserve(entry.target);
                delete intersectionObservers[canvasId];
            }
        });
    }, {
        threshold: 0.1 // 当元素10%可见时触发
    });
    
    const canvas = document.getElementById(canvasId);
    if (canvas) {
        observer.observe(canvas);
        intersectionObservers[canvasId] = observer;
    }
}

// 更新所有图表
function updateCharts(data) {
    // 批量更新图表，避免频繁DOM操作
    requestAnimationFrame(() => {
        updateCategoryChart(data);
        updateTrendChart(data);
        updateForecastChart(data);
        updateShopChart(data);
        updateTrendComparisonChart(data);
        updateShopComparisonCharts(data);
        updateRadarChart(data);
        updateHeatmapChart(data);
        updateInvestmentChart(data);
        updateDividendChart(data);
        generateInsights(data);
    });
}

// 清理图表实例
function cleanupCharts() {
    Object.values(chartInstances).forEach(chart => {
        try {
            chart.destroy();
        } catch (error) {
            console.error('Error destroying chart:', error);
        }
    });
    Object.values(intersectionObservers).forEach(observer => {
        observer.disconnect();
    });
    Object.keys(chartInstances).forEach(key => delete chartInstances[key]);
    Object.keys(intersectionObservers).forEach(key => delete intersectionObservers[key]);
}

// 更新分类图表
function updateCategoryChart(data) {
    const ctx = document.getElementById('category-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    const categoryData = {};
    data.records.forEach(record => {
        if (!categoryData[record.category]) {
            categoryData[record.category] = 0;
        }
        categoryData[record.category] += record.amount;
    });
    
    const labels = Object.keys(categoryData);
    const values = Object.values(categoryData);
    
    const config = {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(153, 102, 255, 0.6)'
                ],
                borderColor: [
                    'rgba(75, 192, 192, 1)',
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(153, 102, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '分类占比',
                color: colors.text
            },
            legend: {
                labels: {
                    color: colors.text
                }
            }
        }
    };
    
    lazyLoadChart('category-chart', config);
}

// 更新趋势图表
function updateTrendChart(data) {
    const ctx = document.getElementById('trend-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按日期分组数据
    const dailyData = {};
    data.records.forEach(record => {
        if (!dailyData[record.date]) {
            dailyData[record.date] = { income: 0, expense: 0 };
        }
        if (record.category === '收入') {
            dailyData[record.date].income += record.amount;
        } else if (record.category === '支出') {
            dailyData[record.date].expense += record.amount;
        }
    });
    
    // 排序日期
    const sortedDates = Object.keys(dailyData).sort();
    const incomeValues = sortedDates.map(date => dailyData[date].income);
    const expenseValues = sortedDates.map(date => dailyData[date].expense);
    
    const config = {
        type: 'line',
        data: {
            labels: sortedDates,
            datasets: [
                {
                    label: '收入',
                    data: incomeValues,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    tension: 0.1
                },
                {
                    label: '支出',
                    data: expenseValues,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '收支趋势',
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
    
    lazyLoadChart('trend-chart', config);
}

// 更新预测图表
function updateForecastChart(data) {
    const ctx = document.getElementById('forecast-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 简单的预测逻辑
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentExpenses = data.records
        .filter(record => record.category === '支出')
        .filter(record => new Date(record.date) >= thirtyDaysAgo)
        .map(record => record.amount);
    
    let predictedExpense = 0;
    if (recentExpenses.length > 0) {
        const averageExpense = recentExpenses.reduce((sum, amount) => sum + amount, 0) / recentExpenses.length;
        predictedExpense = averageExpense * 30; // 预测一个月的支出
    }
    
    const config = {
        type: 'bar',
        data: {
            labels: ['实际支出', '预测支出'],
            datasets: [{
                label: '金额',
                data: [
                    data.records.filter(r => r.category === '支出').reduce((sum, r) => sum + r.amount, 0),
                    predictedExpense
                ],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '支出预测',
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
    
    lazyLoadChart('forecast-chart', config);
}

// 更新店铺图表
function updateShopChart(data) {
    const ctx = document.getElementById('shop-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按店铺分组数据
    const shopData = {};
    data.records.forEach(record => {
        if (!shopData[record.shop]) {
            shopData[record.shop] = { income: 0, expense: 0 };
        }
        if (record.category === '收入') {
            shopData[record.shop].income += record.amount;
        } else if (record.category === '支出') {
            shopData[record.shop].expense += record.amount;
        }
    });
    
    const labels = Object.keys(shopData);
    const incomeValues = labels.map(shop => shopData[shop].income);
    const expenseValues = labels.map(shop => shopData[shop].expense);
    
    const config = {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '收入',
                    data: incomeValues,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                },
                {
                    label: '支出',
                    data: expenseValues,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '店铺业绩分析',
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
    
    lazyLoadChart('shop-chart', config);
}

// 更新趋势对比图表
function updateTrendComparisonChart(data) {
    const ctx = document.getElementById('trend-comparison-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按月份分组数据
    const monthlyData = {};
    data.records.forEach(record => {
        const month = record.date.substring(0, 7); // YYYY-MM
        if (!monthlyData[month]) {
            monthlyData[month] = { income: 0, expense: 0 };
        }
        if (record.category === '收入') {
            monthlyData[month].income += record.amount;
        } else if (record.category === '支出') {
            monthlyData[month].expense += record.amount;
        }
    });
    
    // 排序月份
    const sortedMonths = Object.keys(monthlyData).sort();
    const incomeValues = sortedMonths.map(month => monthlyData[month].income);
    const expenseValues = sortedMonths.map(month => monthlyData[month].expense);
    
    const config = {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [
                {
                    label: '收入',
                    data: incomeValues,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    tension: 0.1
                },
                {
                    label: '支出',
                    data: expenseValues,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '月度趋势对比',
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
    
    lazyLoadChart('trend-comparison-chart', config);
}

// 更新店铺对比图表
function updateShopComparisonCharts(data) {
    updateShopComparisonChart(data);
    updateShopDetailedComparisonChart(data);
}

// 更新店铺对比图表（主图表）
function updateShopComparisonChart(data) {
    const ctx = document.getElementById('shop-comparison-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按店铺计算总收入
    const shopIncome = {};
    data.records.forEach(record => {
        if (record.category === '收入') {
            if (!shopIncome[record.shop]) {
                shopIncome[record.shop] = 0;
            }
            shopIncome[record.shop] += record.amount;
        }
    });
    
    const labels = Object.keys(shopIncome);
    const values = Object.values(shopIncome);
    
    const config = {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '总收入',
                data: values,
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '店铺收入对比',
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
    
    lazyLoadChart('shop-comparison-chart', config);
}

// 更新店铺详细对比图表（收入支出对比）
function updateShopDetailedComparisonChart(data) {
    const ctx = document.getElementById('shop-detailed-comparison-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按店铺分组数据
    const shopData = {};
    data.records.forEach(record => {
        if (!shopData[record.shop]) {
            shopData[record.shop] = { income: 0, expense: 0 };
        }
        if (record.category === '收入') {
            shopData[record.shop].income += record.amount;
        } else if (record.category === '支出') {
            shopData[record.shop].expense += record.amount;
        }
    });
    
    const labels = Object.keys(shopData);
    const incomeValues = labels.map(shop => shopData[shop].income);
    const expenseValues = labels.map(shop => shopData[shop].expense);
    
    const config = {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '收入',
                    data: incomeValues,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                },
                {
                    label: '支出',
                    data: expenseValues,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '店铺收支对比',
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
    
    lazyLoadChart('shop-detailed-comparison-chart', config);
}

// 更新雷达图
function updateRadarChart(data) {
    const ctx = document.getElementById('radar-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 按分类计算金额
    const categoryData = {};
    data.records.forEach(record => {
        if (!categoryData[record.category]) {
            categoryData[record.category] = 0;
        }
        categoryData[record.category] += record.amount;
    });
    
    const labels = Object.keys(categoryData);
    const values = Object.values(categoryData);
    
    const config = {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: '金额',
                data: values,
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(54, 162, 235, 1)'
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '分类分布',
                color: colors.text
            },
            scales: {
                r: {
                    angleLines: {
                        color: colors.grid
                    },
                    grid: {
                        color: colors.grid
                    },
                    pointLabels: {
                        color: colors.text
                    },
                    ticks: {
                        backdropColor: 'transparent',
                        color: colors.text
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
    
    lazyLoadChart('radar-chart', config);
}

// 更新热力图
function updateHeatmapChart(data) {
    // 热力图实现较为复杂，这里仅作为占位符
    console.log('Updating heatmap chart');
}

// 生成洞察
function generateInsights(data) {
    // 简单的洞察生成逻辑
    console.log('Generating insights');
}

// 更新投资图表
function updateInvestmentChart(data) {
    const ctx = document.getElementById('investment-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 获取当前选中的店铺
    const investmentShopSelectElement = document.getElementById('investment-shop-select');
    const selectedShop = investmentShopSelectElement ? investmentShopSelectElement.value : (data.shops[0] || '');
    
    // 检查是否有店铺投资数据
    if (!data.shopInvestments || !data.shopInvestments[selectedShop] || !data.shopInvestments[selectedShop].investors || data.shopInvestments[selectedShop].investors.length === 0) {
        return;
    }
    
    const investors = data.shopInvestments[selectedShop].investors;
    const labels = investors.map(investor => investor.name);
    const values = investors.map(investor => investor.initialInvestment);
    
    // 生成不同的颜色
    const backgroundColors = [
        'rgba(75, 192, 192, 0.6)',
        'rgba(255, 99, 132, 0.6)',
        'rgba(54, 162, 235, 0.6)',
        'rgba(255, 206, 86, 0.6)',
        'rgba(153, 102, 255, 0.6)',
        'rgba(255, 159, 64, 0.6)'
    ];
    
    const borderColors = [
        'rgba(75, 192, 192, 1)',
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)'
    ];
    
    const config = {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: backgroundColors.slice(0, labels.length),
                borderColor: borderColors.slice(0, labels.length),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            title: {
                display: true,
                text: '股东投资占比',
                color: colors.text
            },
            legend: {
                labels: {
                    color: colors.text
                }
            },
            tooltips: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = Math.round((value / total) * 100);
                        return `${label}: ¥${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        }
    };
    
    lazyLoadChart('investment-chart', config);
}

// 更新分红图表
function updateDividendChart(data) {
    const ctx = document.getElementById('dividend-chart');
    if (!ctx) return;
    
    const colors = getChartColors();
    
    // 获取当前选中的店铺
    const investmentShopSelectElement = document.getElementById('investment-shop-select');
    const selectedShop = investmentShopSelectElement ? investmentShopSelectElement.value : (data.shops[0] || '');
    
    // 检查是否有店铺投资数据
    if (!data.shopInvestments || !data.shopInvestments[selectedShop] || !data.shopInvestments[selectedShop].dividends || data.shopInvestments[selectedShop].dividends.length === 0) {
        return;
    }
    
    const dividends = data.shopInvestments[selectedShop].dividends;
    // 按日期排序
    dividends.sort((a, b) => new Date(a.date || a.month) - new Date(b.date || b.month));
    
    const labels = dividends.map(dividend => dividend.date || dividend.month);
    const values = dividends.map(dividend => dividend.amount);
    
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
                text: '分红历史趋势',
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
    
    lazyLoadChart('dividend-chart', config);
}

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.charts = window.charts || {};
    window.charts.updateCharts = updateCharts;
    window.charts.lazyLoadChart = lazyLoadChart;
    window.charts.getChartColors = getChartColors;
    window.charts.getChartInstance = getChartInstance;
}

// 仅在 Node.js 环境中导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { updateCharts };
}
