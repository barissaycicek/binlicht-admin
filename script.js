// Language Dictionary
const dict = {
    de: {
        home: "HOME",
        products: "PRODUKTE",
        contact: "KONTAKT",
        search_placeholder: "Produkt suchen",
        slide1_text: "PRODUKTE",
        slide1_btn: "ANSEHEN",
        slide2_text: "KONTAKT",
        slide2_btn: "KONTAKTIEREN",
        slide3_text: "SHOP",
        slide3_btn: "BESUCHEN",
        no_results: "Entschuldigung, keine Produkte für Ihre Suche gefunden.",
        cookie_full: `<h3>Cookie-Richtlinie</h3><p class="cookie-date">Zuletzt aktualisiert: 11. März 2026</p><p>Wir bei Binlicht verwenden Cookies, um Ihre Erfahrung auf unserer Website zu verbessern.</p><h4>Was sind Cookies?</h4><p>Cookies sind kleine Textdateien, die von den von Ihnen besuchten Websites auf Ihrem Computer oder Mobilgerät gespeichert werden.</p><h4>Welche Cookies verwenden wir?</h4><p><strong>Zwingend erforderliche Cookies:</strong> Diese sind für das ordnungsgemäße Funktionieren der Website unerlässlich.</p><p><strong>Leistungs-Cookies:</strong> Ermöglichen es uns, die Anzahl der Besucher und Traffic-Quellen zu erfassen.</p><h4>Cookies verwalten</h4><p>Sie können Cookies jederzeit über Ihre Browsereinstellungen löschen oder blockieren.</p>`
    },
    en: {
        home: "HOME",
        products: "PRODUCTS",
        contact: "CONTACT",
        search_placeholder: "Search product",
        slide1_text: "PRODUCTS",
        slide1_btn: "VIEW",
        slide2_text: "CONTACT",
        slide2_btn: "CONTACT US",
        slide3_text: "SHOP",
        slide3_btn: "VISIT",
        no_results: "Sorry, no products found matching your search.",
        cookie_full: `<h3>Cookie Policy</h3><p class="cookie-date">Last Updated: March 11, 2026</p><p>At Binlicht, we use cookies to enhance your experience on our website.</p><h4>What Are Cookies?</h4><p>Cookies are small text files saved on your computer or mobile device by the websites you visit.</p><h4>Which Cookies Do We Use?</h4><p><strong>Strictly Necessary Cookies:</strong> Essential for the site to function properly.</p><p><strong>Performance Cookies:</strong> Allow us to track visitor numbers and traffic sources.</p><h4>Managing Cookies</h4><p>You can delete or block cookies at any time through your browser settings.</p>`
    }
};

const flags = {
    de: "https://flagcdn.com/w40/de.png",
    en: "https://flagcdn.com/w40/gb.png"
};

// State Variables
let autoPlayInterval;

// DOM Elements Selection
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const header = document.getElementById('main-header');
const langToggle = document.getElementById('lang-toggle');
const langPopup = document.getElementById('lang-popup');
const langOptions = document.querySelectorAll('.lang-option');
const productSearchInput = document.getElementById('product-search-input');
const currentLangFlag = document.getElementById('current-lang-flag');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// ---------------------------------
// 0. Hamburger Menu Logic
// ---------------------------------
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileMenu.classList.toggle('show-menu');
    });
}
// 1. Theme Logic
// ---------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlEl.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

themeToggle.addEventListener('click', () => {
    const isDark = htmlEl.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    document.body.classList.toggle('dark-mode', newTheme === 'dark');
});

// ---------------------------------
// 2. Header Scroll Behaviors
// ---------------------------------
window.addEventListener('scroll', () => {
    // Only apply dynamic scroll logic for pages where the header starts transparent top
    if (window.scrollY > 0) {
        header.classList.add('scrolled');
    } else {
        // Remove if we are on a page with hero slider, otherwise we keep it scrolled (pinned visually)
        if (document.getElementById('hero-slider')) {
            header.classList.remove('scrolled');
        }
    }
});

// ---------------------------------
// 3. Language Selection System
// ---------------------------------
function updateLanguage(lang) {
    const texts = dict[lang];
    if (!texts) return;

    // Update Text Elements mapped to dictionary
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (texts[key]) el.textContent = texts[key];
    });

    // Update Input Placeholders specifically
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (texts[key]) el.setAttribute('placeholder', texts[key]);
    });

    // Inject Cookie Policy if container exists
    const cookieContainer = document.getElementById('cookie-policy-container');
    if (cookieContainer && dict[lang].cookie_full) {
        cookieContainer.innerHTML = dict[lang].cookie_full;
    }

    // Mirror current language flag into the main button (no text)
    if (currentLangFlag && flags[lang]) {
        currentLangFlag.src = flags[lang];
    }

    htmlEl.setAttribute('lang', lang);
    localStorage.setItem('lang', lang);
}

if (langToggle) {
    langToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        langPopup.classList.toggle('active');
    });
}

if (langOptions) {
    langOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            updateLanguage(lang);
            langPopup.classList.remove('active');
        });
    });
}

// Dismiss popup via outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-selector') && langPopup) {
        langPopup.classList.remove('active');
    }
});

// ---------------------------------
// 4. Hero Slider System & Interaction
// ---------------------------------
function initSlider() {
    const sliderContainer = document.getElementById('hero-slider');
    // Abort if slider doesn't exist on this page (since we're multi-page structured now)
    if (!sliderContainer) return;

    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevArrow = document.querySelector('.slider-arrow.prev');
    const nextArrow = document.querySelector('.slider-arrow.next');
    let activeIndex = 0;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        activeIndex = index;
        // Circular bounds checking
        if (activeIndex >= slides.length) activeIndex = 0;
        if (activeIndex < 0) activeIndex = slides.length - 1;

        slides[activeIndex].classList.add('active');
        dots[activeIndex].classList.add('active');
    }

    function nextSlide() { showSlide(activeIndex + 1); }
    function prevSlide() { showSlide(activeIndex - 1); }

    function startAutoPlay() {
        pauseAutoPlay(); // Prevention: Clear any existing interval before starting a new one
        autoPlayInterval = setInterval(nextSlide, 6000);
    }
    function pauseAutoPlay() {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
    }

    // Dot controls
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            showSlide(index);
            pauseAutoPlay();
            startAutoPlay();
        });
    });

    // Arrow controls
    if (prevArrow && nextArrow) {
        prevArrow.addEventListener('click', () => {
            prevSlide();
            pauseAutoPlay();
            startAutoPlay(); // Sync clock on user interaction
        });
        nextArrow.addEventListener('click', () => {
            nextSlide();
            pauseAutoPlay();
            startAutoPlay();
        });
    }

    // Interaction pausing on hover
    sliderContainer.addEventListener('mouseenter', pauseAutoPlay);
    sliderContainer.addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
}

// ---------------------------------
// 5. Cookie Policy Modal Logic
// ---------------------------------
function initCookieModal() {
    const openBtns = document.querySelectorAll('.open-cookie-policy');
    const closeBtn = document.getElementById('close-cookie-modal');
    const modal = document.getElementById('cookie-modal');

    if (openBtns.length > 0 && closeBtn && modal) {
        openBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                modal.classList.add('active');
            });
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }
}

// ---------------------------------
// 6. Product Rendering & Search Logic
// ---------------------------------
function renderProducts(filter = '') {
    const list = document.getElementById('product-list');
    if (!list) return;

    // Load from local storage
    const db = JSON.parse(localStorage.getItem('binlicht_database')) || { products: [] };
    
    // If we have products and the list is empty (or we are filtering), render them
    // Note: If the user just exported hardcoded HTML, it will be there. 
    // This function allows for dynamic search on top of the data.
    
    let productsToRender = db.products;
    if (filter) {
        productsToRender = db.products.filter(p => 
            p.title.toLowerCase().includes(filter.toLowerCase())
        );
    }

    if (productsToRender.length > 0) {
        let html = '<div class="product-grid-inner">';
        productsToRender.forEach(p => {
            html += `
                <div class="product-card glass">
                    <div class="product-img-wrapper">
                        <img src="assets/products/${p.imageUrl}" alt="${p.title}" fetchpriority="high" loading="eager" decoding="sync">
                    </div>
                    <div class="product-details">
                        <h3>${p.title}</h3>
                        <div class="product-action-row">
                            <span class="price-pill">${p.price.toString().includes('€') ? p.price : p.price + ' €'}</span>
                            <a href="${p.affiliateLink}" target="_blank" rel="noopener" class="buy-button">Kaufen</a>
                        </div>
                    </div>
                </div>`;
        });
        html += '</div>';
        list.innerHTML = html;
    } else {
        const lang = localStorage.getItem('lang') || 'de';
        const msg = dict[lang].no_results;
        list.innerHTML = `<div class="no-results glass" style="padding: 60px; border-radius: 24px; text-align: center; width: 100%; border: 1px dashed var(--glass-border); opacity: 0.7;">
            <p style="font-size: 18px; font-weight: 500;">${msg}</p>
        </div>`;
    }
}

function handleProductSearch(query) {
    const cards = document.querySelectorAll('.product-card');
    const searchTerm = query.toLowerCase().trim();

    cards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        if (title.includes(searchTerm)) {
            card.style.display = 'block';
            setTimeout(() => {
                card.classList.remove('filtered-out');
            }, 10);
        } else {
            card.classList.add('filtered-out');
            setTimeout(() => {
                if (card.classList.contains('filtered-out')) {
                    card.style.display = 'none';
                }
            }, 400); // Match CSS transition duration
        }
    });
}

function initSearch() {
    if (productSearchInput) {
        productSearchInput.addEventListener('input', (e) => {
            handleProductSearch(e.target.value);
        });
    }
}

function initCardAnimation() {
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.product-card').forEach(card => {
        observer.observe(card);
    });
}

// App Boostrap
document.addEventListener('DOMContentLoaded', () => {
    initTheme();

    // Global Multi-page state for language
    const savedLang = localStorage.getItem('lang') || 'de';
    updateLanguage(savedLang);

    initSlider();
    initCookieModal();
    initSearch();
    initCardAnimation();
    
    // Handle inbound search query
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    const list = document.getElementById('product-list');

    if (list) {
        if (searchQuery && productSearchInput) {
            productSearchInput.value = searchQuery;
            handleProductSearch(searchQuery);
        }
    }
});
