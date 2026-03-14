const { app, BrowserWindow, ipcMain, dialog, Menu, Notification } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const schedule = require('node-schedule');
const XLSX = require('xlsx');
const { promisify } = require('util');

const pipeline = promisify(require('stream').pipeline);

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    mainWindow.loadFile('index.html');

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}



app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
    if (mainWindow === null) createWindow();
});

// 数据文件路径
const dataPath = path.join(__dirname, 'reconciliation_data.json');
const backupDir = path.join(__dirname, 'backups');

// 确保数据文件存在
async function ensureDataFile() {
    try {
        await fs.access(dataPath);
    } catch (error) {
        await fs.writeFile(dataPath, JSON.stringify({
            records: [],
            categories: ['收入', '支出', '转账'],
            shops: ['默认店铺']
        }));
    }
}

// 确保备份目录存在
async function ensureBackupDir() {
    try {
        await fs.access(backupDir);
    } catch (error) {
        try {
            await fs.mkdir(backupDir, { recursive: true });
        } catch (mkdirError) {
            console.error('Failed to create backup directory:', mkdirError);
        }
    }
}

// 备份状态管理
let lastBackupTime = 0;
const MIN_BACKUP_INTERVAL = 60 * 60 * 1000; // 最小备份间隔：1小时

// 自动备份函数
async function backupData() {
    try {
        // 检查备份间隔，避免过于频繁的备份
        const now = Date.now();
        if (now - lastBackupTime < MIN_BACKUP_INTERVAL) {
            console.log('Backup skipped: Too soon since last backup');
            return;
        }
        
        // 确保备份目录存在
        await ensureBackupDir();
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(backupDir, `reconciliation_backup_${timestamp}.json`);
        
        // 检查数据文件是否存在
        try {
            await fs.access(dataPath);
        } catch (error) {
            console.error('Data file not found:', dataPath);
            return;
        }
        
        // 读取数据文件
        const data = await fs.readFile(dataPath, 'utf8');
        
        // 检查数据是否有变化（简单的大小检查）
        let shouldBackup = true;
        try {
            const backups = await fs.readdir(backupDir)
                .then(files => files.filter(file => file.startsWith('reconciliation_backup_')))
                .then(files => files.sort((a, b) => b.localeCompare(a)));
            
            if (backups.length > 0) {
                const latestBackupPath = path.join(backupDir, backups[0]);
                const latestBackupData = await fs.readFile(latestBackupPath, 'utf8');
                // 如果数据大小相同，可能没有变化，跳过备份
                if (data.length === latestBackupData.length) {
                    console.log('Backup skipped: No data changes detected');
                    shouldBackup = false;
                }
            }
        } catch (error) {
            console.error('Error checking latest backup:', error);
        }
        
        if (shouldBackup) {
            // 写入备份文件
            await fs.writeFile(backupPath, data);
            console.log(`Backup created: ${backupPath}`);
            lastBackupTime = now;
            
            // 清理旧备份（保留最近10个）
            try {
                const backups = await fs.readdir(backupDir)
                    .then(files => files.filter(file => file.startsWith('reconciliation_backup_')))
                    .then(files => files.sort((a, b) => b.localeCompare(a)));
                
                if (backups.length > 10) {
                    for (const file of backups.slice(10)) {
                        try {
                            await fs.unlink(path.join(backupDir, file));
                        } catch (unlinkError) {
                            console.error(`Failed to delete old backup ${file}:`, unlinkError);
                        }
                    }
                }
            } catch (cleanupError) {
                console.error('Error cleaning up old backups:', cleanupError);
            }
        }
    } catch (error) {
        console.error('Backup failed:', error);
    }
}

// 安排每日备份（每天凌晨1点）
schedule.scheduleJob('0 1 * * *', backupData);

// 检查上次备份时间
async function checkLastBackup() {
    try {
        const backups = await fs.readdir(backupDir)
            .then(files => files.filter(file => file.startsWith('reconciliation_backup_')))
            .then(files => files.sort((a, b) => b.localeCompare(a)));
        
        if (backups.length === 0) {
            return null;
        }
        
        const latestBackup = backups[0];
        const dateStr = latestBackup.replace('reconciliation_backup_', '').replace('.json', '');
        const correctedDateStr = dateStr.replace(/([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2})-([0-9]{2})-([0-9]{2})-([0-9]{3}Z)/, '$1:$2:$3.$4');
        return new Date(correctedDateStr);
    } catch (error) {
        console.error('Error checking last backup:', error);
        return null;
    }
}

// 发送备份提醒
async function sendBackupReminder() {
    const lastBackup = await checkLastBackup();
    if (!lastBackup) {
        return;
    }
    
    const now = new Date();
    const daysSinceBackup = (now - lastBackup) / (1000 * 60 * 60 * 24);
    
    if (daysSinceBackup >= 7) {
        if (Notification.isSupported()) {
            try {
                new Notification({
                    title: '数据备份提醒',
                    body: `您已经${Math.round(daysSinceBackup)}天没有备份数据了，建议立即备份以防止数据丢失。`
                }).show();
            } catch (error) {
                console.error('Failed to show notification:', error);
            }
        }
    }
}



// 应用启动时优化
app.on('ready', async () => {
    // 先创建窗口，确保快速显示
    createWindow();
    
    // 确保数据文件和备份目录存在
    await Promise.all([
        ensureDataFile(),
        ensureBackupDir()
    ]);
    
    // 延迟执行备份操作，避免阻塞启动
    setTimeout(async () => {
        await backupData();
        await sendBackupReminder();
    }, 2000);
    
    // 每天检查备份情况
    schedule.scheduleJob('0 12 * * *', sendBackupReminder);
});

// 读取数据
ipcMain.handle('read-data', async () => {
    try {
        const data = await fs.readFile(dataPath, 'utf8');
        const parsedData = JSON.parse(data);
        // 确保数据结构完整
        if (!parsedData.shops) {
            parsedData.shops = ['默认店铺'];
        }
        // 确保分类数据正确
        if (!parsedData.categories || parsedData.categories.length === 0) {
            parsedData.categories = ['收入', '支出', '转账'];
        }
        return parsedData;
    } catch (error) {
        console.error('读取数据失败:', error);
        return {
            records: [],
            categories: ['收入', '支出', '转账'],
            shops: ['默认店铺']
        };
    }
});

// 保存数据
ipcMain.handle('save-data', async (event, data) => {
    try {
        console.log('保存数据开始');
        console.log('数据路径:', dataPath);
        console.log('数据长度:', JSON.stringify(data).length);
        await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf8');
        console.log('保存成功');
        return true;
    } catch (error) {
        console.error('保存数据失败:', error);
        console.error('错误堆栈:', error.stack);
        return false;
    }
});

// 导出数据
ipcMain.handle('export-data', async () => {
    const { filePath } = await dialog.showSaveDialog({
        defaultPath: `reconciliation_${new Date().toISOString().slice(0, 10)}.json`,
        filters: [{ name: 'JSON Files', extensions: ['json'] }]
    });
    
    if (filePath) {
        try {
            const data = await fs.readFile(dataPath, 'utf8');
            await fs.writeFile(filePath, data);
            return true;
        } catch (error) {
            console.error('导出数据失败:', error);
            return false;
        }
    }
    return false;
});

// 导入数据
ipcMain.handle('import-data', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        filters: [{ name: 'JSON Files', extensions: ['json'] }]
    });
    
    if (filePaths && filePaths.length > 0) {
        try {
            const data = await fs.readFile(filePaths[0], 'utf8');
            const parsedData = JSON.parse(data);
            await fs.writeFile(dataPath, JSON.stringify(parsedData, null, 2));
            return true;
        } catch (error) {
            console.error('Import error:', error);
            return false;
        }
    }
    return false;
});

// 手动触发备份
ipcMain.handle('backup-now', async () => {
    await backupData();
    return true;
});

// 数据恢复（从备份）
ipcMain.handle('restore-data', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        defaultPath: backupDir,
        filters: [{ name: 'Backup Files', extensions: ['json'] }]
    });
    
    if (filePaths && filePaths.length > 0) {
        try {
            const data = await fs.readFile(filePaths[0], 'utf8');
            const parsedData = JSON.parse(data);
            
            // 验证数据格式
            if (!parsedData.records || !Array.isArray(parsedData.records)) {
                parsedData.records = [];
            }
            if (!parsedData.categories || !Array.isArray(parsedData.categories)) {
                parsedData.categories = ['收入', '支出', '转账'];
            }
            if (!parsedData.shops || !Array.isArray(parsedData.shops)) {
                parsedData.shops = ['默认店铺'];
            }
            
            await fs.writeFile(dataPath, JSON.stringify(parsedData, null, 2));
            return true;
        } catch (error) {
            console.error('Restore error:', error);
            return false;
        }
    }
    return false;
});

// 获取备份列表
ipcMain.handle('get-backups', async () => {
    try {
        const backups = await fs.readdir(backupDir)
            .then(files => files.filter(file => file.startsWith('reconciliation_backup_')))
            .then(files => files.sort((a, b) => b.localeCompare(a)))
            .then(files => files.map(file => {
                const dateStr = file.replace('reconciliation_backup_', '').replace('.json', '');
                // 修复日期格式：将'-'替换为':'以匹配ISO格式
                const correctedDateStr = dateStr.replace(/([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2})-([0-9]{2})-([0-9]{2})-([0-9]{3}Z)/, '$1:$2:$3.$4');
                return {
                    name: file,
                    path: path.join(backupDir, file),
                    date: new Date(correctedDateStr)
                };
            }));
        return backups;
    } catch (error) {
        console.error('Get backups error:', error);
        return [];
    }
});

// 导出Excel
ipcMain.handle('export-excel', async (event, reportData) => {
    const { filePath } = await dialog.showSaveDialog({
        defaultPath: `reconciliation_${new Date().toISOString().slice(0, 10)}.xlsx`,
        filters: [{ name: 'Excel Files', extensions: ['xlsx'] }]
    });
    
    if (filePath) {
        try {
            let records;
            if (reportData && reportData.records) {
                // 使用报表数据
                records = reportData.records;
            } else {
                // 使用默认数据
                const data = JSON.parse(await fs.readFile(dataPath, 'utf8'));
                records = data.records;
            }
            
            // 准备Excel数据
            const worksheetData = records.map(record => ({
                日期: record.date,
                店铺: record.shop,
                分类: record.category,
                金额: record.amount,
                描述: record.description
            }));
            
            // 创建工作簿和工作表
            const workbook = XLSX.utils.book_new();
            const worksheet = XLSX.utils.json_to_sheet(worksheetData);
            XLSX.utils.book_append_sheet(workbook, worksheet, '对账记录');
            
            // 如果是报表数据，添加汇总信息
            if (reportData && reportData.summary) {
                const summaryData = [
                    { 项目: '总收入', 金额: reportData.summary.income },
                    { 项目: '总支出', 金额: reportData.summary.expense },
                    { 项目: '净余额', 金额: reportData.summary.balance }
                ];
                const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
                XLSX.utils.book_append_sheet(workbook, summaryWorksheet, '汇总');
            }
            
            // 写入文件
            XLSX.writeFile(workbook, filePath);
            return true;
        } catch (error) {
            console.error('Export Excel error:', error);
            return false;
        }
    }
    return false;
});

// 导入Excel
ipcMain.handle('import-excel', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }]
    });
    
    if (filePaths && filePaths.length > 0) {
        try {
            const data = JSON.parse(await fs.readFile(dataPath, 'utf8'));
            const newRecords = [];
            
            // 读取Excel文件
            const workbook = XLSX.readFile(filePaths[0]);
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const excelData = XLSX.utils.sheet_to_json(worksheet);
            
            // 处理数据
            excelData.forEach(row => {
                newRecords.push({
                    id: Date.now() + Math.random(),
                    date: row['日期'] || row['date'],
                    shop: row['店铺'] || row['shop'],
                    category: row['分类'] || row['category'],
                    amount: parseFloat(row['金额'] || row['amount']),
                    description: row['描述'] || row['description']
                });
            });
            
            data.records = [...data.records, ...newRecords];
            await fs.writeFile(dataPath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            console.error('Import Excel error:', error);
            return false;
        }
    }
    return false;
});





