/* KTNP Premium Shop Logic */

/* --- Data --- */
const categories = ['Snacks', 'Food', 'Beverages', 'Dairy Products'];
const brands = [
    'Snickers', 'Pepero', 'Farm Fresh', 'Ayam Brand', '100 Plus',
    'Maggi', 'Jasmine', 'Kimball', 'Fanta', 'Yeos',
    'F&N', 'Spritzer', 'Anchor', 'Adabi', 'Dairy\ Champ',
    'Monster', 'Marigold', 'Haribo', 'KitKat', 'Oreo'
];

// Product Data - Now hydrated from DOM
let productsData = [];

/* --- State --- */
let cart = [];
let currentUser = null;
let trackingInterval = null;

/* --- DOM Elements --- */
const productsGrid = document.getElementById('productsGrid');
const brandList = document.getElementById('brandList');
const cartCountSpan = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const authModal = document.getElementById('authModal');
const progressBar = document.getElementById('progressBar');
const toast = document.getElementById('toast');

/* --- Initialization --- */
// --- Christmas Music (15s Timer) ---
function playChristmasMusic() {
    const audio = document.getElementById('bg-music');
    if (!audio) return;

    // Set volume to a pleasant background level
    audio.volume = 0.5;

    // Try to play immediately
    const playPromise = audio.play();

    if (playPromise !== undefined) {
        playPromise.then(_ => {
            console.log("Audio playing automatically.");
            startMusicTimer(audio);
        }).catch(error => {
            console.log("Autoplay prevented. Waiting for user interaction.");
            // Add one-time click listener to start music
            document.addEventListener('click', function unlockAudio() {
                audio.play();
                startMusicTimer(audio);
                document.removeEventListener('click', unlockAudio);
            }, { once: true });
        });
    }
}

function startMusicTimer(audio) {
    // Stop after 20 seconds
    setTimeout(() => {
        if (!audio.paused) {
            // Fade out effect
            let fadeOut = setInterval(() => {
                if (audio.volume > 0.05) {
                    audio.volume -= 0.05;
                } else {
                    audio.pause();
                    audio.currentTime = 0; // Reset
                    clearInterval(fadeOut);
                    console.log("Audio stopped after 20s.");
                }
            }, 200);
        }
    }, 20000);
}

window.addEventListener('DOMContentLoaded', () => {
    initBrands();
    initializeProducts(); // Hydrate state from static HTML
    renderProducts('all'); // Display all products initially
    checkLogin();
    updateCartUI();
    playChristmasMusic(); // Attempt music playback

    // Surprise Me Button
    const surpriseBtn = document.getElementById('surpriseBtn');
    if (surpriseBtn) {
        surpriseBtn.addEventListener('click', () => {
            const audio = document.getElementById('bg-music');
            if (audio) {
                if (audio.paused) {
                    audio.play().then(() => {
                        console.log("Surprise! Audio playing.");
                        surpriseBtn.innerHTML = "Playing... 🎶";
                        surpriseBtn.classList.add('playing');
                        // Start 20s timer
                        startMusicTimer(audio);

                        // Reset button after 20s
                        setTimeout(() => {
                            surpriseBtn.innerHTML = "Surprise Me 🎁";
                            surpriseBtn.classList.remove('playing');
                        }, 20000);

                    }).catch(e => console.error("Play failed:", e));
                } else {
                    audio.pause();
                    audio.currentTime = 0;
                    surpriseBtn.innerHTML = "Surprise Me 🎁";
                    surpriseBtn.classList.remove('playing');
                }
            }
        });
    }

    // Scroll Progress
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + "%";
    });

    // Active Section Spy
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';

        // Check if at bottom of page
        if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 10) {
            current = 'contact'; // Force last section
        } else {
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                // -150 offset for better user feel (nav height + padding)
                if (pageYOffset >= (sectionTop - 250)) { // Increased offset to trigger earlier
                    current = section.getAttribute('id');
                }
            });
        }

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (current && link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    initGlobalSnow();
});

/* --- Feature: Snow Effect --- */
function initGlobalSnow() {
    const snowContainer = document.createElement('div');
    snowContainer.id = 'snow-container';
    document.body.appendChild(snowContainer);

    const particleCount = 50; // Number of snowflakes

    for (let i = 0; i < particleCount; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');

        // Random properties
        const size = Math.random() * 5 + 2 + 'px'; // 2px to 7px
        const left = Math.random() * 100 + 'vw';
        const duration = Math.random() * 2 + 1 + 's'; // 1s to 3s fall time
        const delay = Math.random() * 1 + 's'; // Start within first second

        snowflake.style.width = size;
        snowflake.style.height = size;
        snowflake.style.left = left;
        snowflake.style.animationDuration = duration;
        snowflake.style.animationDelay = delay;

        snowContainer.appendChild(snowflake);
    }

    // Remove snow after 8 seconds
    setTimeout(() => {
        snowContainer.style.transition = 'opacity 1s ease';
        snowContainer.style.opacity = '0';
        setTimeout(() => {
            snowContainer.remove();
        }, 1000);
    }, 8000);
}

/* --- Feature: Brand Marquee --- */
const teamMembers = [
    {
        name: "Katrina Tan Zi Qing",
        role: "Operations Director",
        quote: "Excellence is not an act, but a habit.",
        image: "assets/Katrina_Tan.png"
    },
    {
        name: "Thiviyashre A/P Loganathan",
        role: "Marketing Manager",
        quote: "Stories connect us, but trust keeps us together.",
        image: "assets/Thiviyashre_Loganathan.jpg"
    },
    {
        name: "Nurul Raseena Binti Safiullah",
        role: "Finance Director",
        quote: "Integrity represents the currency of our success.",
        image: "assets/Nurul_Raseena.jpg"
    },
    {
        name: "Parsa Markazi",
        role: "Head of IT Department",
        quote: "Innovation is the heartbeat of progress.",
        image: "assets/Parsa_Markazi.jpg"
    }
];

function initBrands() {
    brands.forEach(brand => {
        const span = document.createElement('span');
        span.textContent = brand;
        span.style.fontSize = "1.5rem";
        span.style.fontWeight = "bold";
        span.style.color = "#c6a363";
        // Duplicate for seamless loop if needed, but CSS handles basic loop
        brandList.appendChild(span);
    });
    // Clone for seamless loop effect
    brands.forEach(brand => {
        const span = document.createElement('span');
        span.textContent = brand;
        span.style.fontSize = "1.5rem";
        span.style.fontWeight = "bold";
        span.style.color = "#c6a363";
        brandList.appendChild(span);
    });

    renderTeam();
}

function renderTeam() {
    const grid = document.getElementById('teamGrid');
    grid.innerHTML = '';
    teamMembers.forEach(member => {
        const div = document.createElement('div');
        div.className = 'member-card';

        // First letter styling
        const firstLetter = member.name.charAt(0);
        const restOfName = member.name.slice(1);
        const styledName = `<span style="color: var(--primary-gold); font-size: 1.25em;">${firstLetter}</span>${restOfName}`;

        div.innerHTML = `
            <div class="member-img-container">
                <div class="member-img-front">
                    <img src="${member.image}" alt="${member.name}">
                </div>
                <div class="member-img-back">
                    <p class="member-quote">"${member.quote}"</p>
                </div>
            </div>
            <h4>${styledName}</h4>
            <small style="color: #b3b3b3;">${member.role}</small>
        `;
        grid.appendChild(div);
    });
}

function initializeProducts() {
    const cards = document.querySelectorAll('.product-card');
    productsData = Array.from(cards).map(card => {
        const imgEl = card.querySelector('.product-img img');
        return {
            id: parseInt(card.dataset.id),
            name: card.dataset.name,
            price: parseFloat(card.dataset.price),
            category: card.dataset.category,
            stock: parseInt(card.dataset.stock),
            image: imgEl ? imgEl.src : '',
            element: card
        };
    });
}

/* --- Feature: Products --- */
function renderProducts(filter) {
    productsData.forEach(p => {
        if (filter === 'all' || p.category.toLowerCase().includes(filter.toLowerCase())) {
            p.element.style.display = 'block';
        } else {
            p.element.style.display = 'none';
        }
    });

    // Update buttons state
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === filter || (filter === 'all' && btn.textContent === 'All')) {
            btn.classList.add('active');
        }
    });
}

function filterProducts(cat) {
    renderProducts(cat);
}

/* --- Feature: Toggle Products Visibility --- */
function toggleProducts() {
    const filterBar = document.querySelector('.filter-bar');
    const productsGrid = document.getElementById('productsGrid');
    const toggleIcon = document.getElementById('toggleIcon');
    const toggleText = document.getElementById('toggleText');

    // Check if products are currently visible
    const isVisible = productsGrid.style.opacity !== '0';

    if (isVisible) {
        // Hide products with fade effect
        productsGrid.style.transition = 'opacity 0.5s ease';
        productsGrid.style.opacity = '0';
        filterBar.style.transition = 'opacity 0.5s ease';
        filterBar.style.opacity = '0';

        setTimeout(() => {
            productsGrid.style.display = 'none';
            filterBar.style.display = 'none';
        }, 500);

        // Update button
        toggleIcon.className = 'fa-solid fa-eye-slash';
        toggleText.textContent = 'Show Products';
    } else {
        // Show products with fade effect
        productsGrid.style.display = 'grid';
        filterBar.style.display = 'flex';

        setTimeout(() => {
            productsGrid.style.opacity = '1';
            filterBar.style.opacity = '1';
        }, 10);

        // Update button
        toggleIcon.className = 'fa-solid fa-eye';
        toggleText.textContent = 'Hide Products';
    }
}

/* --- Feature: Cart --- */
/* --- Feature: Cart --- */
function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);

    // Safety check for stock
    if (product.stock <= 0) {
        showToast("Item is Out of Stock!");
        return;
    }

    // Check DOM state to be sure
    const stockSpan = document.getElementById(`stock-${productId}`);
    let currentStock = parseInt(stockSpan.textContent);

    if (currentStock <= 0) {
        showToast("Item is Out of Stock!");
        return;
    }

    // Decrement Stock
    product.stock--;
    updateProductStockUI(productId, product.stock);

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        // Ensure image is captured if not already
        if (!product.image) {
            const imgEl = product.element.querySelector('.product-img img');
            product.image = imgEl ? imgEl.src : '';
        }
        cart.push({ ...product, quantity: 1 });
    }

    showToast(`Added ${product.name} to Cart`);
    updateCartUI();
}

function updateProductStockUI(id, newStock) {
    const stockDisplay = document.getElementById(`stock-${id}`);
    if (stockDisplay) stockDisplay.textContent = newStock;

    const btn = document.querySelector(`.product-card[data-id="${id}"] .add-btn`);
    const card = document.querySelector(`.product-card[data-id="${id}"]`);

    if (newStock === 0) {
        if (btn) {
            btn.textContent = 'Out of Stock';
            btn.disabled = true;
        }
        if (card) card.classList.add('oos');
    } else {
        if (btn) {
            btn.textContent = 'Add to Cart';
            btn.disabled = false;
        }
        if (card) card.classList.remove('oos');
    }
}

function changeQty(id, change) {
    const itemIndex = cart.findIndex(i => i.id === id);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    const product = productsData.find(p => p.id === id);

    // If increasing
    if (change > 0) {
        if (product.stock > 0) {
            item.quantity++;
            product.stock--;
            updateProductStockUI(id, product.stock);
        } else {
            showToast("No more stock available!");
        }
    }
    // If decreasing
    else if (change < 0) {
        item.quantity--;
        product.stock++;
        updateProductStockUI(id, product.stock);

        if (item.quantity === 0) {
            cart.splice(itemIndex, 1);
        }
    }

    updateCartUI();
}

function removeItem(id) {
    const itemIndex = cart.findIndex(i => i.id === id);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    const product = productsData.find(p => p.id === id);

    // Return all stock
    product.stock += item.quantity;
    updateProductStockUI(id, product.stock);

    cart.splice(itemIndex, 1);
    updateCartUI();
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
        cartCountSpan.style.display = 'none';
    } else {
        cartCountSpan.style.display = 'flex';
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            count += item.quantity;

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div style="flex:1">
                    <h4 style="color: var(--primary-gold); margin-bottom: 4px;">${item.name}</h4>
                    <small style="color: #aaa;">RM ${item.price.toFixed(2)} each</small>
                    
                    <div class="cart-controls">
                        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                        <span class="remove-btn" onclick="removeItem(${item.id})">Remove</span>
                    </div>
                </div>
                <div style="margin-left: 1rem; text-align: right;">
                    <strong>RM ${itemTotal.toFixed(2)}</strong>
                </div>
            `;
            cartItemsContainer.appendChild(div);
        });
    }

    cartCountSpan.textContent = count;
    cartTotalSpan.textContent = "RM " + total.toFixed(2);
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    sidebar.classList.toggle('active');
}

/* --- Feature: Mobile Nav --- */
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('active');
}

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.querySelector('.nav-links').classList.remove('active');
    });
});

function processCheckout() {
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    if (!currentUser) {
        alert("Please login to proceed with payment.");
        authModal.classList.add('active');
        switchAuth('login');
        return;
    }

    // Open Payment Modal instead of direct success
    document.getElementById('paymentModal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

// Payment Formatting
const cardNumInput = document.getElementById('cardNum');
const cardExpInput = document.getElementById('cardExp');

cardNumInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    let formatted = value.match(/.{1,4}/g)?.join(' ') || '';
    e.target.value = formatted.substring(0, 19);
});

cardExpInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
    } else {
        e.target.value = value;
    }
});

// Payment Form Handler
document.getElementById('paymentForm').addEventListener('submit', (e) => {
    e.preventDefault();

    // Simulate Validation
    const cardNum = document.getElementById('cardNum').value.replace(/\s/g, '');
    const cardExp = document.getElementById('cardExp').value;
    const cardCvv = document.getElementById('cardCvv').value;

    // Simple Rule: 16 digits, non-empty fields (HTML 'required' handles empty, we check format)
    if (cardNum.length < 16 || isNaN(cardNum)) {
        alert("Payment Failed: Invalid Card Number");
        return;
    }
    if (cardCvv.length < 3 || isNaN(cardCvv)) {
        alert("Payment Failed: Invalid CVV");
        return;
    }

    // Success Flow
    closePaymentModal();

    // Show Loading
    const loader = document.getElementById('loadingOverlay');
    loader.classList.add('active');

    // Wait for 2 seconds (2 spins approx) then vanish
    setTimeout(() => {
        loader.classList.remove('active');
        finalizeOrder();
    }, 2000);
});

function finalizeOrder() {
    let total = parseFloat(cartTotalSpan.textContent.replace('RM ', ''));

    // Capture cart data for invoice before clearing
    const currentCartItems = [...cart];

    // Save Order if logged in
    if (currentUser) {
        saveOrder(currentCartItems, total);
        showToast("Payment Successful! Order Saved.");
    } else {
        showToast("Payment Successful!");
    }

    // Show Invoice Modal
    showInvoiceModal({
        id: "New-" + Math.floor(Math.random() * 10000),
        date: new Date().toISOString(),
        items: currentCartItems,
        total: total
    });

    // Reset Cart
    cart = [];
    updateCartUI();
    toggleCart();
}

/* --- Feature: Authentication & Dashboard --- */
function toggleDashboard() {
    authModal.classList.toggle('active');
    // If opening, check view
    if (authModal.classList.contains('active')) {
        if (currentUser) {
            showDashboard();
        } else {
            switchAuth('login');
        }
    }
}

function switchAuth(mode) {
    document.getElementById('loginView').style.display = mode === 'login' ? 'block' : 'none';
    document.getElementById('signupView').style.display = mode === 'signup' ? 'block' : 'none';
    document.getElementById('dashboardView').style.display = 'none';
}

// Signup Logic
document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('regEmail').value;
    const pass = document.getElementById('regPass').value;
    const name = document.getElementById('regName').value;

    if (localStorage.getItem('user_' + email)) {
        alert('User already exists!');
        return;
    }

    const userObj = { name, email, pass, orders: [] };
    localStorage.setItem('user_' + email, JSON.stringify(userObj));
    alert('Signup Successful! Please Login.');
    switchAuth('login');
});

// Login Logic
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    const stored = localStorage.getItem('user_' + email);
    if (stored) {
        const userObj = JSON.parse(stored);
        if (userObj.pass === pass) {
            loginUser(userObj);
        } else {
            alert('Wrong password!');
        }
    } else {
        alert('User not found!');
    }
});

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('ktnp_current_user', user.email);
    showToast(`Welcome back, ${user.name}`);
    showDashboard();
}

function checkLogin() {
    const email = localStorage.getItem('ktnp_current_user');
    if (email) {
        const stored = localStorage.getItem('user_' + email);
        if (stored) {
            currentUser = JSON.parse(stored);
        }
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('ktnp_current_user');
    switchAuth('login');
    showToast("Logged out successfully.");
}

function showDashboard() {
    document.getElementById('loginView').style.display = 'none';
    document.getElementById('signupView').style.display = 'none';
    document.getElementById('dashboardView').style.display = 'block';

    document.getElementById('userNameDisplay').textContent = currentUser.name;
    document.getElementById('totalOrders').textContent = currentUser.orders.length;

    // Render Order History
    const historyContainer = document.getElementById('orderHistory');
    historyContainer.innerHTML = '';

    if (currentUser.orders.length === 0) {
        historyContainer.innerHTML = '<p class="empty-msg">No previous orders.</p>';
    } else {
        // Reverse to show latest first
        [...currentUser.orders].reverse().forEach((order, index) => {
            const div = document.createElement('div');
            div.style.borderBottom = "1px solid #333";
            div.style.padding = "0.5rem 0";
            div.style.marginBottom = "0.5rem";

            // Estimating arrival (Mock)
            const arrivalDate = new Date(new Date(order.date).getTime() + (3 * 24 * 60 * 60 * 1000)); // +3 days

            div.innerHTML = `
                <div style="display:flex; justify-content:space-between; color: var(--primary-gold)">
                    <strong>Order #${Math.floor(Math.random() * 10000)}</strong>
                    <span>RM ${order.total.toFixed(2)}</span>
                </div>
                <div style="font-size: 0.9rem; color: #aaa;">
                    Items: ${order.items.length} | Date: ${new Date(order.date).toLocaleDateString()}
                </div>
                <div style="font-size: 0.8rem; margin-top:5px; color: #4caf50;">
                    <i class="fa-solid fa-truck-fast"></i> Est. Arrival: ${arrivalDate.toLocaleDateString()}
                </div>
                <div style="display:flex; gap:10px; margin-top:10px;">
                    <button class="sm-btn" onclick="viewOrderInvoice(${currentUser.orders.length - 1 - index})">
                        <i class="fa-solid fa-file-invoice-dollar"></i> View Invoice
                    </button>
                    <button class="sm-btn" onclick="trackOrder(${currentUser.orders.length - 1 - index})">
                        <i class="fa-solid fa-location-arrow"></i> Track
                    </button>
                </div>
            `;
            historyContainer.appendChild(div);
        });
    }
}

function trackOrder(index) {
    if (!currentUser || !currentUser.orders[index]) return;

    // Clear any existing interval first
    if (trackingInterval) clearInterval(trackingInterval);

    const updateStatus = () => {
        const order = currentUser.orders[index];
        const orderTime = new Date(order.date).getTime();
        const now = new Date().getTime();
        const diffSeconds = (now - orderTime) / 1000;

        // Status Logic: 30s intervals
        // 0-30s: Ordered
        // 30-60s: Processing
        // 60-90s: Delivery
        // > 90s: Delivered

        const steps = ['ordered', 'processing', 'shipped', 'delivered'];
        let activeStep = 0;

        if (diffSeconds < 30) activeStep = 0;
        else if (diffSeconds < 60) activeStep = 1;
        else if (diffSeconds < 90) activeStep = 2;
        else activeStep = 3;

        // Update UI
        steps.forEach((step, i) => {
            const el = document.getElementById('step-' + step);
            if (!el) return;
            el.className = 'step-item'; // reset
            if (i < activeStep) el.classList.add('completed');
            if (i === activeStep) el.classList.add('active');
        });

        // Close interval if delivered
        if (activeStep === 3 && trackingInterval) {
            clearInterval(trackingInterval);
            trackingInterval = null;
        }
    };

    // Initial update
    updateStatus();

    // Set interval for real-time update
    trackingInterval = setInterval(updateStatus, 1000);

    const order = currentUser.orders[index];
    const orderTime = new Date(order.date).getTime();

    // Open Modal
    document.getElementById('trackingModal').classList.add('active');
    document.getElementById('trackId').textContent = "Order ID: #" + (order.id || Math.floor(Math.random() * 10000));

    const estDate = new Date(orderTime + (3 * 24 * 60 * 60 * 1000));
    document.getElementById('trackEst').textContent = "Est. Delivery: " + estDate.toLocaleDateString();
}

function closeTrackingModal() {
    document.getElementById('trackingModal').classList.remove('active');
    if (trackingInterval) {
        clearInterval(trackingInterval);
        trackingInterval = null;
    }
}

function viewOrderInvoice(index) {
    if (!currentUser || !currentUser.orders[index]) return;
    const order = currentUser.orders[index];

    // Normalize item structure if needed, or just pass order
    showInvoiceModal({
        id: "History-" + (index + 1),
        date: order.date,
        items: order.items,
        total: order.total
    });
}

function showInvoiceModal(data) {
    const modal = document.getElementById('invoiceModal');
    const list = document.getElementById('invoiceItemsList');

    document.getElementById('invoiceDate').textContent = "Date: " + new Date(data.date).toLocaleString();
    document.getElementById('invoiceId').textContent = "Order ID: #" + (data.id || "New");
    document.getElementById('invoiceTotal').textContent = "RM " + data.total.toFixed(2);

    list.innerHTML = '';

    data.items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'invoice-item-row';

        // Image logic (placeholder if empty)
        const imgSrc = item.image ? item.image : '';
        // Note: In script.js start, productsData has .image but it's empty string.
        // We'll use a placeholder div if src is empty or handle with CSS.

        row.innerHTML = `
            <div class="inv-img">
                 ${imgSrc ? `<img src="${imgSrc}">` : '<i class="fa-solid fa-box" style="color:#555; display:flex; justify-content:center; align-items:center; height:100%;"></i>'}
            </div>
            <div class="inv-details">
                <h4>${item.name}</h4>
                <small>RM ${item.price.toFixed(2)} x ${item.quantity}</small>
            </div>
            <div class="inv-price">
                RM ${(item.price * item.quantity).toFixed(2)}
            </div>
        `;
        list.appendChild(row);
    });

    modal.classList.add('active');
}

function closeInvoice() {
    document.getElementById('invoiceModal').classList.remove('active');
}

function saveOrder(cartItems, totalAmount) {
    if (!currentUser) return;

    const newOrder = {
        date: new Date().toISOString(),
        items: cartItems,
        total: totalAmount
    };

    currentUser.orders.push(newOrder);
    // Update Local Storage
    localStorage.setItem('user_' + currentUser.email, JSON.stringify(currentUser));

    // Refresh Dashboard if open
    if (authModal.classList.contains('active')) {
        showDashboard();
    }
}

/* --- Utils --- */
function filterByBadge(badgeType) {
    // Scroll to products section
    scrollToSection('products');

    // Filter products based on badge type
    // For demo purposes, we'll filter by product ID ranges:
    // Best Seller: Products 1-20
    // New Arrival: Products 41-60

    setTimeout(() => {
        productsData.forEach(p => {
            let shouldShow = false;

            if (badgeType === 'best-seller') {
                // Show products 1-20 as best sellers
                shouldShow = p.id >= 1 && p.id <= 20;
            } else if (badgeType === 'new-arrival') {
                // Show products 41-60 as new arrivals
                shouldShow = p.id >= 41 && p.id <= 60;
            }

            p.element.style.display = shouldShow ? 'block' : 'none';
        });

        // Update filter buttons to show "all" is not active
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        showToast(`Showing ${badgeType === 'best-seller' ? 'Best Sellers' : 'New Arrivals'}`);
    }, 500); // Small delay for smooth scroll
}

function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Contact Form Handler
document.getElementById('feedbackForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const originalText = btn.textContent;

    // Show visual feedback
    btn.textContent = "Message Sent!";
    btn.style.backgroundColor = "var(--secondary-gold)";
    showToast("Message Sent Successfully!");

    e.target.reset();

    // Reset button after 3 seconds
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = ""; // Revert to CSS default
    }, 3000);
});
