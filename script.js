document.addEventListener('DOMContentLoaded', () => {
    // 1. Apply saved theme (or system preference)
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('bt-theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }

    const themeBtns = document.querySelectorAll('.theme-toggle');
    function updateThemeIcons() {
        const isDark = html.classList.contains('dark');
        document.querySelectorAll('.icon-sun').forEach(el => el.classList.toggle('hidden', !isDark));
        document.querySelectorAll('.icon-moon').forEach(el => el.classList.toggle('hidden', isDark));
    }
    updateThemeIcons();

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            html.classList.toggle('dark');
            localStorage.setItem('bt-theme', html.classList.contains('dark') ? 'dark' : 'light');
            updateThemeIcons();
        });
    });

    // 2. Dynamic copyright year
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 3. Scroll progress bar
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            progressBar.style.width = `${percent}%`;
        }, { passive: true });
    }

    // 4. Mobile hamburger menu
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('icon-open');
    const iconClose = document.getElementById('icon-close');

    function toggleMenu() {
        const isHidden = mobileMenu.classList.contains('hidden');
        mobileMenu.classList.toggle('hidden');
        iconOpen.classList.toggle('hidden', isHidden);
        iconClose.classList.toggle('hidden', !isHidden);
        menuBtn.setAttribute('aria-expanded', String(isHidden));
    }
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', toggleMenu);
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                if (!mobileMenu.classList.contains('hidden')) toggleMenu();
            });
        });
    }

    // 5. Scroll-triggered reveal animations (IntersectionObserver)
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    // 6. Animated stat counters
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'), 10);
                const suffix = el.getAttribute('data-suffix') || '';
                const duration = 1400;
                const start = performance.now();

                function tick(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.floor(eased * target) + suffix;
                    if (progress < 1) requestAnimationFrame(tick);
                }
                requestAnimationFrame(tick);
                countObserver.unobserve(el);
            });
        }, { threshold: 0.4 });

        counters.forEach(c => countObserver.observe(c));
    }

    // 7. Smooth page transition fade on internal HTML links
    document.querySelectorAll('a[href$=".html"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('http') || link.target === '_blank') return;
            e.preventDefault();
            document.body.classList.add('page-exit');
            setTimeout(() => {
                window.location.href = href;
            }, 220);
        });
    });

    // 8. Contact Form Validation & Toast Confirmation (runs on contact.html)
    const form = document.getElementById('contact-form');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const toastClose = document.getElementById('toast-close');
    let toastTimer = null;

    function showToast(msg) {
        if (!toast) return;
        toastMessage.textContent = msg;
        toast.classList.remove('toast-hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.add('toast-hidden');
        }, 6000);
    }

    if (toastClose && toast) {
        toastClose.addEventListener('click', () => {
            toast.classList.add('toast-hidden');
            clearTimeout(toastTimer);
        });
    }

    if (form) {
        const fields = ['name', 'email', 'phone', 'message'];
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            fields.forEach(id => {
                const input = document.getElementById(id);
                if (!input) return;
                const errorMsg = input.parentElement.querySelector('.error-msg');
                const val = input.value.trim();
                let fieldValid = val.length > 0;
                if (id === 'email' && fieldValid) {
                    fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
                }

                if (!fieldValid) {
                    isValid = false;
                    input.classList.add('border-red-500', 'ring-1', 'ring-red-500');
                    if (errorMsg) errorMsg.classList.remove('hidden');
                } else {
                    input.classList.remove('border-red-500', 'ring-1', 'ring-red-500');
                    if (errorMsg) errorMsg.classList.add('hidden');
                }
            });

            if (isValid) {
                const userName = document.getElementById('name').value.trim();
                showToast(`Thanks, ${userName}! Your request has been sent to B & T Automotive. We'll reach out shortly.`);
                form.reset();
            }
        });

        fields.forEach(id => {
            const input = document.getElementById(id);
            if (!input) return;
            input.addEventListener('input', () => {
                input.classList.remove('border-red-500', 'ring-1', 'ring-red-500');
                const errorMsg = input.parentElement.querySelector('.error-msg');
                if (errorMsg) errorMsg.classList.add('hidden');
            });
        });
    }
});