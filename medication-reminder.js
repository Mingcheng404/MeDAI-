// medication-reminder.js
// 翻译对象
const translations = {
    en: {
        back: "Back",
        chinese: "中文",
        english: "EN",
        medication_reminder: "Medication Reminder",
        set_medication_plan: "Set your medication plan",
        medication_settings: "Medication Settings",
        medication_name_optional: "Medication Name (Optional)",
        doses_per_day: "Doses Per Day",
        times: "times",
        dose_interval: "Dose Interval",
        seconds: "seconds",
        test: "test",
        hour: "hour",
        hours: "hours",
        start_time: "Start Time",
        start_medication_reminder: "Start Medication Reminder",
        medication_reminder_status: "Medication Reminder Status",
        unspecified_medication: "Unspecified Medication",
        total_doses: "Total Doses",
        completed: "Completed",
        remaining: "Remaining",
        medication_history: "Medication History",
        mark_as_taken: "Mark as Taken",
        restart_medication: "Restart Medication",
        reset_reminder: "Reset Reminder",
        medication_time: "Medication Time!",
        take_medication_prompt: "Please take your medication promptly",
        close: "Close",
        taken: "Taken",
        planned_time: "Planned Time",
        restart: "Restart",
        all_medication_completed: "All medication completed",
        restart_tomorrow: "Please restart tomorrow",
        reset_success: "Reset successful",
        weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        medication_schedule: "Medication Schedule",
        current_time: "Current Time",
        monday: "Monday",
        tuesday: "Tuesday",
        wednesday: "Wednesday",
        thursday: "Thursday",
        friday: "Friday",
        saturday: "Saturday",
        sunday: "Sunday",
        today: "Today",
        confirm_restart: "Confirm Restart",
        confirm_restart_message: "Are you sure you want to restart the medication plan? This will reset all progress.",
        confirm: "Confirm",
        cancel: "Cancel"
    },
    zh: {
        back: "返回",
        chinese: "中文",
        english: "EN",
        medication_reminder: "用藥提醒",
        set_medication_plan: "設置您的用藥計劃",
        medication_settings: "用藥設置",
        medication_name_optional: "藥物名稱（可選）",
        doses_per_day: "每日用藥次數",
        times: "次",
        dose_interval: "用藥間隔",
        seconds: "秒",
        test: "測試",
        hour: "小時",
        hours: "小時",
        start_time: "開始時間",
        start_medication_reminder: "開始用藥提醒",
        medication_reminder_status: "用藥提醒狀態",
        unspecified_medication: "未指定藥物",
        total_doses: "總用藥次數",
        completed: "已完成",
        remaining: "剩餘次數",
        medication_history: "用藥記錄",
        mark_as_taken: "標記為已用藥",
        restart_medication: "重新繼續服藥",
        reset_reminder: "重置提醒",
        medication_time: "用藥時間到！",
        take_medication_prompt: "請及時服用您的藥物",
        close: "關閉",
        taken: "已用藥",
        planned_time: "計劃時間",
        restart: "重新開始",
        all_medication_completed: "今日用藥已完成",
        restart_tomorrow: "請明日重新開始",
        reset_success: "重置成功",
        weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
        medication_schedule: "用藥計劃",
        current_time: "當前時間",
        monday: "星期一",
        tuesday: "星期二",
        wednesday: "星期三",
        thursday: "星期四",
        friday: "星期五",
        saturday: "星期六",
        sunday: "星期日",
        today: "今天",
        confirm_restart: "重新開始服藥計劃",
        confirm_restart_message: "您確定要重新開始服藥計劃嗎？這將重置所有進度。",
        confirm: "確認",
        cancel: "取消"
    }
};

// 当前语言设置
let currentLang = 'zh';

// DOM元素
const startReminderBtn = document.getElementById('start-reminder');
const reminderDisplay = document.getElementById('reminder-display');
const totalDosesElement = document.getElementById('total-doses');
const completedDosesElement = document.getElementById('completed-doses');
const remainingDosesElement = document.getElementById('remaining-doses');
const markTakenBtn = document.getElementById('mark-taken');
const resetBtn = document.getElementById('reset-reminder');
const restartBtn = document.getElementById('restart-reminder');
const historyItems = document.getElementById('history-items');
const notification = document.getElementById('reminder-notification');
const progressBar = document.getElementById('dose-progress-bar');
const closeNotificationBtn = document.getElementById('close-notification');
const medNameElement = document.getElementById('current-med-name');
const notificationTitle = document.getElementById('notification-title');
const notificationMessage = document.getElementById('notification-message');
const langButtons = document.querySelectorAll('.lang-btn');
const calendarBody = document.getElementById('calendar-body');
const currentTimeLine = document.getElementById('current-time-line');
const restartConfirmation = document.getElementById('restart-confirmation');
const confirmRestartBtn = document.getElementById('confirm-restart');
const cancelRestartBtn = document.getElementById('cancel-restart');

// 提醒状态变量
let totalDoses = 0;
let completedDoses = 0;
let doseInterval = 0;
let notificationTimeout = null;
let medicationName = "";
let startTime = "";
let historyData = [];
let medicationTimes = [];
let timelineInterval = null;
let today = new Date();
let currentTimeUpdateInterval = null;
let notificationAudio = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
    // 设置当前时间
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    document.getElementById('start-time').value = `${hours}:${minutes}`;
    
    // 添加语言切换事件
    langButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 更新活动按钮
            langButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // 更新语言
            currentLang = button.dataset.lang;
            
            // 翻译整个页面
            translatePage();
            
            // 重新渲染历史记录
            renderHistory();
            
            // 更新日期显示
            updateDateTimeDisplay();
            
            // 重新渲染日历
            if (medicationTimes.length > 0) {
                renderCalendar();
            }
        });
    });
    
    // 添加事件监听器
    startReminderBtn.addEventListener('click', startReminder);
    markTakenBtn.addEventListener('click', markAsTaken);
    restartBtn.addEventListener('click', showRestartConfirmation);
    resetBtn.addEventListener('click', resetReminder);
    closeNotificationBtn.addEventListener('click', closeNotification);
    confirmRestartBtn.addEventListener('click', restartMedication);
    cancelRestartBtn.addEventListener('click', hideRestartConfirmation);
    
    // 创建音频对象
    notificationAudio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
    
    // 初始翻译
    translatePage();
    
    // 初始日期显示
    updateDateTimeDisplay();
});

// 更新日期和时间显示
function updateDateTimeDisplay() {
    // 获取香港时间 (UTC+8)
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const hkt = new Date(utc + (3600000 * 8));
    
    today = hkt;
    const dateString = hkt.toLocaleDateString(currentLang === 'zh' ? 'zh-TW' : 'en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    
    const weekday = translations[currentLang].weekdays[hkt.getDay()];
    
    document.getElementById('current-date').textContent = dateString;
    document.getElementById('current-weekday').textContent = weekday;
}

// 开始用药提醒
function startReminder() {
    // 获取用户输入
    const dosesPerDay = parseInt(document.getElementById('doses-per-day').value);
    doseInterval = parseInt(document.getElementById('dose-interval').value);
    startTime = document.getElementById('start-time').value;
    medicationName = document.getElementById('medication-name').value || 
        translations[currentLang].unspecified_medication;
    
    // 验证输入
    if (dosesPerDay <= 0 || doseInterval <= 0) {
        alert(currentLang === 'en' ? 
            'Please enter valid number of doses and interval' : 
            '请输入有效的用药次数和间隔');
        return;
    }
    
    // 设置状态
    totalDoses = dosesPerDay;
    completedDoses = 0;
    
    // 显示药物名称
    medNameElement.textContent = medicationName;
    
    // 显示提醒状态区域
    reminderDisplay.style.display = 'block';
    
    // 更新统计显示
    updateStatsDisplay();
    
    // 计算用药时间点
    calculateMedicationTimes();
    
    // 渲染日历
    renderCalendar();
    
    // 清空历史记录
    historyData = [];
    historyItems.innerHTML = '';
    
    // 添加初始计划记录
    addHistoryItem(new Date(), "planned");
    
    // 开始更新时间线
    startTimelineUpdate();
    
    // 滚动到提醒区域
    reminderDisplay.scrollIntoView({ behavior: 'smooth' });
}

// 计算用药时间点
function calculateMedicationTimes() {
    medicationTimes = [];
    
    // 获取当前香港时间 (UTC+8)
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const hkt = new Date(utc + (3600000 * 8));
    
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    
    // 创建开始时间对象 (使用香港时间)
    const startDate = new Date(hkt);
    startDate.setHours(startHours, startMinutes, 0, 0);
    
    // 如果开始时间已经过去，则从明天开始
    if (startDate < hkt) {
        startDate.setDate(startDate.getDate() + 1);
    }
    
    // 计算所有用药时间点
    for (let i = 0; i < totalDoses; i++) {
        const doseTime = new Date(startDate.getTime() + (i * doseInterval));
        medicationTimes.push({
            time: doseTime,
            taken: i < completedDoses,
            isNow: false,
            notified: false
        });
    }
}

// 渲染日历
function renderCalendar() {
    // 清空容器
    calendarBody.innerHTML = '';
    
    // 更新日期显示
    updateDateTimeDisplay();
    
    // 标记今天的日期
    const dayHeaders = document.querySelectorAll('.day-header');
    dayHeaders.forEach(header => {
        header.classList.remove('today');
        
        // 移除之前添加的"今天"标签
        const existingLabel = header.querySelector('.today-label');
        if (existingLabel) {
            header.removeChild(existingLabel);
        }
        
        if (parseInt(header.dataset.day) === today.getDay()) {
            header.classList.add('today');
            const todayLabel = document.createElement('span');
            todayLabel.className = 'today-label';
            todayLabel.textContent = ` (${translations[currentLang].today})`;
            header.appendChild(todayLabel);
        }
    });
    
    // 创建时间行
    for (let hour = 0; hour < 24; hour++) {
        // 创建时间行容器
        const timeRow = document.createElement('div');
        timeRow.className = 'time-row';
        timeRow.textContent = `${hour.toString().padStart(2, '0')}:00`;
        calendarBody.appendChild(timeRow);
        
        // 创建日期单元格
        for (let day = 0; day < 7; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'day-cell';
            dayCell.dataset.day = day;
            dayCell.dataset.hour = hour;
            calendarBody.appendChild(dayCell);
            
            // 检查是否有用药事件
            medicationTimes.forEach(dose => {
                const doseHour = dose.time.getHours();
                const doseDay = dose.time.getDay();
                
                if (doseHour === hour && doseDay === day) {
                    const event = document.createElement('div');
                    event.className = `medication-event ${dose.taken ? 'taken' : dose.isNow ? 'now' : 'future'}`;
                    event.innerHTML = '<i class="fas fa-pills"></i>';
                    
                    // 添加工具提示
                    event.title = `${dose.time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${medicationName}`;
                    
                    dayCell.appendChild(event);
                }
            });
        }
    }
    
    // 更新当前时间线
    updateCurrentTimeLine();
}

// 更新当前时间线
function updateCurrentTimeLine() {
    // 获取当前香港时间 (UTC+8)
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const hkt = new Date(utc + (3600000 * 8));
    
    const hour = hkt.getHours();
    const minutes = hkt.getMinutes();
    const seconds = hkt.getSeconds();
    
    // 计算在时间轴上的位置百分比
    const totalMinutes = hour * 60 + minutes;
    const position = totalMinutes + seconds / 60;
    
    // 设置红线位置（每行40px，共24*60=1440分钟）
    const linePosition = position * 40 / 60;
    currentTimeLine.style.top = `${linePosition}px`;
    
    // 更新当前时间标签
    const currentTimeLabel = document.querySelector('.current-time-label');
    if (currentTimeLabel) {
        currentTimeLabel.textContent = `${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        currentTimeLabel.style.top = `${linePosition - 30}px`;
    }
    
    // 更新用药事件状态
    medicationTimes.forEach(dose => {
        // 检查是否到用药时间（误差1分钟内）
        const timeDiff = Math.abs(dose.time - hkt);
        dose.isNow = timeDiff < 60000; // 1分钟误差范围
        
        // 检查是否需要提醒
        if (!dose.taken && !dose.notified && dose.isNow) {
            showNotification();
            dose.notified = true; // 标记为已提醒
            
            // 暂停后续提醒直到用户确认
            clearInterval(timelineInterval);
        }
    });
    
    // 重新渲染日历以更新"now"状态
    if (medicationTimes.length > 0) {
        renderCalendar();
    }
}

// 开始更新时间线
function startTimelineUpdate() {
    // 清除之前的定时器
    if (timelineInterval) {
        clearInterval(timelineInterval);
    }
    
    if (currentTimeUpdateInterval) {
        clearInterval(currentTimeUpdateInterval);
    }
    
    // 每秒更新一次时间线位置
    currentTimeUpdateInterval = setInterval(() => {
        updateCurrentTimeLine();
    }, 1000);
    
    // 每分钟检查一次用药时间
    timelineInterval = setInterval(() => {
        // 检查是否有用药时间到
        checkMedicationTime();
    }, 60000);
    
    // 初始更新
    updateCurrentTimeLine();
}

// 检查用药时间
function checkMedicationTime() {
    // 获取当前香港时间 (UTC+8)
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const hkt = new Date(utc + (3600000 * 8));
    
    // 检查每个用药时间点
    medicationTimes.forEach((dose, index) => {
        // 如果用药时间已过且未被标记为已服用
        if (!dose.taken && hkt > dose.time) {
            // 如果还没提醒过，则显示通知
            if (!dose.notified) {
                showNotification();
                dose.notified = true;
                
                // 暂停后续提醒直到用户确认
                clearInterval(timelineInterval);
            }
        }
    });
}

// 显示用药提醒通知
function showNotification() {
    notificationTitle.textContent = `${medicationName} ${translations[currentLang].medication_time}`;
    notificationMessage.textContent = `${translations[currentLang].take_medication_prompt} ${medicationName}`;
    notification.classList.add('show');
    
    // 播放提示音
    notificationAudio.currentTime = 0;
    notificationAudio.play();
    
    // 30秒后自动隐藏通知
    if (notificationTimeout) {
        clearTimeout(notificationTimeout);
    }
    notificationTimeout = setTimeout(() => {
        notification.classList.remove('show');
    }, 30000);
}

// 标记为已用药
function markAsTaken() {
    // 检查是否所有用药已完成
    if (completedDoses >= totalDoses) {
        return; // 防止多次点击
    }
    
    // 增加已完成次数
    completedDoses++;
    
    // 更新用药状态
    if (medicationTimes[completedDoses - 1]) {
        medicationTimes[completedDoses - 1].taken = true;
        medicationTimes[completedDoses - 1].isNow = false;
    }
    
    // 更新显示
    updateStatsDisplay();
    
    // 添加历史记录
    addHistoryItem(new Date(), "taken");
    
    // 重新渲染日历
    renderCalendar();
    
    // 重新开始计时
    startTimelineUpdate();
    
    // 检查是否完成所有用药
    if (completedDoses >= totalDoses) {
        // 完成所有用药
        markTakenBtn.disabled = true;
        restartBtn.style.display = 'inline-block';
        
        // 显示完成消息
        alert(translations[currentLang].all_medication_completed);
    }
    
    // 隐藏通知（如果正在显示）
    notification.classList.remove('show');
}

// 显示重新开始确认对话框
function showRestartConfirmation() {
    restartConfirmation.style.display = 'block';
}

// 隐藏重新开始确认对话框
function hideRestartConfirmation() {
    restartConfirmation.style.display = 'none';
}

// 重新继续服药
function restartMedication() {
    // 隐藏确认对话框
    hideRestartConfirmation();
    
    // 重置完成次数
    completedDoses = 0;
    
    // 重置用药状态
    medicationTimes.forEach(dose => {
        dose.taken = false;
        dose.isNow = false;
        dose.notified = false;
    });
    
    // 更新显示
    updateStatsDisplay();
    
    // 重新计算用药时间点
    calculateMedicationTimes();
    
    // 重新渲染日历
    renderCalendar();
    
    // 切换按钮显示
    markTakenBtn.disabled = false;
    restartBtn.style.display = 'none';
    
    // 添加重新开始记录
    addHistoryItem(new Date(), "restart");
    
    // 重新开始计时
    startTimelineUpdate();
}

// 重置提醒
function resetReminder() {
    // 重置状态
    totalDoses = 0;
    completedDoses = 0;
    medicationTimes = [];
    
    // 清除定时器
    if (timelineInterval) {
        clearInterval(timelineInterval);
    }
    
    if (currentTimeUpdateInterval) {
        clearInterval(currentTimeUpdateInterval);
    }
    
    // 隐藏提醒显示区域
    reminderDisplay.style.display = 'none';
    
    // 重置按钮状态
    markTakenBtn.disabled = false;
    restartBtn.style.display = 'none';
    
    // 清空历史记录
    historyData = [];
    historyItems.innerHTML = '';
    
    // 隐藏通知
    notification.classList.remove('show');
    
    // 隐藏重新开始确认对话框
    hideRestartConfirmation();
    
    // 显示成功消息
    alert(translations[currentLang].reset_success);
}

// 关闭通知
function closeNotification() {
    notification.classList.remove('show');
}

// 添加历史记录
function addHistoryItem(time, status) {
    historyData.push({ time, status });
    renderHistory();
}

// 渲染历史记录
function renderHistory() {
    historyItems.innerHTML = '';
    historyData.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        let statusText, statusIcon;
        if (item.status === "taken") {
            statusText = translations[currentLang].taken;
            statusIcon = '<i class="fas fa-check-circle"></i>';
        } else if (item.status === "restart") {
            statusText = translations[currentLang].restart;
            statusIcon = '<i class="fas fa-sync-alt"></i>';
        } else {
            statusText = translations[currentLang].planned_time;
            statusIcon = '<i class="fas fa-clock"></i>';
        }
        
        historyItem.innerHTML = `
            <div class="time">${formatDateTime(item.time)}</div>
            <div class="status">${statusIcon} ${statusText}</div>
        `;
        
        historyItems.prepend(historyItem);
    });
    
    // 限制历史记录数量
    if (historyItems.children.length > 10) {
        historyItems.removeChild(historyItems.lastChild);
        historyData.pop();
    }
}

// 更新统计显示
function updateStatsDisplay() {
    totalDosesElement.textContent = totalDoses;
    completedDosesElement.textContent = completedDoses;
    remainingDosesElement.textContent = totalDoses - completedDoses;
    
    // 更新进度条
    const progress = totalDoses > 0 ? (completedDoses / totalDoses) * 100 : 0;
    progressBar.style.width = `${progress}%`;
}

// 格式化日期时间 (HH:MM:SS YYYY/MM/DD)
function formatDateTime(date) {
    return date.toLocaleString(currentLang === 'zh' ? 'zh-TW' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

// 翻译整个页面
function translatePage() {
    // 更新所有带翻译属性的元素
    const translateElements = document.querySelectorAll('[data-translate]');
    translateElements.forEach(element => {
        const key = element.dataset.translate;
        if (translations[currentLang][key]) {
            element.textContent = translations[currentLang][key];
        }
    });
    
    // 更新下拉菜单中的文本
    const doseOptions = document.querySelectorAll('#doses-per-day option');
    doseOptions.forEach(option => {
        const timesText = option.querySelector('span');
        if (timesText) {
            timesText.textContent = translations[currentLang].times;
        }
    });
    
    const intervalOptions = document.querySelectorAll('#dose-interval option');
    intervalOptions.forEach(option => {
        const text = option.textContent;
        if (text.includes('秒') || text.includes('seconds')) {
            option.textContent = text.replace('秒', translations[currentLang].seconds)
                                    .replace('seconds', translations[currentLang].seconds)
                                    .replace('测试', translations[currentLang].test)
                                    .replace('test', translations[currentLang].test);
        } else if (text.includes('小时') || text.includes('hours')) {
            option.textContent = text.replace('小时', translations[currentLang].hours)
                                    .replace('hours', translations[currentLang].hours);
        }
    });
    
    // 更新HTML lang属性
    document.documentElement.lang = currentLang;
    
    // 更新日期显示
    updateDateTimeDisplay();
}