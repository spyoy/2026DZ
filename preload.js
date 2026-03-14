const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    readData: () => ipcRenderer.invoke('read-data'),
    saveData: (data) => ipcRenderer.invoke('save-data', data),
    exportData: () => ipcRenderer.invoke('export-data'),
    importData: () => ipcRenderer.invoke('import-data'),
    restoreData: () => ipcRenderer.invoke('restore-data'),
    getBackups: () => ipcRenderer.invoke('get-backups'),
    backupNow: () => ipcRenderer.invoke('backup-now'),
    exportCsv: (data) => ipcRenderer.invoke('export-csv', data),
    importCsv: () => ipcRenderer.invoke('import-csv'),
    exportExcel: (data) => ipcRenderer.invoke('export-excel', data),
    importExcel: () => ipcRenderer.invoke('import-excel'),
    exportPdf: (data) => ipcRenderer.invoke('export-pdf', data),
    migrateData: (migrationData) => ipcRenderer.invoke('migrate-data', migrationData),
    getDataStats: () => ipcRenderer.invoke('get-data-stats'),
    login: (credentials) => ipcRenderer.invoke('login', credentials),
    register: (userData) => ipcRenderer.invoke('register', userData),
    getUsers: () => ipcRenderer.invoke('get-users'),
    deleteUser: (username) => ipcRenderer.invoke('delete-user', username),
    createTeam: (teamData) => ipcRenderer.invoke('create-team', teamData),
    joinTeam: (teamData) => ipcRenderer.invoke('join-team', teamData),
    getMyTeams: (username) => ipcRenderer.invoke('get-my-teams', username),
    getTeam: (teamId) => ipcRenderer.invoke('get-team', teamId),
    addTeamMember: (memberData) => ipcRenderer.invoke('add-team-member', memberData),
    removeTeamMember: (memberData) => ipcRenderer.invoke('remove-team-member', memberData),
    leaveTeam: (teamData) => ipcRenderer.invoke('leave-team', teamData)
});