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
    sidebarOpen: false,
    sidebarAutoHideTimer: null,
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
};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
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
}

function showApp() {
    elements.loginPage.classList.add('hidden');
    elements.appContainer.classList.remove('hidden');
    AppState.isAuthenticated = true;
    
    // Load saved profile data if exists
    loadProfileData();
}

function handleLogin(event) {
    event.preventDefault();
    
    const studentId = document.getElementById('studentId').value;
    const password = document.getElementById('password').value;
    
    // Mock authentication - accept any credentials
    if (studentId && password) {
        // Generate a mock user profile
        const user = {
            id: studentId,
            name: studentId.split('@')[0] || 'Student',
            email: studentId.includes('@') ? studentId : `${studentId}@hybridgurukul.com`,
            class: 'Class 10',
            phone: '+91 1234567890',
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
        
        // Clear form
        elements.loginForm.reset();
    } else {
        alert('Please enter both Student ID/Email and Password');
    }
}

function handleLogout() {
    // Clear authentication
    localStorage.removeItem('hybridGurukulAuth');
    AppState.isAuthenticated = false;
    AppState.currentUser = null;
    AppState.sidebarOpen = false;
    AppState.currentPage = 'dashboard';
    
    // Close sidebar
    closeSidebar();
    
    // Return to login
    showLogin();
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
        
        // Update profile form fields
        const profileNameInput = document.getElementById('profileNameInput');
        const profileEmailInput = document.getElementById('profileEmailInput');
        const profileClassInput = document.getElementById('profileClassInput');
        const profilePhoneInput = document.getElementById('profilePhoneInput');
        
        if (profileNameInput) profileNameInput.value = userName;
        if (profileEmailInput) profileEmailInput.value = AppState.currentUser.email || '';
        if (profileClassInput) profileClassInput.value = AppState.currentUser.class || '';
        if (profilePhoneInput) profilePhoneInput.value = AppState.currentUser.phone || '';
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
    
    if (profileNameInput && profileEmailInput && profileClassInput && profilePhoneInput) {
        const profileData = {
            name: profileNameInput.value || AppState.currentUser.name,
            email: profileEmailInput.value || AppState.currentUser.email,
            class: profileClassInput.value || AppState.currentUser.class,
            phone: profilePhoneInput.value || AppState.currentUser.phone,
        };
        
        AppState.currentUser = { ...AppState.currentUser, ...profileData };
        localStorage.setItem('hybridGurukulProfile', JSON.stringify(profileData));
        
        updateUserDisplay();
        
        // Show success feedback
        showNotification('Profile updated successfully!');
    }
}

// ============================================
// Sidebar/Navbar Management
// ============================================
function openSidebar() {
    elements.sidebar.classList.add('open');
    AppState.sidebarOpen = true;
    clearAutoHideTimer();
}

function closeSidebar() {
    elements.sidebar.classList.remove('open');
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
    
    // Mouse enter on left edge
    elements.edgeTrigger.addEventListener('mouseenter', () => {
        if (!AppState.sidebarOpen) {
            openSidebar();
            elements.edgeTrigger.classList.add('active');
        }
    });
    
    // Mouse leave from sidebar area
    elements.sidebar.addEventListener('mouseleave', (e) => {
        // Only auto-hide if mouse is moving away from sidebar
        if (AppState.sidebarOpen) {
            startAutoHideTimer();
        }
    });
    
    // Keep sidebar open when hovering over it
    elements.sidebar.addEventListener('mouseenter', () => {
        clearAutoHideTimer();
    });
    
    // Keep sidebar open when hovering over edge trigger when sidebar is open
    elements.edgeTrigger.addEventListener('mouseenter', () => {
        clearAutoHideTimer();
    });
}

function startAutoHideTimer() {
    clearAutoHideTimer();
    AppState.sidebarAutoHideTimer = setTimeout(() => {
        if (AppState.sidebarOpen) {
            closeSidebar();
        }
    }, 300); // Hide after 300ms of inactivity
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
        if (pageName === 'achievements') {
            animateProgressCircle();
        }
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
    
    // Close sidebar on mobile after navigation (optional)
    if (window.innerWidth <= 768) {
        closeSidebar();
    }
}

function animateProgressCircle() {
    const progressCircleFill = document.querySelector('.progress-ring-fill');
    if (progressCircleFill) {
        const circumference = 2 * Math.PI * 54; // radius = 54
        const percentage = 85;
        const offset = circumference - (percentage / 100) * circumference;
        
        // Reset and animate
        progressCircleFill.style.strokeDasharray = circumference;
        progressCircleFill.style.strokeDashoffset = circumference;
        
        // Trigger animation after a brief delay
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
        mentor: 'Mentor Sessions',
        achievements: 'Achievements',
        about: 'About Hybrid Gurukul',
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
// Theme Management
// ============================================
function initializeTheme() {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('hybridGurukulTheme');
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        AppState.theme = savedTheme;
    } else {
        // Default to light mode
        AppState.theme = 'light';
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
        message: document.getElementById('supportMessage').value,
    };
    
    // In a real application, this would send data to a backend
    console.log('Support form submitted:', formData);
    
    // Show success message
    showNotification('Thank you! Your message has been received. We\'ll get back to you soon.');
    
    // Reset form
    event.target.reset();
}

// ============================================
// Notification System
// ============================================
function showNotification(message, duration = 3000) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent-primary);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes if not already in style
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
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove after duration
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, duration);
}

// ============================================
// Event Listeners Setup
// ============================================
function setupEventListeners() {
    // Login form
    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', handleLogin);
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
    
    // Emotional check-in button
    const emotionalCheckInBtn = document.querySelector('.card-emotional .btn');
    if (emotionalCheckInBtn) {
        emotionalCheckInBtn.addEventListener('click', () => {
            showNotification('Thank you for checking in! Remember, your well-being matters. 💚');
        });
    }
    
    // Keyboard navigation for sidebar
    document.addEventListener('keydown', (e) => {
        // ESC key closes sidebar
        if (e.key === 'Escape' && AppState.sidebarOpen) {
            closeSidebar();
        }
        
        // Alt + M toggles sidebar (accessibility)
        if (e.altKey && e.key === 'm') {
            e.preventDefault();
            toggleSidebar();
        }
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && AppState.sidebarOpen) {
            const sidebar = elements.sidebar;
            const hamburger = elements.hamburgerBtn;
            
            if (sidebar && !sidebar.contains(e.target) && 
                hamburger && !hamburger.contains(e.target) &&
                elements.edgeTrigger && !elements.edgeTrigger.contains(e.target)) {
                closeSidebar();
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
        // Auto-close sidebar on mobile when resizing to desktop
        if (window.innerWidth > 768 && AppState.sidebarOpen) {
            // Keep sidebar closed by default on desktop (hover to open)
            closeSidebar();
        }
    });
    
    // Prevent sidebar auto-hide when sidebar is focused (accessibility)
    if (elements.sidebar) {
        elements.sidebar.addEventListener('focusin', () => {
            clearAutoHideTimer();
        });
    }
}

// ============================================
// Utility Functions
// ============================================
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
}

function formatTime(time) {
    return new Date(time).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// Export for potential future module system
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppState,
        navigateToPage,
        toggleTheme,
        handleLogout,
    };
}