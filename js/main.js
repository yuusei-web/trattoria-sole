/**
 * Trattoria SOLE (トラットリア ソーレ) - メインJavaScript (main.js)
 * サイト全体の共通動作（メニュー開閉、スクロールアニメーション、画像フォールバック等）を制御します。
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. モバイル用ハンバーガーメニューの開閉処理
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById('mobileMenuToggle');
  const siteNav = document.getElementById('siteNav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      
      // メニューオープン時に背景のスクロールを制御
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // メニュー内のリンクをクリックした際にメニューを閉じる
    const navLinks = siteNav.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. ヘッダーのスクロール監視（スクロール時に影をつけてヘッダーを引き締める）
  // --------------------------------------------------------------------------
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // 実際のヘッダー高さをCSS変数 --header-offset に反映（sticky要素やスクロール位置の基準）
    const updateHeaderOffset = () => {
      document.documentElement.style.setProperty('--header-offset', siteHeader.offsetHeight + 'px');
    };
    updateHeaderOffset();
    window.addEventListener('resize', updateHeaderOffset);
    window.addEventListener('load', updateHeaderOffset);
  }

  // --------------------------------------------------------------------------
  // 3. スクロールに応じたフェードイン演出 (IntersectionObserver)
  // 要素が画面内に入ってきたら、ふわっと浮き上がるアニメーションを付与します。
  // --------------------------------------------------------------------------
  const fadeElements = document.querySelectorAll('.fade-in-up');
  if ('IntersectionObserver' in window && fadeElements.length > 0) {
    const fadeObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // 一度表示されたら監視を終了
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -50px 0px', // 画面下部から50px手前で発火
      threshold: 0.1
    });

    fadeElements.forEach(el => fadeObserver.observe(el));
  } else {
    // 古いブラウザ用のフォールバック：即座に表示
    fadeElements.forEach(el => el.classList.add('is-visible'));
  }

  // --------------------------------------------------------------------------
  // 4. 画像読み込み失敗時のフォールバック処理 (Fallback)
  // 画像が何らかの原因で取得できない場合、デザインが崩れないように安全な背景を適用します。
  // --------------------------------------------------------------------------
  const allImages = document.querySelectorAll('img');
  allImages.forEach(img => {
    img.addEventListener('error', function() {
      this.style.opacity = '0.9';
      this.style.background = 'linear-gradient(135deg, #722F37 0%, #3E2723 100%)';
      this.alt = (this.alt || 'Trattoria SOLE') + ' (画像準備中)';
    });
  });

  // --------------------------------------------------------------------------
  // 5. メニューページ専用：カテゴリタブのスムーズ切り替え
  // --------------------------------------------------------------------------
  const categoryTabs = document.querySelectorAll('.category-tab-btn');
  if (categoryTabs.length > 0) {
    categoryTabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        categoryTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const targetId = tab.getAttribute('data-target');
        if (targetId) {
          const targetSection = document.getElementById(targetId);
          if (targetSection) {
            e.preventDefault();
            targetSection.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }
});
