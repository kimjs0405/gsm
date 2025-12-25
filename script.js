document.addEventListener('DOMContentLoaded', function() {
    // 햄버거 메뉴
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    const header = document.querySelector('.header');
    const body = document.body;

    // 모바일 메뉴 오버레이 생성
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    document.body.appendChild(overlay);

    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            menuToggle.classList.toggle('active');
            nav.classList.toggle('active');
            overlay.classList.toggle('active');
            body.classList.toggle('menu-open');
        });
    }

    // 오버레이 클릭 시 메뉴 닫기
    overlay.addEventListener('click', function() {
        menuToggle.classList.remove('active');
        nav.classList.remove('active');
        overlay.classList.remove('active');
        body.classList.remove('menu-open');
    });

    // 메뉴 링크 클릭 시 메뉴 닫기
    const navLinks = document.querySelectorAll('.nav-list a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            menuToggle.classList.remove('active');
            nav.classList.remove('active');
            overlay.classList.remove('active');
            body.classList.remove('menu-open');
        });
    });

    // 스크롤 이벤트 - 헤더 색상 변경
    window.addEventListener('scroll', function() {
        if (header) {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });

    // 슬라이더 (슬라이더가 있는 페이지에서만 실행)
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const nextBtn = document.querySelector('.slider-btn.next');
    
    if (slides.length > 0 && prevBtn && nextBtn) {
        let currentIndex = 0;

        function showSlide(index) {
            // 인덱스 범위 조정
            if (index >= slides.length) {
                currentIndex = 0;
            } else if (index < 0) {
                currentIndex = slides.length - 1;
            } else {
                currentIndex = index;
            }

            // 모든 슬라이드 비활성화
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));

            // 현재 슬라이드 활성화
            slides[currentIndex].classList.add('active');
            if (dots[currentIndex]) {
                dots[currentIndex].classList.add('active');
            }
        }

        // 이전/다음 버튼
        prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
        nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

        // 인디케이터 클릭
        dots.forEach(dot => {
            dot.addEventListener('click', function() {
                showSlide(parseInt(this.dataset.index));
            });
        });

        // 자동 슬라이드 (5초마다)
        setInterval(() => {
            showSlide(currentIndex + 1);
        }, 5000);
    }

    // 포트폴리오 필터 (포트폴리오 페이지에서만)
    const filterBtns = document.querySelectorAll('.filter-btn-new');
    const portfolioItems = document.querySelectorAll('.portfolio-item-new');

    if (filterBtns.length > 0 && portfolioItems.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // 버튼 활성화
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                const filter = this.dataset.filter;

                // 필터링
                portfolioItems.forEach(item => {
                    if (filter === 'all' || item.dataset.category === filter) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }
});
