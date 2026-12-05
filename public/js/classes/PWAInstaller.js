class PWAInstaller {
  constructor() {
    this.deferredPrompt = null;
    this.init();
  }

  isLoginPage() {
    const path = window.location.pathname || '';
    return path === '/auth/login' || path === '/login';
  }

  isStandalone() {
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  isIosSafari() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || '') && !window.MSStream;
  }

  init() {
    if (this.isStandalone()) {
      this.hideInstallUI();
      return;
    }

    // Expose iOS install button in sidebar when running inside mobile Safari (not standalone)
    if (!this.isLoginPage() && this.isIosSafari()) {
      this.showSidebarInstallButtons();
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;

      if (this.isLoginPage()) {
        this.showInstallBanner();
      } else {
        this.hideInstallBanner();
        this.showSidebarInstallButtons();
      }
    });

    window.addEventListener('appinstalled', () => {
      console.log('✅ Meldi Krupa Safa Rent Invoice PWA installed successfully.');
      this.deferredPrompt = null;
      this.hideInstallUI();
    });
  }

  showSidebarInstallButtons() {
    document.querySelectorAll('[data-pwa-install-wrap]').forEach((el) => {
      el.classList.remove('hidden');
    });
  }

  hideSidebarInstallButtons() {
    document.querySelectorAll('[data-pwa-install-wrap]').forEach((el) => {
      el.classList.add('hidden');
    });
  }

  hideInstallUI() {
    this.hideInstallBanner();
    this.hideSidebarInstallButtons();
  }

  async triggerInstall() {
    const mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileDrawer) mobileDrawer.classList.add('hidden');

    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      console.log(`User response to install: ${outcome}`);
      if (outcome === 'accepted') {
        this.deferredPrompt = null;
        this.hideInstallUI();
      }
      return;
    }

    if (this.isIosSafari() && typeof UIManager !== 'undefined') {
      UIManager.showToast('On iPhone: tap Safari Share (↑) → Add to Home Screen.', 'info');
    }
  }

  showInstallBanner() {
    if (!this.isLoginPage() || this.isStandalone()) return;
    if (document.getElementById('pwaInstallBanner')) return;

    const banner = document.createElement('div');
    banner.id = 'pwaInstallBanner';
    banner.className =
      'fixed bottom-4 left-4 right-4 max-w-md mx-auto z-50 bg-brand-800 text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-gold-400/40';
    banner.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <img src="/assets/logo.jpg" alt="Logo" class="w-9 h-9 rounded-full border border-gold-400 object-cover shrink-0">
        <div class="min-w-0">
          <h4 class="text-xs font-bold text-white leading-tight truncate">Install Rent Invoice App</h4>
          <p class="text-[10px] text-gold-300 truncate">Fast counter billing & offline access</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button id="pwaInstallBtn" type="button" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer">
          Install
        </button>
        <button type="button" onclick="document.getElementById('pwaInstallBanner').remove()" class="p-1.5 text-slate-300 hover:text-white cursor-pointer">✕</button>
      </div>
    `;

    document.body.appendChild(banner);

    document.getElementById('pwaInstallBtn')?.addEventListener('click', () => {
      this.triggerInstall();
    });
  }

  hideInstallBanner() {
    const banner = document.getElementById('pwaInstallBanner');
    if (banner) banner.remove();
  }
}
