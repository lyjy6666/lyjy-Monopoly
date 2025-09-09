/**
 * 大富翁电子算账系统 - JavaScript逻辑
 */

// 全局变量
let players = []; // 玩家数组
let transactionHistory = []; // 交易历史
let moneyChart = null; // 资金分布图表

// DOM元素
const playerSetupSection = document.getElementById('player-setup');
const gameInterfaceSection = document.getElementById('game-interface');
const playerCountSelect = document.getElementById('player-count');
const initialMoneyInput = document.getElementById('initial-money');
const playerNamesContainer = document.getElementById('player-names-container');
const startGameButton = document.getElementById('start-game');
const backToSetupButton = document.getElementById('back-to-setup');
const playersTableBody = document.getElementById('players-table-body');
const transactionPlayerSelect = document.getElementById('transaction-player');
const transactionTypeSelect = document.getElementById('transaction-type');
const transactionAmountInput = document.getElementById('transaction-amount');
const transactionUnitSelect = document.getElementById('transaction-unit');
const confirmTransactionButton = document.getElementById('confirm-transaction');
const transactionHistoryBody = document.getElementById('transaction-history-body');
const clearHistoryButton = document.getElementById('clear-history');
const themeToggleButton = document.getElementById('theme-toggle');
const helpButton = document.getElementById('help-button');
const helpModal = document.getElementById('help-modal');
const closeHelpModalButton = document.getElementById('close-help-modal');
const helpModalBackdrop = document.getElementById('help-modal-backdrop');

// 初始化函数
function init() {
    // 生成玩家名称输入框
    generatePlayerNameInputs();
    
    // 事件监听
    playerCountSelect.addEventListener('change', generatePlayerNameInputs);
    startGameButton.addEventListener('click', startGame);
    backToSetupButton.addEventListener('click', backToSetup);
    confirmTransactionButton.addEventListener('click', processTransaction);
    clearHistoryButton.addEventListener('click', clearTransactionHistory);
    themeToggleButton.addEventListener('click', toggleTheme);
    
    // 帮助模态框事件
    helpButton.addEventListener('click', () => helpModal.classList.remove('hidden'));
    closeHelpModalButton.addEventListener('click', () => helpModal.classList.add('hidden'));
    helpModalBackdrop.addEventListener('click', () => helpModal.classList.add('hidden'));
}

// 生成玩家名称输入框
function generatePlayerNameInputs() {
    const playerCount = parseInt(playerCountSelect.value);
    playerNamesContainer.innerHTML = '';
    
    for (let i = 1; i <= playerCount; i++) {
        const playerInputGroup = document.createElement('div');
        playerInputGroup.className = 'mb-4';
        playerInputGroup.innerHTML = `
            <label for="player-${i}-name" class="block text-sm font-medium text-gray-700 mb-2">玩家 ${i} 名称</label>
            <div class="relative">
                <input type="text" id="player-${i}-name" value="玩家${i}" class="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all-300">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i class="fa fa-user text-gray-400"></i>
                </div>
            </div>
        `;
        playerNamesContainer.appendChild(playerInputGroup);
    }
}

// 开始游戏
function startGame() {
    const playerCount = parseInt(playerCountSelect.value);
    const initialMoney = parseInt(initialMoneyInput.value);
    
    // 重置玩家数组和交易历史
    players = [];
    transactionHistory = [];
    
    // 创建玩家
    for (let i = 1; i <= playerCount; i++) {
        const playerName = document.getElementById(`player-${i}-name`).value || `玩家${i}`;
        players.push({
            id: i,
            name: playerName,
            money: initialMoney,
            color: getRandomColor() // 为每个玩家分配一个随机颜色用于图表
        });
    }
    
    // 更新UI
    updatePlayersTable();
    updateTransactionPlayerSelect();
    updateMoneyChart();
    
    // 显示游戏界面，隐藏设置界面
    playerSetupSection.classList.add('hidden');
    gameInterfaceSection.classList.remove('hidden');
    
    // 添加初始交易记录
    addTransactionRecord('系统', '初始化账户', initialMoney);
}

// 返回设置界面
function backToSetup() {
    // 显示设置界面，隐藏游戏界面
    playerSetupSection.classList.remove('hidden');
    gameInterfaceSection.classList.add('hidden');
    
    // 重置图表
    if (moneyChart) {
        moneyChart.destroy();
        moneyChart = null;
    }
}

// 格式化金额显示（K和M单位）
function formatMoney(amount) {
    if (amount >= 1000000) {
        return (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
        return (amount / 1000).toFixed(1) + 'K';
    } else {
        return amount.toString();
    }
}

// 更新玩家表格
function updatePlayersTable() {
    playersTableBody.innerHTML = '';
    
    // 按资金排序（降序）
    const sortedPlayers = [...players].sort((a, b) => b.money - a.money);
    
    sortedPlayers.forEach((player, index) => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-all-300';
        
        // 根据排名添加不同的样式
        let rankIcon = '';
        if (index === 0) rankIcon = '<i class="fa fa-trophy text-yellow-500 ml-1"></i>';
        else if (index === 1) rankIcon = '<i class="fa fa-trophy text-gray-400 ml-1"></i>';
        else if (index === 2) rankIcon = '<i class="fa fa-trophy text-yellow-700 ml-1"></i>';
        
        row.innerHTML = `
            <td class="px-4 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="w-3 h-3 rounded-full mr-2" style="background-color: ${player.color}"></div>
                    <div class="font-medium text-gray-900">${player.name}</div>
                    ${rankIcon}
                </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-gray-900 font-semibold">¥${formatMoney(player.money)}</div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button class="text-blue-600 hover:text-blue-900 transition-colors" onclick="quickDeposit(${player.id})">
                        <i class="fa fa-plus-circle"></i> 存款
                    </button>
                    <button class="text-red-600 hover:text-red-900 transition-colors" onclick="quickWithdraw(${player.id})">
                        <i class="fa fa-minus-circle"></i> 扣款
                    </button>
                </div>
            </td>
        `;
        
        playersTableBody.appendChild(row);
    });
}

// 更新交易玩家选择器
function updateTransactionPlayerSelect() {
    transactionPlayerSelect.innerHTML = '';
    
    players.forEach(player => {
        const option = document.createElement('option');
        option.value = player.id;
        option.textContent = player.name;
        transactionPlayerSelect.appendChild(option);
    });
}

// 更新资金分布图表
function updateMoneyChart() {
    const ctx = document.getElementById('money-chart').getContext('2d');
    
    // 准备图表数据
    const playerNames = players.map(player => player.name);
    const playerMoney = players.map(player => player.money);
    const playerColors = players.map(player => player.color);
    
    // 如果图表已存在，先销毁
    if (moneyChart) {
        moneyChart.destroy();
    }
    
    // 创建新图表
    moneyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: playerNames,
            datasets: [{
                data: playerMoney,
                backgroundColor: playerColors,
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ¥${formatMoney(value)} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '60%',
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

// 处理交易
function processTransaction() {
    const playerId = parseInt(transactionPlayerSelect.value);
    const transactionType = transactionTypeSelect.value;
    const amount = parseInt(transactionAmountInput.value);
    const unit = parseInt(transactionUnitSelect.value);
    
    // 验证输入
    if (isNaN(amount) || amount <= 0) {
        showNotification('请输入有效的金额', 'error');
        return;
    }
    
    // 计算实际金额（考虑单位）
    const actualAmount = amount * unit;
    
    // 找到对应的玩家
    const player = players.find(p => p.id === playerId);
    if (!player) return;
    
    // 处理扣款操作
    if (transactionType === 'withdraw' && player.money < actualAmount) {
        showNotification(`${player.name} 余额不足`, 'error');
        return;
    }
    
    // 更新玩家资金
    if (transactionType === 'deposit') {
        player.money += actualAmount;
    } else {
        player.money -= actualAmount;
    }
    
    // 更新UI
    updatePlayersTable();
    updateMoneyChart();
    
    // 添加交易记录
    addTransactionRecord(player.name, transactionType === 'deposit' ? '存款' : '扣款', actualAmount);
    
    // 清空输入框
    transactionAmountInput.value = '';
    
    // 格式化显示金额
    const displayAmount = formatMoney(actualAmount);
    
    // 显示成功通知
    showNotification(`${transactionType === 'deposit' ? '存款' : '扣款'}成功: ${player.name} ¥${displayAmount}`, 'success');
}

// 添加交易记录
function addTransactionRecord(playerName, type, amount) {
    const now = new Date();
    const formattedDateTime = `${now.getFullYear()}-${padZero(now.getMonth() + 1)}-${padZero(now.getDate())} ${padZero(now.getHours())}:${padZero(now.getMinutes())}:${padZero(now.getSeconds())}`;
    
    transactionHistory.unshift({
        id: transactionHistory.length + 1,
        dateTime: formattedDateTime,
        playerName: playerName,
        type: type,
        amount: amount
    });
    
    // 更新交易历史表格
    updateTransactionHistoryTable();
}

// 更新交易历史表格
function updateTransactionHistoryTable() {
    transactionHistoryBody.innerHTML = '';
    
    // 限制显示的交易记录数量
    const displayHistory = transactionHistory.slice(0, 20);
    
    displayHistory.forEach(record => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-all-300';
        
        const isDeposit = record.type === '存款';
        
        row.innerHTML = `
            <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                ${record.dateTime}
            </td>
            <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-medium text-gray-900">${record.playerName}</div>
            </td>
            <td class="px-4 py-3 whitespace-nowrap">
                <span class="px-2 py-1 text-xs font-semibold rounded-full ${isDeposit ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${record.type}
                </span>
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-sm font-medium ${isDeposit ? 'text-green-600' : 'text-red-600'}">
                ${isDeposit ? '+' : '-'}¥${formatMoney(record.amount)}
            </td>
        `;
        
        transactionHistoryBody.appendChild(row);
    });
}

// 清空交易历史
function clearTransactionHistory() {
    if (confirm('确定要清空所有交易历史吗？')) {
        transactionHistory = [];
        updateTransactionHistoryTable();
        showNotification('交易历史已清空', 'success');
    }
}

// 快速存款
function quickDeposit(playerId) {
    const amount = prompt('请输入存款金额（K表示千，M表示百万）：');
    if (amount === null || isNaN(amount) || parseInt(amount) <= 0) {
        return;
    }
    
    const player = players.find(p => p.id === playerId);
    if (player) {
        player.money += parseInt(amount);
        updatePlayersTable();
        updateMoneyChart();
        addTransactionRecord(player.name, '存款', parseInt(amount));
        showNotification(`存款成功: ${player.name} ¥${formatMoney(parseInt(amount))}`, 'success');
    }
}

// 快速扣款
function quickWithdraw(playerId) {
    const amount = prompt('请输入扣款金额（K表示千，M表示百万）：');
    if (amount === null || isNaN(amount) || parseInt(amount) <= 0) {
        return;
    }
    
    const player = players.find(p => p.id === playerId);
    if (player) {
        if (player.money < parseInt(amount)) {
            showNotification(`${player.name} 余额不足`, 'error');
            return;
        }
        
        player.money -= parseInt(amount);
        updatePlayersTable();
        updateMoneyChart();
        addTransactionRecord(player.name, '扣款', parseInt(amount));
        showNotification(`扣款成功: ${player.name} ¥${formatMoney(parseInt(amount))}`, 'success');
    }
}

// 切换主题
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDarkTheme = document.body.classList.contains('dark-theme');
    
    // 更新图标
    const themeIcon = themeToggleButton.querySelector('i');
    if (isDarkTheme) {
        themeIcon.classList.remove('fa-moon-o');
        themeIcon.classList.add('fa-sun-o');
    } else {
        themeIcon.classList.remove('fa-sun-o');
        themeIcon.classList.add('fa-moon-o');
    }
    
    // 这里可以添加更多主题切换逻辑
}

// 显示通知
function showNotification(message, type = 'info') {
    // 检查是否已存在通知元素，如果有则移除
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // 创建新的通知元素
    const notification = document.createElement('div');
    notification.className = `notification fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out translate-y-0 opacity-0 z-50`;
    
    // 设置通知类型样式
    if (type === 'success') {
        notification.classList.add('bg-green-50', 'text-green-800', 'border-l-4', 'border-green-500');
        notification.innerHTML = `<i class="fa fa-check-circle mr-2"></i>${message}`;
    } else if (type === 'error') {
        notification.classList.add('bg-red-50', 'text-red-800', 'border-l-4', 'border-red-500');
        notification.innerHTML = `<i class="fa fa-times-circle mr-2"></i>${message}`;
    } else {
        notification.classList.add('bg-blue-50', 'text-blue-800', 'border-l-4', 'border-blue-500');
        notification.innerHTML = `<i class="fa fa-info-circle mr-2"></i>${message}`;
    }
    
    // 添加到body
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.classList.remove('translate-y-0', 'opacity-0');
        notification.classList.add('translate-y-0', 'opacity-100');
    }, 10);
    
    // 3秒后隐藏通知
    setTimeout(() => {
        notification.classList.remove('translate-y-0', 'opacity-100');
        notification.classList.add('translate-y-0', 'opacity-0');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 工具函数：在数字前面补零
function padZero(num) {
    return num < 10 ? '0' + num : num;
}

// 工具函数：获取随机颜色
function getRandomColor() {
    const colors = [
        '#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6',
        '#14B8A6', '#F97316', '#84CC16', '#EF4444', '#06B6D4',
        '#6366F1', '#8B5CF6', '#D946EF', '#EC4899', '#F43F5E'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// 将quickDeposit和quickWithdraw函数暴露到全局，以便在HTML中直接调用
window.quickDeposit = quickDeposit;
window.quickWithdraw = quickWithdraw;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);