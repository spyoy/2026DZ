// 图表渲染逻辑

// 图表实例池
const chartInstances = {};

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
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    const ctx = document.getElementById(canvasId);
    if (!ctx) {
        return null;
    }
    const canvasContext = ctx.getContext('2d');
    if (!canvasContext) {
        return null;
    }
    chartInstances[canvasId] = new Chart(canvasContext, config);
    return chartInstances[canvasId];
}

// 懒加载图表
function lazyLoadChart(canvasId, config) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                getChartInstance(canvasId, config);
                observer.unobserve(entry.target);
            }
        });
    });
    const canvas = document.getElementById(canvasId);
    if (canvas) {
        observer.observe(canvas);
    }
}

// 更新所有图表
function updateCharts(data) {
    updateCategoryChart(data);
    updateTrendChart(data);
    updateForecastChart(data);
    updateShopChart(data);
    updateTrendComparisonChart(data);
    updateShopComparisonCharts(data);
    updateRadarChart(data);
    updateHeatmapChart(data);
    generateInsights(data);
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

// 导出到全局对象
if (typeof window !== 'undefined') {
    window.charts = window.charts || {};
    window.charts.updateCharts = updateCharts;
}

// 导出函数
module.exports = { updateCharts };
