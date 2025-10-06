// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBVFs5r8gODeygdF6BAMoJf2imAeBl-eXU",
    authDomain: "ecocycle-e07d2.firebaseapp.com",
    projectId: "ecocycle-e07d2",
    storageBucket: "ecocycle-e07d2.firebasestorage.app",
    messagingSenderId: "260728095769",
    appId: "1:260728095769:web:5149f4cc60236fef251688",
    measurementId: "G-77P1NJ65F0"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Global Variables
let currentUser = null;
let userData = null;

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const logoutBtn = document.getElementById('logoutBtn');
const getStartedBtn = document.getElementById('getStartedBtn');
const authModal = document.getElementById('authModal');
const closeModal = document.getElementById('closeModal');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');
const navLinks = document.getElementById('navLinks');
const userMenu = document.getElementById('userMenu');
const dashboard = document.getElementById('dashboard');
const hero = document.querySelector('.hero');
const features = document.querySelector('.features');

// Enhanced Toast Notification Function
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';
    
    // Add animation
    toast.style.animation = 'slideIn 0.3s ease-out';
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            toast.style.display = 'none';
        }, 300);
    }, duration);
}

// Form Validation Functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function validateName(name) {
    return name.trim().length >= 2;
}

// Enhanced Error Handling
function handleAuthError(error) {
    let errorMessage = 'An error occurred. Please try again.';
    
    switch (error.code) {
        case 'auth/user-not-found':
            errorMessage = 'No account found with this email address.';
            break;
        case 'auth/wrong-password':
            errorMessage = 'Incorrect password. Please try again.';
            break;
        case 'auth/email-already-in-use':
            errorMessage = 'An account with this email already exists.';
            break;
        case 'auth/weak-password':
            errorMessage = 'Password should be at least 6 characters long.';
            break;
        case 'auth/invalid-email':
            errorMessage = 'Please enter a valid email address.';
            break;
        case 'auth/too-many-requests':
            errorMessage = 'Too many failed attempts. Please try again later.';
            break;
        case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your connection.';
            break;
        default:
            errorMessage = error.message || errorMessage;
    }
    
    showToast(errorMessage, 'error');
}

// Enhanced Modal Functions
function openModal(formType = 'login') {
    authModal.style.display = 'block';
    
    // Hide all forms first
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('resetForm').style.display = 'none';
    
    // Show the requested form
    if (formType === 'login') {
        document.getElementById('loginForm').style.display = 'block';
    } else if (formType === 'signup') {
        document.getElementById('signupForm').style.display = 'block';
    } else if (formType === 'reset') {
        document.getElementById('resetForm').style.display = 'block';
    }
}

// Password Reset Form Handler
document.getElementById('resetFormElement').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('resetEmail').value.trim();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Validation
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
    }
    
    // Show loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    try {
        await resetPassword(email);
        // Close modal after successful reset
        setTimeout(() => {
            closeModalFunc();
        }, 2000);
    } finally {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Enhanced Form Switch Event Listeners
switchToSignup.addEventListener('click', (e) => {
    e.preventDefault();
    openModal('signup');
});

switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    openModal('login');
});

// Password reset links
document.getElementById('forgotPassword').addEventListener('click', (e) => {
    e.preventDefault();
    openModal('reset');
});

document.getElementById('switchToLoginFromReset').addEventListener('click', (e) => {
    e.preventDefault();
    openModal('login');
});

document.getElementById('switchToSignupFromReset').addEventListener('click', (e) => {
    e.preventDefault();
    openModal('signup');
});

// Close Modal Function
function closeModalFunc() {
    authModal.style.display = 'none';
    // Clear all form inputs
    document.getElementById('loginFormElement').reset();
    document.getElementById('signupFormElement').reset();
    document.getElementById('resetFormElement').reset();
}

// Event Listeners for Modal
loginBtn.addEventListener('click', () => openModal('login'));
signupBtn.addEventListener('click', () => openModal('signup'));
getStartedBtn.addEventListener('click', () => openModal('signup'));
closeModal.addEventListener('click', closeModalFunc);

window.addEventListener('click', (e) => {
    if (e.target === authModal) {
        closeModalFunc();
    }
});

// Enhanced Login Form Handler
document.getElementById('loginFormElement').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Validation
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
    }
    
    if (!validatePassword(password)) {
        showToast('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    // Show loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing in...';
    submitBtn.disabled = true;
    
    try {
        await auth.signInWithEmailAndPassword(email, password);
        showToast('Welcome back!', 'success');
        closeModalFunc();
    } catch (error) {
        handleAuthError(error);
    } finally {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Enhanced Signup Form Handler
document.getElementById('signupFormElement').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const userType = document.getElementById('userType').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Validation
    if (!validateName(name)) {
        showToast('Please enter your full name (at least 2 characters).', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
    }
    
    if (!validatePassword(password)) {
        showToast('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    if (!userType) {
        showToast('Please select your user type.', 'error');
        return;
    }
    
    // Show loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Creating account...';
    submitBtn.disabled = true;
    
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Update profile
        await user.updateProfile({
            displayName: name
        });
        
        // Create user document in Firestore with enhanced structure
        await db.collection('users').doc(user.uid).set({
            name: name,
            email: email,
            userType: userType,
            points: 0,
            totalRecycled: 0,
            totalCollections: 0,
            profile: {
                phone: '',
                address: '',
                bio: '',
                avatar: '',
                preferences: {
                    notifications: true,
                    emailUpdates: true,
                    smsUpdates: false
                }
            },
            achievements: [],
            badges: [],
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            isActive: true
        });
        
        showToast('Account created successfully! Welcome to EcoCycle!', 'success');
        closeModalFunc();
    } catch (error) {
        handleAuthError(error);
    } finally {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Logout Handler
logoutBtn.addEventListener('click', async () => {
    try {
        await auth.signOut();
        showToast('Logged out successfully', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Enhanced Auth State Observer
auth.onAuthStateChanged(async (user) => {
    if (user) {
        currentUser = user;
        
        // Update UI for logged-in user
        navLinks.style.display = 'none';
        document.getElementById('userNavLinks').style.display = 'flex';
        userMenu.style.display = 'flex';
        document.getElementById('userName').textContent = user.displayName || user.email;
        
        // Show dashboard by default for logged-in users
        showPage('dashboard');
        
        // Load user data
        try {
            await loadUserData(user.uid);
            await loadCollections(user.uid);
            await loadStats();
            
            // Update last login time
            await db.collection('users').doc(user.uid).update({
                lastLogin: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error('Error loading user data:', error);
            showToast('Error loading user data. Please refresh the page.', 'error');
        }
    } else {
        currentUser = null;
        userData = null;
        
        // Update UI for logged-out user
        navLinks.style.display = 'flex';
        document.getElementById('userNavLinks').style.display = 'none';
        userMenu.style.display = 'none';
        
        // Show home page for logged-out users
        showPage('home');
        
        // Load public stats
        await loadStats();
    }
});

// Password Reset Function
async function resetPassword(email) {
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address.', 'error');
        return false;
    }
    
    try {
        await auth.sendPasswordResetEmail(email);
        showToast('Password reset email sent! Check your inbox.', 'success');
        return true;
    } catch (error) {
        handleAuthError(error);
        return false;
    }
}

// Load User Data
async function loadUserData(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            document.getElementById('dashboardUserName').textContent = userData.name;
            document.getElementById('userPoints').textContent = userData.points || 0;
            document.getElementById('userRecycled').textContent = `${userData.totalRecycled || 0} kg`;
            document.getElementById('userCollections').textContent = userData.totalCollections || 0;
            
            // Calculate trees saved (rough estimate: 1 tree per 50kg recycled)
            const treesSaved = Math.floor((userData.totalRecycled || 0) / 50);
            document.getElementById('treesEquiv').textContent = treesSaved;
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Load Collections
async function loadCollections(userId) {
    try {
        const collectionsSnapshot = await db.collection('collections')
            .where('userId', '==', userId)
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get();
        
        const collectionsList = document.getElementById('collectionsList');
        
        if (collectionsSnapshot.empty) {
            collectionsList.innerHTML = '<p class="empty-state">No active collections</p>';
            return;
        }
        
        collectionsList.innerHTML = '';
        
        collectionsSnapshot.forEach(doc => {
            const collection = doc.data();
            const collectionElement = createCollectionElement(collection);
            collectionsList.appendChild(collectionElement);
        });
    } catch (error) {
        console.error('Error loading collections:', error);
    }
}

// Create Collection Element
function createCollectionElement(collection) {
    const div = document.createElement('div');
    div.className = 'collection-item';
    
    const statusClass = `status-${collection.status || 'pending'}`;
    
    div.innerHTML = `
        <div class="collection-header">
            <span class="collection-type">${capitalizeFirst(collection.wasteType)}</span>
            <span class="collection-status ${statusClass}">${capitalizeFirst(collection.status || 'pending')}</span>
        </div>
        <div class="collection-details">
            <div><strong>Date:</strong> ${collection.collectionDate} at ${collection.collectionTime}</div>
            <div><strong>Address:</strong> ${collection.address}</div>
            <div><strong>Weight:</strong> ${collection.estimatedWeight} kg</div>
        </div>
    `;
    
    return div;
}

// Collection Form Handler
document.getElementById('collectionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
        showToast('Please login first', 'error');
        return;
    }
    
    const wasteType = document.getElementById('wasteType').value;
    const collectionDate = document.getElementById('collectionDate').value;
    const collectionTime = document.getElementById('collectionTime').value;
    const address = document.getElementById('address').value;
    const estimatedWeight = parseInt(document.getElementById('estimatedWeight').value);
    
    try {
        await db.collection('collections').add({
            userId: currentUser.uid,
            wasteType: wasteType,
            collectionDate: collectionDate,
            collectionTime: collectionTime,
            address: address,
            estimatedWeight: estimatedWeight,
            status: 'pending',
            assignedCollector: null,
            collectorNotes: '',
            actualWeight: null,
            collectionImages: [],
            paymentStatus: 'pending',
            paymentAmount: calculateCollectionFee(estimatedWeight, wasteType),
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Award points for requesting collection
        await db.collection('users').doc(currentUser.uid).update({
            points: firebase.firestore.FieldValue.increment(10),
            totalCollections: firebase.firestore.FieldValue.increment(1)
        });
        
        showToast('Collection requested successfully! +10 points', 'success');
        
        // Reset form
        document.getElementById('collectionForm').reset();
        
        // Reload collections and user data
        await loadCollections(currentUser.uid);
        await loadUserData(currentUser.uid);
        await loadStats();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Animated Counter Function
function animateCounter(element, targetValue, duration = 2000) {
    const startValue = 0;
    const increment = targetValue / (duration / 16);
    let currentValue = startValue;
    
    const timer = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            currentValue = targetValue;
            clearInterval(timer);
        }
        element.textContent = Math.floor(currentValue);
    }, 16);
}

// Animate Progress Bar
function animateProgressBar(element, percentage, duration = 2000) {
    element.style.width = '0%';
    setTimeout(() => {
        element.style.width = percentage + '%';
    }, 100);
}

// Load Platform Stats
async function loadStats() {
    try {
        // Count total users
        const usersSnapshot = await db.collection('users').get();
        const totalUsers = usersSnapshot.size;
        
        // Count total collections
        const collectionsSnapshot = await db.collection('collections').get();
        const totalCollections = collectionsSnapshot.size;
        
        // Calculate total recycled
        let totalRecycled = 0;
        const usersData = await db.collection('users').get();
        usersData.forEach(doc => {
            totalRecycled += doc.data().totalRecycled || 0;
        });
        
        // Animate counters
        animateCounter(document.getElementById('totalUsers'), totalUsers);
        animateCounter(document.getElementById('totalCollections'), totalCollections);
        animateCounter(document.getElementById('totalRecycled'), totalRecycled);
        
        // Update data attributes for progress bars
        const statCards = document.querySelectorAll('.stat-card');
        statCards[0].setAttribute('data-target', totalUsers);
        statCards[1].setAttribute('data-target', totalCollections);
        statCards[2].setAttribute('data-target', totalRecycled);
        
        // Animate progress bars
        const progressBars = document.querySelectorAll('.progress-bar');
        const maxValues = [1000, 500, 2000]; // Max values for progress calculation
        
        progressBars.forEach((bar, index) => {
            const values = [totalUsers, totalCollections, totalRecycled];
            const percentage = Math.min((values[index] / maxValues[index]) * 100, 100);
            animateProgressBar(bar, percentage);
        });
        
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Helper function to capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Calculate collection fee based on weight and waste type
function calculateCollectionFee(weight, wasteType) {
    const baseRate = {
        'general': 50,
        'recyclable': 30,
        'organic': 40,
        'hazardous': 100
    };
    return baseRate[wasteType] * weight;
}

// Database helper functions
async function createRecycler(recyclerData) {
    try {
        await db.collection('recyclers').add({
            ...recyclerData,
            isActive: true,
            rating: 0,
            totalCollections: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return true;
    } catch (error) {
        console.error('Error creating recycler:', error);
        return false;
    }
}

async function getRecyclers() {
    try {
        const snapshot = await db.collection('recyclers')
            .where('isActive', '==', true)
            .get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting recyclers:', error);
        return [];
    }
}

async function updateUserProfile(userId, profileData) {
    try {
        await db.collection('users').doc(userId).update({
            profile: profileData,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return true;
    } catch (error) {
        console.error('Error updating profile:', error);
        return false;
    }
}

// Navigation system
function showPage(pageId) {
    // Hide all pages
    const pages = ['home', 'features', 'about', 'dashboard', 'profile', 'collections', 'recyclers', 'analytics'];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) {
            element.style.display = 'none';
        }
    });
    
    // Show selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
    }
    
    // Update active navigation
    updateActiveNav(pageId);
}

function updateActiveNav(activePage) {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activePage}`) {
            link.classList.add('active');
        }
    });
}

// Set minimum date for collection date picker to today
const today = new Date().toISOString().split('T')[0];
const collectionDateInput = document.getElementById('collectionDate');
if (collectionDateInput) {
    collectionDateInput.setAttribute('min', today);
}

// Loading State Management
function showLoading(element) {
    element.classList.add('loading');
}

function hideLoading(element) {
    element.classList.remove('loading');
}

// Enhanced Page Load Animation
function initPageAnimations() {
    // Add fade-in animation to elements as they come into view
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe feature cards and other elements
    document.querySelectorAll('.feature-card, .dashboard-card').forEach(card => {
        observer.observe(card);
    });
}

// Enhanced Stats Loading with Skeleton
async function loadStatsWithSkeleton() {
    const statCards = document.querySelectorAll('.stat-card');
    
    // Show skeleton loading
    statCards.forEach(card => {
        const numberElement = card.querySelector('.stat-number');
        const progressElement = card.querySelector('.progress-bar');
        
        numberElement.classList.add('skeleton', 'skeleton-text');
        progressElement.style.width = '0%';
    });
    
    try {
        await loadStats();
    } catch (error) {
        console.error('Error loading stats:', error);
    } finally {
        // Remove skeleton loading
        statCards.forEach(card => {
            const numberElement = card.querySelector('.stat-number');
            numberElement.classList.remove('skeleton', 'skeleton-text');
        });
    }
}

// Initialize page animations
document.addEventListener('DOMContentLoaded', () => {
    initPageAnimations();
    loadStatsWithSkeleton();
    
    // Add navigation event listeners
    setupNavigation();
    
    // Setup profile form
    setupProfileForm();
    
    // Setup collections management
    setupCollectionsManagement();
    
    // Setup recyclers directory
    setupRecyclersDirectory();
    
    // Setup analytics
    setupAnalytics();
    
    // Setup newsletter
    setupNewsletter();
    
    // Test Firebase connection
    console.log('🔥 Firebase initialized successfully!');
    console.log('📊 Project:', firebaseConfig.projectId);
    console.log('🔐 Auth Domain:', firebaseConfig.authDomain);
});

// Setup Navigation
function setupNavigation() {
    // Handle navigation clicks
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('href').substring(1);
            showPage(targetPage);
        });
    });
}

// Setup Profile Form
function setupProfileForm() {
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!currentUser) {
                showToast('Please login first', 'error');
                return;
            }
            
            const profileData = {
                phone: document.getElementById('profilePhone').value,
                address: document.getElementById('profileAddress').value,
                bio: document.getElementById('profileBio').value,
                preferences: {
                    notifications: document.getElementById('notificationsToggle').checked,
                    emailUpdates: document.getElementById('emailUpdatesToggle').checked,
                    smsUpdates: document.getElementById('smsUpdatesToggle').checked
                }
            };
            
            try {
                await updateUserProfile(currentUser.uid, profileData);
                showToast('Profile updated successfully!', 'success');
            } catch (error) {
                showToast('Error updating profile', 'error');
            }
        });
    }
}

// Setup Collections Management
function setupCollectionsManagement() {
    const newCollectionBtn = document.getElementById('newCollectionBtn');
    if (newCollectionBtn) {
        newCollectionBtn.addEventListener('click', () => {
            showPage('dashboard');
        });
    }
    
    // Setup filters
    const statusFilter = document.getElementById('statusFilter');
    const wasteTypeFilter = document.getElementById('wasteTypeFilter');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            filterCollections();
        });
    }
    
    if (wasteTypeFilter) {
        wasteTypeFilter.addEventListener('change', () => {
            filterCollections();
        });
    }
}

// Setup Recyclers Directory
function setupRecyclersDirectory() {
    const recyclerSearch = document.getElementById('recyclerSearch');
    const wasteTypeFilterRecyclers = document.getElementById('wasteTypeFilterRecyclers');
    
    if (recyclerSearch) {
        recyclerSearch.addEventListener('input', () => {
            filterRecyclers();
        });
    }
    
    if (wasteTypeFilterRecyclers) {
        wasteTypeFilterRecyclers.addEventListener('change', () => {
            filterRecyclers();
        });
    }
}

// Setup Analytics
function setupAnalytics() {
    const timeRange = document.getElementById('timeRange');
    if (timeRange) {
        timeRange.addEventListener('change', () => {
            loadAnalyticsData();
        });
    }
}

// Setup Newsletter
function setupNewsletter() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = e.target.querySelector('input[type="email"]').value.trim();
            const submitBtn = e.target.querySelector('button[type="submit"]');
            
            if (!validateEmail(email)) {
                showToast('Please enter a valid email address.', 'error');
                return;
            }
            
            // Show loading state
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Subscribing...';
            submitBtn.disabled = true;
            
            try {
                // Store newsletter subscription in Firestore
                await db.collection('newsletter').add({
                    email: email,
                    subscribedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    isActive: true
                });
                
                showToast('Successfully subscribed to our newsletter!', 'success');
                e.target.reset();
            } catch (error) {
                console.error('Newsletter subscription error:', error);
                showToast('Error subscribing to newsletter. Please try again.', 'error');
            } finally {
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// Filter Collections
function filterCollections() {
    // Implementation for filtering collections
    console.log('Filtering collections...');
}

// Filter Recyclers
function filterRecyclers() {
    // Implementation for filtering recyclers
    console.log('Filtering recyclers...');
}

// Load Analytics Data
function loadAnalyticsData() {
    // Implementation for loading analytics data
    console.log('Loading analytics data...');
}

// Simulate real-time updates for demo purposes
setInterval(() => {
    if (!currentUser) {
        loadStatsWithSkeleton();
    }
}, 30000); // Update every 30 seconds

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Animate stats on scroll (optional enhancement)
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideIn 0.5s ease-out';
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-card, .feature-card').forEach(card => {
    observer.observe(card);
});