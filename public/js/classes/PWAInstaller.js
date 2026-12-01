class PWAInstaller {
  constructor() {
    this.deferredPrompt = null;
    this.init();
  }

  init() {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallBanner();
    });

    window.addEventListener('appinstalled', () => {
      console.log('✅ Meldi Krupa Safa Rent Invoice PWA installed successfully.');
      this.hideInstallBanner();
      this.deferredPrompt = null;
    });
  }

  showInstallBanner() {
    // Check if banner already exists
    if (document.getElementById('pwaInstallBanner')) return;

    const banner = document.createElement('div');
    banner.id = 'pwaInstallBanner';
    banner.className =
      'fixed bottom-20 left-4 right-4 z-50 bg-brand-800 text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-gold-400/40 animate-bounce';
    banner.innerHTML = `
      <div class="flex items-center gap-2.5">
        <img src="/assets/logo.jpg" alt="Logo" class="w-9 h-9 rounded-full border border-gold-400 object-cover">
        <div>
          <h4 class="text-xs font-bold text-white leading-tight">Install Rent Invoice App</h4>
          <p class="text-[10px] text-gold-300">Fast counter billing & offline access</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5">
        <button id="pwaInstallBtn" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs">
          Install
        </button>
        <button onclick="document.getElementById('pwaInstallBanner').remove()" class="p-1.5 text-slate-300 hover:text-white">✕</button>
      </div>
    `;

    document.body.appendChild(banner);

    document.getElementById('pwaInstallBtn')?.addEventListener('click', async () => {
      if (!this.deferredPrompt) return;
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      console.log(`User response to install: ${outcome}`);
      this.deferredPrompt = null;
      banner.remove();
    });
  }

  hideInstallBanner() {
    const banner = document.getElementById('pwaInstallBanner');
    if (banner) banner.remove();
  }
}
