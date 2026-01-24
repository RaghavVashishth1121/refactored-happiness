// ============================================
// The Hybrid Gurukul - Main Application Script
// ============================================

// ============================================
// Application State Management
// ============================================
const AppState = {
    isAuthenticated: false,
    currentUser: null,
    currentPage: 'dashboard',
    theme: 'light',
    sidebarOpen: window.innerWidth > 1024,
    sidebarAutoHideTimer: null,
    notifications: [],
    studyTimer: {
        running: false,
        startTime: null,
        elapsed: 0,
        currentSubject: null
    },
    moodHistory: [],
    onlineStatus: navigator.onLine,
    inactivityTimer: null,
    sessionTimeout: null
};

// ============================================
// DOM Elements Cache
// ============================================
const elements = {
    loginPage: document.getElementById('loginPage'),
    appContainer: document.getElementById('appContainer'),
    loginForm: document.getElementById('loginForm'),
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    hamburgerBtn: document.getElementById('hamburgerBtn'),
    edgeTrigger: document.getElementById('edgeTrigger'),
    themeToggle: document.getElementById('themeToggle'),
    userName: document.getElementById('userName'),
    welcomeName: document.getElementById('welcomeName'),
    profileName: document.getElementById('profileName'),
    profileClass: document.getElementById('profileClass'),
    navItems: document.querySelectorAll('.nav-item'),
    contentArea: document.getElementById('contentArea'),
    pageContents: document.querySelectorAll('.page-content'),
    supportForm: document.getElementById('supportForm'),
    saveProfileBtn: document.getElementById('saveProfileBtn'),
    classTabs: document.querySelectorAll('.tab-btn'),
    currentDate: document.getElementById('currentDate'),
    studyTimer: document.getElementById('studyTimer'),
    startTimer: document.getElementById('startTimer'),
    stopTimer: document.getElementById('stopTimer'),
    notificationBtn: document.getElementById('notificationBtn'),
    notificationCenter: document.getElementById('notificationCenter'),
    notificationList: document.getElementById('notificationList'),
    clearNotifications: document.getElementById('clearNotifications'),
    notificationCount: document.getElementById('notificationCount'),
    backToTop: document.getElementById('backToTop'),
    offlineIndicator: document.getElementById('offlineIndicator'),
    onlineStatus: document.getElementById('onlineStatus'),
    sessionModal: document.getElementById('sessionModal'),
    extendSession: document.getElementById('extendSession'),
    logoutNow: document.getElementById('logoutNow'),
    sessionCountdown: document.getElementById('sessionCountdown'),
    moodOptions: document.querySelectorAll('.mood-option'),
    plannerGrid: document.getElementById('plannerGrid'),
    generateSchedule: document.getElementById('generateSchedule'),
    fileUploadZone: document.getElementById('fileUploadZone'),
    browseFiles: document.getElementById('browseFiles'),
    fileInput: document.getElementById('fileInput'),
    fileList: document.getElementById('fileList'),
    passwordToggle: document.querySelector('.password-toggle'),
    passwordInput: document.getElementById('password')
};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Update current date
    updateCurrentDate();
    
    // Check for existing session
    checkAuthState();
    
    // Initialize theme
    initializeTheme();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize edge trigger for hover
    setupEdgeTrigger();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize study timer
    initializeStudyTimer();
    
    // Initialize notifications
    initializeNotifications();
    
    // Initialize offline detection
    initializeOfflineDetection();
    
    // Initialize session timeout
    initializeSessionTimeout();
    
    // Initialize planner
    initializePlanner();
    
    // Initialize file upload
    initializeFileUpload();
    
    // Initialize mood tracker
    initializeMoodTracker();
    
    // Initialize back to top button
    initializeBackToTop();
    
    // Set up periodic updates
    setInterval(updateCurrentDate, 60000); // Update date every minute
    setInterval(updateStudyTimer, 1000); // Update timer every second
}

function updateCurrentDate() {
    if (elements.currentDate) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
    }
}

// ============================================
// Authentication Management
// ============================================
function checkAuthState() {
    const authData = localStorage.getItem('hybridGurukulAuth');
    if (authData) {
        try {
            const auth = JSON.parse(authData);
            if (auth.isAuthenticated && auth.user) {
                AppState.isAuthenticated = true;
                AppState.currentUser = auth.user;
                showApp();
                updateUserDisplay();
                showNotification('Welcome back!', 'success');
                return;
            }
        } catch (e) {
            console.error('Error parsing auth data:', e);
            localStorage.removeItem('hybridGurukulAuth');
        }
    }
    showLogin();
}

function showLogin() {
    elements.loginPage.classList.remove('hidden');
    elements.appContainer.classList.add('hidden');
    AppState.isAuthenticated = false;
    resetSessionTimeout();
}

function showApp() {
    elements.loginPage.classList.add('hidden');
    elements.appContainer.classList.remove('hidden');
    AppState.isAuthenticated = true;
    
    // Load saved data
    loadProfileData();
    loadMoodHistory();
    loadNotifications();
    
    // Update sidebar
    updateSidebarForScreenSize();
    
    // Start session timeout
    startSessionTimeout();
}

function handleLogin(event) {
    event.preventDefault();
    
    const studentId = document.getElementById('studentId').value.trim();
    const password = document.getElementById('password').value;
    
    // Demo authentication - use "demo" as password
    if (!studentId || !password) {
        showNotification('Please enter both Student ID/Email and Password', 'error');
        return;
    }
    
    if (password !== 'demo') {
        showNotification('Use "demo" as password for demo mode', 'error');
        return;
    }
    
    // Generate a mock user profile
    const user = {
        id: studentId,
        name: studentId.split('@')[0] || 'Student',
        email: studentId.includes('@') ? studentId : `${studentId}@hybridgurukul.com`,
        class: 'Class 10',
        phone: '+91 1234567890',
        school: 'Delhi Public School',
        board: 'CBSE',
        city: 'New Delhi',
        birthday: '2008-01-01',
        avatar: '👤'
    };
    
    AppState.currentUser = user;
    AppState.isAuthenticated = true;
    
    // Save to localStorage
    localStorage.setItem('hybridGurukulAuth', JSON.stringify({
        isAuthenticated: true,
        user: user,
        loginTime: new Date().toISOString(),
    }));
    
    showApp();
    updateUserDisplay();
    navigateToPage('dashboard');
    
    // Add welcome notification
    addNotification({
        title: 'Welcome to The Hybrid Gurukul!',
        message: 'Start your journey of growth and learning.',
        type: 'info',
        timestamp: new Date().toISOString()
    });
    
    // Clear form
    elements.loginForm.reset();
}

function handleLogout() {
    // Stop study timer
    stopStudyTimer();
    
    // Clear all timers
    clearTimeout(AppState.inactivityTimer);
    clearTimeout(AppState.sessionTimeout);
    
    // Clear authentication
    localStorage.removeItem('hybridGurukulAuth');
    
    // Reset state
    AppState.isAuthenticated = false;
    AppState.currentUser = null;
    AppState.sidebarOpen = window.innerWidth > 1024;
    AppState.currentPage = 'dashboard';
    AppState.notifications = [];
    AppState.moodHistory = [];
    
    // Clear notifications from UI
    elements.notificationList.innerHTML = '';
    updateNotificationCount();
    
    // Close sidebar
    closeSidebar();
    
    // Return to login
    showLogin();
    
    showNotification('Logged out successfully', 'success');
}

// ============================================
// User Display Updates
// ============================================
function updateUserDisplay() {
    if (AppState.currentUser) {
        const userName = AppState.currentUser.name;
        if (elements.userName) elements.userName.textContent = userName;
        if (elements.welcomeName) elements.welcomeName.textContent = userName;
        if (elements.profileName) elements.profileName.textContent = userName;
        
        // Update sidebar user name
        const sidebarUserName = document.getElementById('sidebarUserName');
        if (sidebarUserName) sidebarUserName.textContent = userName;
        
        // Update profile form fields
        const profileNameInput = document.getElementById('profileNameInput');
        const profileEmailInput = document.getElementById('profileEmailInput');
        const profileClassInput = document.getElementById('profileClassInput');
        const profilePhoneInput = document.getElementById('profilePhoneInput');
        const profileSchool = document.getElementById('profileSchool');
        const profileBoard = document.getElementById('profileBoard');
        const profileCity = document.getElementById('profileCity');
        const profileBirthday = document.getElementById('profileBirthday');
        
        if (profileNameInput) profileNameInput.value = userName;
        if (profileEmailInput) profileEmailInput.value = AppState.currentUser.email || '';
        if (profileClassInput) profileClassInput.value = AppState.currentUser.class || '';
        if (profilePhoneInput) profilePhoneInput.value = AppState.currentUser.phone || '';
        if (profileSchool) profileSchool.value = AppState.currentUser.school || '';
        if (profileBoard) profileBoard.value = AppState.currentUser.board || '';
        if (profileCity) profileCity.value = AppState.currentUser.city || '';
        if (profileBirthday) profileBirthday.value = AppState.currentUser.birthday || '';
    }
}

function loadProfileData() {
    const profileData = localStorage.getItem('hybridGurukulProfile');
    if (profileData && AppState.currentUser) {
        try {
            const profile = JSON.parse(profileData);
            AppState.currentUser = { ...AppState.currentUser, ...profile };
            updateUserDisplay();
        } catch (e) {
            console.error('Error loading profile data:', e);
        }
    }
}

function saveProfileData() {
    const profileNameInput = document.getElementById('profileNameInput');
    const profileEmailInput = document.getElementById('profileEmailInput');
    const profileClassInput = document.getElementById('profileClassInput');
    const profilePhoneInput = document.getElementById('profilePhoneInput');
    const profileSchool = document.getElementById('profileSchool');
    const profileBoard = document.getElementById('profileBoard');
    const profileCity = document.getElementById('profileCity');
    const profileBirthday = document.getElementById('profileBirthday');
    
    if (profileNameInput) {
        const profileData = {
            name: profileNameInput.value || AppState.currentUser.name,
            email: profileEmailInput.value || AppState.currentUser.email,
            class: profileClassInput.value || AppState.currentUser.class,
            phone: profilePhoneInput.value || AppState.currentUser.phone,
            school: profileSchool.value || AppState.currentUser.school,
            board: profileBoard.value || AppState.currentUser.board,
            city: profileCity.value || AppState.currentUser.city,
            birthday: profileBirthday.value || AppState.currentUser.birthday,
        };
        
        AppState.currentUser = { ...AppState.currentUser, ...profileData };
        localStorage.setItem('hybridGurukulProfile', JSON.stringify(profileData));
        
        updateUserDisplay();
        
        // Show success feedback
        showNotification('Profile updated successfully!', 'success');
    }
}

// ============================================
// Sidebar/Navbar Management
// ============================================
function updateSidebarForScreenSize() {
    const isDesktop = window.innerWidth > 1024;
    if (isDesktop) {
        openSidebar();
        elements.hamburgerBtn.style.display = 'none';
        elements.sidebarToggle.style.display = 'none';
        elements.edgeTrigger.style.display = 'none';
    } else {
        closeSidebar();
        elements.hamburgerBtn.style.display = 'flex';
        elements.sidebarToggle.style.display = 'flex';
        elements.edgeTrigger.style.display = 'block';
    }
}

function openSidebar() {
    elements.sidebar.classList.add('open');
    elements.hamburgerBtn?.classList.add('open');
    AppState.sidebarOpen = true;
    clearAutoHideTimer();
}

function closeSidebar() {
    elements.sidebar.classList.remove('open');
    elements.hamburgerBtn?.classList.remove('open');
    AppState.sidebarOpen = false;
    if (elements.edgeTrigger) {
        elements.edgeTrigger.classList.remove('active');
    }
}

function toggleSidebar() {
    if (AppState.sidebarOpen) {
        closeSidebar();
    } else {
        openSidebar();
    }
}

function setupEdgeTrigger() {
    if (!elements.edgeTrigger) return;
    
    elements.edgeTrigger.addEventListener('mouseenter', () => {
        if (!AppState.sidebarOpen && window.innerWidth <= 1024) {
            openSidebar();
            elements.edgeTrigger.classList.add('active');
        }
    });
    
    elements.sidebar.addEventListener('mouseleave', (e) => {
        if (AppState.sidebarOpen && window.innerWidth <= 1024) {
            startAutoHideTimer();
        }
    });
    
    elements.sidebar.addEventListener('mouseenter', () => {
        clearAutoHideTimer();
    });
    
    elements.edgeTrigger.addEventListener('mouseenter', () => {
        clearAutoHideTimer();
    });
}

function startAutoHideTimer() {
    clearAutoHideTimer();
    AppState.sidebarAutoHideTimer = setTimeout(() => {
        if (AppState.sidebarOpen && window.innerWidth <= 1024) {
            closeSidebar();
        }
    }, 300);
}

function clearAutoHideTimer() {
    if (AppState.sidebarAutoHideTimer) {
        clearTimeout(AppState.sidebarAutoHideTimer);
        AppState.sidebarAutoHideTimer = null;
    }
}

// ============================================
// Navigation Management
// ============================================
function initializeNavigation() {
    // Set active page on load
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    navigateToPage(hash);
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', () => {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        navigateToPage(hash);
    });
}

function navigateToPage(pageName) {
    // Handle logout
    if (pageName === 'logout') {
        handleLogout();
        return;
    }
    
    // Update state
    AppState.currentPage = pageName;
    
    // Update URL hash
    window.location.hash = pageName;
    
    // Update page title
    updatePageTitle(pageName);
    
    // Hide all pages
    elements.pageContents.forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(`page-${pageName}`);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Initialize page-specific features
        initializePageFeatures(pageName);
    } else {
        // Fallback to dashboard
        const dashboardPage = document.getElementById('page-dashboard');
        if (dashboardPage) {
            dashboardPage.classList.add('active');
        }
        AppState.currentPage = 'dashboard';
        updatePageTitle('dashboard');
    }
    
    // Update active nav item
    updateActiveNavItem(pageName);
    
    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 1024) {
        closeSidebar();
    }
    
    // Reset session timeout on navigation
    resetSessionTimeout();
}

function initializePageFeatures(pageName) {
    switch (pageName) {
        case 'achievements':
            animateProgressCircle();
            break;
        case 'planner':
            generateWeeklySchedule();
            break;
        case 'forum':
            loadForumTopics();
            break;
        case 'classes':
            setupClassTabs();
            break;
    }
}

function animateProgressCircle() {
    const progressCircleFill = document.querySelector('.progress-ring-fill');
    if (progressCircleFill) {
        const circumference = 2 * Math.PI * 54;
        const percentage = 85;
        const offset = circumference - (percentage / 100) * circumference;
        
        progressCircleFill.style.strokeDasharray = circumference;
        progressCircleFill.style.strokeDashoffset = circumference;
        
        setTimeout(() => {
            progressCircleFill.style.strokeDashoffset = offset;
        }, 300);
    }
}

function updatePageTitle(pageName) {
    const pageTitleMap = {
        dashboard: 'Dashboard',
        profile: 'Student Profile',
        classes: 'My Classes',
        planner: 'Study Planner',
        mentor: 'Mentor Sessions',
        achievements: 'Achievements',
        forum: 'Discussion Forum',
        support: 'Contact / Support',
    };
    
    const pageTitleElement = document.querySelector('.page-title');
    if (pageTitleElement) {
        pageTitleElement.textContent = pageTitleMap[pageName] || 'Dashboard';
    }
}

function updateActiveNavItem(pageName) {
    elements.navItems.forEach(item => {
        item.classList.remove('active');
        const dataPage = item.getAttribute('data-page');
        if (dataPage === pageName) {
            item.classList.add('active');
        }
    });
}

// ============================================
// Study Planner
// ============================================
function initializePlanner() {
    if (elements.generateSchedule) {
        elements.generateSchedule.addEventListener('click', generateWeeklySchedule);
    }
    
    // Initialize week navigation
    const prevWeekBtn = document.getElementById('prevWeek');
    const nextWeekBtn = document.getElementById('nextWeek');
    const currentWeekElement = document.getElementById('currentWeek');
    
    if (prevWeekBtn) {
        prevWeekBtn.addEventListener('click', () => navigateWeek(-1));
    }
    if (nextWeekBtn) {
        nextWeekBtn.addEventListener('click', () => navigateWeek(1));
    }
    
    // Initialize goals
    const goalCheckboxes = document.querySelectorAll('.goal-checkbox');
    goalCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const label = this.nextElementSibling;
            if (this.checked) {
                label.parentElement.classList.add('completed');
                showNotification('Goal completed! 🎉', 'success');
            } else {
                label.parentElement.classList.remove('completed');
            }
        });
    });
    
    // Add new goal
    const addGoalBtn = document.getElementById('addGoal');
    const newGoalInput = document.getElementById('newGoal');
    
    if (addGoalBtn && newGoalInput) {
        addGoalBtn.addEventListener('click', () => {
            const goalText = newGoalInput.value.trim();
            if (goalText) {
                addNewGoal(goalText);
                newGoalInput.value = '';
            }
        });
        
        newGoalInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const goalText = newGoalInput.value.trim();
                if (goalText) {
                    addNewGoal(goalText);
                    newGoalInput.value = '';
                }
            }
        });
    }
}

function generateWeeklySchedule() {
    if (!elements.plannerGrid) return;
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const today = new Date();
    const currentDay = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
    
    // Update week display
    const currentWeekElement = document.getElementById('currentWeek');
    if (currentWeekElement) {
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        const weekEnd = new Date(monday);
        weekEnd.setDate(monday.getDate() + 6);
        currentWeekElement.textContent = `Week of ${monday.toLocaleDateString('en-US', options)}`;
    }
    
    let html = '';
    
    days.forEach((day, index) => {
        const dayDate = new Date(monday);
        dayDate.setDate(monday.getDate() + index);
        
        const isToday = dayDate.toDateString() === today.toDateString();
        const dateStr = dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        // Generate sample sessions
        const sessions = generateSampleSessions(day);
        
        html += `
            <div class="planner-day ${isToday ? 'today' : ''}">
                <div class="planner-day-header">
                    <span class="day-name">${day}</span>
                    <span class="day-date">${dateStr}</span>
                </div>
                <div class="planner-sessions">
                    ${sessions.map(session => `
                        <div class="planner-session">
                            <div class="session-time">${session.time}</div>
                            <div class="session-subject">${session.subject}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    elements.plannerGrid.innerHTML = html;
}

function generateSampleSessions(day) {
    const sessions = {
        'Monday': [
            { time: '9:00 AM', subject: 'Mathematics' },
            { time: '2:00 PM', subject: 'Science Lab' }
        ],
        'Tuesday': [
            { time: '10:00 AM', subject: 'English' },
            { time: '4:00 PM', subject: 'Mentor Session' }
        ],
        'Wednesday': [
            { time: '11:00 AM', subject: 'History' },
            { time: '3:00 PM', subject: 'Mathematics Practice' }
        ],
        'Thursday': [
            { time: '9:30 AM', subject: 'Science' },
            { time: '2:30 PM', subject: 'Geography' }
        ],
        'Friday': [
            { time: '10:30 AM', subject: 'Mathematics' },
            { time: '3:30 PM', subject: 'English Writing' }
        ],
        'Saturday': [
            { time: '10:00 AM', subject: 'Weekly Revision' },
            { time: '2:00 PM', subject: 'Project Work' }
        ],
        'Sunday': [
            { time: '11:00 AM', subject: 'Self Study' },
            { time: '4:00 PM', subject: 'Planning for Next Week' }
        ]
    };
    
    return sessions[day] || [];
}

function navigateWeek(direction) {
    // Implementation for week navigation
    showNotification('Week navigation coming soon!', 'info');
}

function addNewGoal(goalText) {
    const goalsList = document.querySelector('.goals-list');
    if (!goalsList) return;
    
    const goalId = `goal-${Date.now()}`;
    const goalItem = document.createElement('div');
    goalItem.className = 'goal-item';
    goalItem.innerHTML = `
        <input type="checkbox" id="${goalId}" class="goal-checkbox">
        <label for="${goalId}">${goalText}</label>
    `;
    
    goalsList.appendChild(goalItem);
    
    // Add event listener to new checkbox
    const checkbox = goalItem.querySelector('.goal-checkbox');
    checkbox.addEventListener('change', function() {
        const label = this.nextElementSibling;
        if (this.checked) {
            label.parentElement.classList.add('completed');
            showNotification('Goal completed! 🎉', 'success');
        } else {
            label.parentElement.classList.remove('completed');
        }
    });
    
    showNotification('New goal added!', 'success');
}

// ============================================
// Study Timer
// ============================================
function initializeStudyTimer() {
    if (elements.startTimer) {
        elements.startTimer.addEventListener('click', startStudyTimer);
    }
    
    if (elements.stopTimer) {
        elements.stopTimer.addEventListener('click', stopStudyTimer);
    }
    
    // Load saved timer state
    const savedTimer = localStorage.getItem('studyTimer');
    if (savedTimer) {
        try {
            const timerData = JSON.parse(savedTimer);
            if (timerData.running && timerData.startTime) {
                const elapsed = Date.now() - new Date(timerData.startTime).getTime();
                AppState.studyTimer = {
                    ...timerData,
                    elapsed: elapsed
                };
                startStudyTimer();
            }
        } catch (e) {
            console.error('Error loading timer:', e);
        }
    }
}

function startStudyTimer() {
    if (!AppState.studyTimer.running) {
        AppState.studyTimer.running = true;
        AppState.studyTimer.startTime = new Date();
        elements.startTimer.disabled = true;
        elements.stopTimer.disabled = false;
        
        // Save timer state
        localStorage.setItem('studyTimer', JSON.stringify({
            running: true,
            startTime: AppState.studyTimer.startTime.toISOString(),
            currentSubject: AppState.studyTimer.currentSubject
        }));
        
        showNotification('Study timer started! ⏱️', 'info');
    }
}

function stopStudyTimer() {
    if (AppState.studyTimer.running) {
        AppState.studyTimer.running = false;
        AppState.studyTimer.elapsed = 0;
        elements.startTimer.disabled = false;
        elements.stopTimer.disabled = true;
        
        // Clear saved timer
        localStorage.removeItem('studyTimer');
        
        // Log study session
        logStudySession();
        
        showNotification('Study timer stopped. Session saved! 📝', 'success');
    }
}

function updateStudyTimer() {
    if (AppState.studyTimer.running && elements.studyTimer) {
        const now = Date.now();
        const startTime = new Date(AppState.studyTimer.startTime).getTime();
        const elapsed = now - startTime + AppState.studyTimer.elapsed;
        
        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        
        elements.studyTimer.textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function logStudySession() {
    const sessions = JSON.parse(localStorage.getItem('studySessions') || '[]');
    const session = {
        date: new Date().toISOString(),
        duration: AppState.studyTimer.elapsed,
        subject: AppState.studyTimer.currentSubject || 'General'
    };
    
    sessions.push(session);
    localStorage.setItem('studySessions', JSON.stringify(sessions.slice(-100))); // Keep last 100 sessions
}

// ============================================
// Notifications System
// ============================================
function initializeNotifications() {
    if (elements.notificationBtn) {
        elements.notificationBtn.addEventListener('click', toggleNotificationCenter);
    }
    
    if (elements.clearNotifications) {
        elements.clearNotifications.addEventListener('click', clearAllNotifications);
    }
    
    // Close notification center when clicking outside
    document.addEventListener('click', (e) => {
        if (elements.notificationCenter && 
            !elements.notificationCenter.contains(e.target) && 
            !elements.notificationBtn.contains(e.target)) {
            elements.notificationCenter.classList.add('hidden');
        }
    });
}

function loadNotifications() {
    const savedNotifications = localStorage.getItem('notifications');
    if (savedNotifications) {
        try {
            AppState.notifications = JSON.parse(savedNotifications);
            renderNotifications();
            updateNotificationCount();
        } catch (e) {
            console.error('Error loading notifications:', e);
        }
    }
}

function addNotification(notification) {
    notification.id = Date.now();
    notification.read = false;
    AppState.notifications.unshift(notification);
    
    // Keep only last 50 notifications
    if (AppState.notifications.length > 50) {
        AppState.notifications = AppState.notifications.slice(0, 50);
    }
    
    renderNotifications();
    updateNotificationCount();
    
    // Save to localStorage
    localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    
    // Show toast notification
    if (Notification.permission === 'granted') {
        new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico'
        });
    }
}

function renderNotifications() {
    if (!elements.notificationList) return;
    
    elements.notificationList.innerHTML = AppState.notifications.map(notification => `
        <div class="notification-item ${notification.read ? '' : 'unread'}" data-id="${notification.id}">
            <span class="notification-icon">${getNotificationIcon(notification.type)}</span>
            <div class="notification-content">
                <p><strong>${notification.title}</strong></p>
                <p>${notification.message}</p>
                <span class="notification-time">${formatTimeAgo(notification.timestamp)}</span>
            </div>
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.notification-item').forEach(item => {
        item.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            markNotificationAsRead(id);
        });
    });
}

function getNotificationIcon(type) {
    const icons = {
        'info': 'ℹ️',
        'success': '✅',
        'warning': '⚠️',
        'error': '❌'
    };
    return icons[type] || '📢';
}

function markNotificationAsRead(id) {
    const notification = AppState.notifications.find(n => n.id === id);
    if (notification && !notification.read) {
        notification.read = true;
        renderNotifications();
        updateNotificationCount();
        localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    }
}

function clearAllNotifications() {
    AppState.notifications = [];
    renderNotifications();
    updateNotificationCount();
    localStorage.setItem('notifications', JSON.stringify([]));
    elements.notificationCenter.classList.add('hidden');
}

function updateNotificationCount() {
    if (elements.notificationCount) {
        const unreadCount = AppState.notifications.filter(n => !n.read).length;
        if (unreadCount > 0) {
            elements.notificationCount.textContent = unreadCount;
            elements.notificationCount.classList.remove('hidden');
        } else {
            elements.notificationCount.classList.add('hidden');
        }
    }
}

function toggleNotificationCenter() {
    elements.notificationCenter.classList.toggle('hidden');
    
    // Mark all as read when opening
    if (!elements.notificationCenter.classList.contains('hidden')) {
        AppState.notifications.forEach(n => n.read = true);
        renderNotifications();
        updateNotificationCount();
        localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    }
}

// ============================================
// Mood Tracker
// ============================================
function initializeMoodTracker() {
    elements.moodOptions.forEach(option => {
        option.addEventListener('click', function() {
            const mood = this.dataset.mood;
            trackMood(mood);
            
            // Update UI
            elements.moodOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function trackMood(mood) {
    const moodEntry = {
        mood,
        timestamp: new Date().toISOString(),
        page: AppState.currentPage
    };
    
    AppState.moodHistory.unshift(moodEntry);
    
    // Keep only last 100 entries
    if (AppState.moodHistory.length > 100) {
        AppState.moodHistory = AppState.moodHistory.slice(0, 100);
    }
    
    // Save to localStorage
    localStorage.setItem('moodHistory', JSON.stringify(AppState.moodHistory));
    
    // Show feedback
    const messages = {
        'happy': 'Glad you\'re feeling happy! 😊',
        'neutral': 'Thanks for checking in! 😊',
        'sad': 'We\'re here for you. 💙',
        'tired': 'Remember to rest when needed. 💤',
        'excited': 'That\'s great energy! 🚀'
    };
    
    showNotification(messages[mood] || 'Thanks for checking in!', 'info');
}

function loadMoodHistory() {
    const savedMoodHistory = localStorage.getItem('moodHistory');
    if (savedMoodHistory) {
        try {
            AppState.moodHistory = JSON.parse(savedMoodHistory);
        } catch (e) {
            console.error('Error loading mood history:', e);
        }
    }
}

// ============================================
// File Upload
// ============================================
function initializeFileUpload() {
    if (!elements.fileUploadZone || !elements.fileInput || !elements.browseFiles) return;
    
    elements.browseFiles.addEventListener('click', () => {
        elements.fileInput.click();
    });
    
    elements.fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    elements.fileUploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.fileUploadZone.classList.add('dragover');
    });
    
    elements.fileUploadZone.addEventListener('dragleave', () => {
        elements.fileUploadZone.classList.remove('dragover');
    });
    
    elements.fileUploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.fileUploadZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            handleFiles(e.dataTransfer.files);
        }
    });
    
    // Click to upload
    elements.fileUploadZone.addEventListener('click', () => {
        elements.fileInput.click();
    });
}

function handleFileSelect(e) {
    handleFiles(e.target.files);
}

function handleFiles(files) {
    for (let file of files) {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            showNotification(`File ${file.name} is too large (max 10MB)`, 'error');
            continue;
        }
        
        addFileToList(file);
    }
}

function addFileToList(file) {
    const fileList = elements.fileList;
    const fileId = `file-${Date.now()}`;
    
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.id = fileId;
    
    const fileSize = formatFileSize(file.size);
    
    fileItem.innerHTML = `
        <div class="file-info">
            <span class="file-icon">${getFileIcon(file.name)}</span>
            <div>
                <div class="file-name">${file.name}</div>
                <div class="file-size">${fileSize}</div>
            </div>
        </div>
        <div class="file-actions">
            <button class="btn-text delete-file" data-id="${fileId}">Delete</button>
        </div>
    `;
    
    fileList.appendChild(fileItem);
    
    // Add delete handler
    fileItem.querySelector('.delete-file').addEventListener('click', function() {
        document.getElementById(this.dataset.id).remove();
        showNotification('File removed', 'info');
    });
    
    showNotification(`File "${file.name}" added successfully`, 'success');
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        'pdf': '📕',
        'doc': '📘',
        'docx': '📘',
        'txt': '📄',
        'jpg': '🖼️',
        'jpeg': '🖼️',
        'png': '🖼️',
        'mp4': '🎬',
        'mp3': '🎵',
        'zip': '📦',
        'rar': '📦'
    };
    return icons[ext] || '📎';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ============================================
// Theme Management
// ============================================
function initializeTheme() {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('hybridGurukulTheme');
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        AppState.theme = savedTheme;
    } else {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        AppState.theme = prefersDark ? 'dark' : 'light';
    }
    
    applyTheme(AppState.theme);
    updateThemeToggleIcon();
}

function toggleTheme() {
    AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
    applyTheme(AppState.theme);
    updateThemeToggleIcon();
    
    // Save preference
    localStorage.setItem('hybridGurukulTheme', AppState.theme);
    
    showNotification(`Switched to ${AppState.theme} mode`, 'info');
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
}

function updateThemeToggleIcon() {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = AppState.theme === 'light' ? '🌙' : '☀️';
    }
}

// ============================================
// Tab Management (Classes Page)
// ============================================
function setupClassTabs() {
    elements.classTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            
            // Update active tab button
            elements.classTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show corresponding tab content
            const tabContents = document.querySelectorAll('.tab-content');
            tabContents.forEach(content => {
                content.classList.remove('active');
            });
            
            const targetContent = document.getElementById(`tab-${targetTab}`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// ============================================
// Form Handlers
// ============================================
function handleSupportForm(event) {
    event.preventDefault();
    
    const formData = {
        name: document.getElementById('supportName').value,
        email: document.getElementById('supportEmail').value,
        subject: document.getElementById('supportSubject').value,
        priority: document.getElementById('supportPriority').value,
        message: document.getElementById('supportMessage').value,
        timestamp: new Date().toISOString()
    };
    
    // Save support request
    const supportRequests = JSON.parse(localStorage.getItem('supportRequests') || '[]');
    supportRequests.push(formData);
    localStorage.setItem('supportRequests', JSON.stringify(supportRequests.slice(-50))); // Keep last 50
    
    // Show success message
    showNotification('Thank you! Your message has been received. We\'ll get back to you soon.', 'success');
    
    // Reset form
    event.target.reset();
}

// ============================================
// Notification System
// ============================================
function showNotification(message, type = 'info', duration = 3000) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.toast-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `toast-notification toast-${type}`;
    notification.innerHTML = `
        <span class="toast-icon">${getNotificationIcon(type)}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--bg-secondary);
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-left: 4px solid ${getNotificationColor(type)};
        max-width: 400px;
        min-width: 300px;
    `;
    
    // Add styles if not already added
    if (!document.getElementById('notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
            .toast-close {
                background: none;
                border: none;
                color: var(--text-secondary);
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-left: auto;
            }
            .toast-close:hover {
                color: var(--text-primary);
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Add close button handler
    notification.querySelector('.toast-close').addEventListener('click', () => {
        notification.remove();
    });
    
    // Remove after duration
    const timer = setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, duration);
    
    // Pause timer on hover
    notification.addEventListener('mouseenter', () => {
        clearTimeout(timer);
    });
    
    notification.addEventListener('mouseleave', () => {
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    });
}

function getNotificationColor(type) {
    const colors = {
        'info': 'var(--accent-primary)',
        'success': 'var(--accent-success)',
        'warning': 'var(--accent-warning)',
        'error': 'var(--accent-danger)'
    };
    return colors[type] || 'var(--accent-primary)';
}

// ============================================
// Forum Management
// ============================================
function loadForumTopics() {
    // This would typically load from an API
    // For now, we'll use sample data
    const topicsList = document.getElementById('topicsList');
    if (!topicsList) return;
    
    const sampleTopics = [
        {
            id: 1,
            title: 'Quadratic equations problem solving',
            category: 'math',
            author: 'Student123',
            replies: 12,
            lastActivity: '2 hours ago'
        },
        {
            id: 2,
            title: 'Chemistry practical tips',
            category: 'science',
            author: 'ScienceLearner',
            replies: 8,
            lastActivity: '1 day ago'
        },
        {
            id: 3,
            title: 'English literature recommendations',
            category: 'english',
            author: 'BookWorm',
            replies: 15,
            lastActivity: '3 days ago'
        }
    ];
    
    topicsList.innerHTML = sampleTopics.map(topic => `
        <div class="forum-topic">
            <div class="topic-header">
                <span class="topic-badge">${getCategoryIcon(topic.category)} ${topic.category}</span>
                <span class="topic-time">${topic.lastActivity}</span>
            </div>
            <div class="topic-content">
                <h4>${topic.title}</h4>
                <div class="topic-meta">
                    <span class="topic-author">Posted by: ${topic.author}</span>
                    <span class="topic-replies">${topic.replies} replies</span>
                </div>
            </div>
            <div class="topic-actions">
                <button class="btn btn-small">Reply</button>
                <button class="btn btn-small btn-secondary">View Discussion</button>
            </div>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'math': '📐',
        'science': '🔬',
        'english': '📖',
        'general': '💬',
        'help': '❓'
    };
    return icons[category] || '💬';
}

// ============================================
// Offline Detection
// ============================================
function initializeOfflineDetection() {
    window.addEventListener('online', () => {
        AppState.onlineStatus = true;
        updateOnlineStatus();
        showNotification('You are back online!', 'success');
    });
    
    window.addEventListener('offline', () => {
        AppState.onlineStatus = false;
        updateOnlineStatus();
        showNotification('You are offline. Some features may be limited.', 'warning', 5000);
    });
    
    updateOnlineStatus();
}

function updateOnlineStatus() {
    if (elements.onlineStatus) {
        const statusDot = elements.onlineStatus.querySelector('.status-dot');
        const statusText = elements.onlineStatus.querySelector('.status-text');
        
        if (AppState.onlineStatus) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'Online';
            elements.offlineIndicator.classList.add('hidden');
        } else {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'Offline';
            elements.offlineIndicator.classList.remove('hidden');
        }
    }
}

// ============================================
// Session Timeout Management
// ============================================
function initializeSessionTimeout() {
    // Reset timeout on user activity
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetSessionTimeout);
    });
}

function startSessionTimeout() {
    // 30 minutes timeout
    AppState.sessionTimeout = setTimeout(() => {
        showSessionModal();
    }, 30 * 60 * 1000); // 30 minutes
}

function resetSessionTimeout() {
    clearTimeout(AppState.sessionTimeout);
    if (AppState.isAuthenticated) {
        startSessionTimeout();
    }
}

function showSessionModal() {
    if (elements.sessionModal) {
        elements.sessionModal.classList.remove('hidden');
        
        let countdown = 60;
        elements.sessionCountdown.textContent = countdown;
        
        const countdownInterval = setInterval(() => {
            countdown--;
            elements.sessionCountdown.textContent = countdown;
            
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                handleLogout();
            }
        }, 1000);
        
        // Store interval to clear later
        AppState.sessionCountdownInterval = countdownInterval;
        
        // Setup modal button handlers
        if (elements.extendSession) {
            elements.extendSession.onclick = () => {
                clearInterval(AppState.sessionCountdownInterval);
                elements.sessionModal.classList.add('hidden');
                resetSessionTimeout();
                showNotification('Session extended', 'success');
            };
        }
        
        if (elements.logoutNow) {
            elements.logoutNow.onclick = () => {
                clearInterval(AppState.sessionCountdownInterval);
                handleLogout();
            };
        }
    }
}

// ============================================
// Back to Top Button
// ============================================
function initializeBackToTop() {
    if (!elements.backToTop) return;
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            elements.backToTop.classList.add('visible');
        } else {
            elements.backToTop.classList.remove('visible');
        }
    });
    
    elements.backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================
// Event Listeners Setup
// ============================================
function setupEventListeners() {
    // Login form
    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', handleLogin);
    }
    
    // Password toggle
    if (elements.passwordToggle && elements.passwordInput) {
        elements.passwordToggle.addEventListener('click', () => {
            const type = elements.passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            elements.passwordInput.setAttribute('type', type);
            elements.passwordToggle.textContent = type === 'password' ? '👁️' : '👁️‍🗨️';
        });
    }
    
    // Sidebar toggle buttons
    if (elements.sidebarToggle) {
        elements.sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    if (elements.hamburgerBtn) {
        elements.hamburgerBtn.addEventListener('click', toggleSidebar);
    }
    
    // Navigation items
    elements.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            if (page) {
                navigateToPage(page);
            }
        });
    });
    
    // Theme toggle
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Class tabs
    setupClassTabs();
    
    // Support form
    if (elements.supportForm) {
        elements.supportForm.addEventListener('submit', handleSupportForm);
    }
    
    // Profile save button
    if (elements.saveProfileBtn) {
        elements.saveProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            saveProfileData();
        });
    }
    
    // Profile reset button
    const resetProfileBtn = document.getElementById('resetProfile');
    if (resetProfileBtn) {
        resetProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Reset all profile changes?')) {
                updateUserDisplay();
                showNotification('Profile changes reset', 'info');
            }
        });
    }
    
    // Window resize handler
    window.addEventListener('resize', handleResize);
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    // Click outside to close sidebar on mobile
    document.addEventListener('click', handleOutsideClick);
    
    // Prevent sidebar auto-hide when sidebar is focused (accessibility)
    if (elements.sidebar) {
        elements.sidebar.addEventListener('focusin', () => {
            clearAutoHideTimer();
        });
    }
}

function handleResize() {
    updateSidebarForScreenSize();
    clearAutoHideTimer();
}

function handleKeyboardNavigation(e) {
    // ESC key closes sidebar and modal
    if (e.key === 'Escape') {
        if (AppState.sidebarOpen && window.innerWidth <= 1024) {
            closeSidebar();
        }
        if (!elements.sessionModal.classList.contains('hidden')) {
            elements.sessionModal.classList.add('hidden');
            resetSessionTimeout();
        }
    }
    
    // Alt + M toggles sidebar (accessibility)
    if (e.altKey && e.key === 'm') {
        e.preventDefault();
        toggleSidebar();
    }
    
    // Alt + T toggles theme
    if (e.altKey && e.key === 't') {
        e.preventDefault();
        toggleTheme();
    }
    
    // Alt + N toggles notifications
    if (e.altKey && e.key === 'n') {
        e.preventDefault();
        toggleNotificationCenter();
    }
}

function handleOutsideClick(e) {
    if (window.innerWidth <= 1024 && AppState.sidebarOpen) {
        const sidebar = elements.sidebar;
        const hamburger = elements.hamburgerBtn;
        
        if (sidebar && !sidebar.contains(e.target) && 
            hamburger && !hamburger.contains(e.target) &&
            elements.edgeTrigger && !elements.edgeTrigger.contains(e.target)) {
            closeSidebar();
        }
    }
}

// ============================================
// Utility Functions
// ============================================
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function formatTimeAgo(timestamp) {
    const now = new Date();
    const date = new Date(timestamp);
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'just now';
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    
    return formatDate(date);
}

function sanitizeInput(input) {
    const div = document.creaWteElement('div');
    div.textContent = input;
    return div.innerHTML;
}

// ============================================
// Export for potential future module system
// ============================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppState,
        navigateToPage,
        toggleTheme,
        handleLogout,
        showNotification
    };
}

// Request notification permission on startup
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}
