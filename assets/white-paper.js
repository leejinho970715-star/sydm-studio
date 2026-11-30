(() => {
    const modal = document.getElementById('white-paper-modal');
    const content = document.getElementById('white-paper-content');
    const scrollArea = modal?.querySelector('.white-paper-scroll');
    const triggers = document.querySelectorAll('[data-white-paper-open]');
    if (!modal || !content || !triggers.length) return;

    let loaded = false;
    let loadPromise;
    let previousFocus = null;
    let previousOverflow = '';

    const loadWhitePaper = () => {
        if (loadPromise) return loadPromise;
        loadPromise = fetch('/SYDM_STUDIO_사업_소개.md')
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.text();
            })
            .then(markdown => {
                if (!window.marked?.parse) throw new Error('Markdown renderer unavailable');
                content.innerHTML = window.marked.parse(markdown, { gfm:true });
                content.querySelectorAll('a').forEach(link => {
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                });
                loaded = true;
            })
            .catch(() => {
                content.innerHTML = '<p>백서를 불러오지 못했습니다. 잠시 후 다시 열어 주세요.</p>';
                loadPromise = null;
            });
        return loadPromise;
    };

    const closeWhitePaper = () => {
        if (modal.open) modal.close();
    };

    triggers.forEach(trigger => trigger.addEventListener('click', () => {
        previousFocus = trigger;
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        if (mobileMenu && mobileToggle) {
            mobileMenu.classList.add('hidden');
            mobileToggle.setAttribute('aria-expanded', 'false');
            mobileToggle.setAttribute('aria-label', '메뉴 열기');
        }
        if (!loaded) loadWhitePaper();
        scrollArea.scrollTop = 0;
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        modal.showModal();
    }));

    // 백서 안팎의 어느 곳을 클릭해도 닫히며, 휠·터치 스크롤은 유지됩니다.
    modal.addEventListener('click', closeWhitePaper);
    modal.addEventListener('close', () => {
        document.body.style.overflow = previousOverflow;
        previousFocus?.focus();
    });
    loadWhitePaper();
})();
