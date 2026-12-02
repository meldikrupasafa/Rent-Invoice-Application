class UIManager {
  static showPageLoader() {
    const loader = document.getElementById('globalPageLoader');
    if (loader) {
      loader.classList.remove('-translate-x-full');
      loader.classList.add('translate-x-0');
    }
  }

  static hidePageLoader() {
    const loader = document.getElementById('globalPageLoader');
    if (loader) {
      loader.classList.add('-translate-x-full');
      loader.classList.remove('translate-x-0');
    }
  }

  static setButtonLoading(button, text = 'Processing...') {
    if (!button) return;
    button.disabled = true;
    button.dataset.originalHtml = button.innerHTML;
    const iconOnly = button.dataset.iconOnly === 'true';
    button.innerHTML = `
      <svg class="animate-spin ${iconOnly ? '' : '-ml-1 mr-2 '}h-4 w-4 text-current inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      ${iconOnly ? '' : `<span>${text}</span>`}
    `;
    button.classList.add('opacity-75', 'cursor-not-allowed');
  }

  static resetButton(button) {
    if (!button) return;
    button.disabled = false;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
    }
    button.classList.remove('opacity-75', 'cursor-not-allowed');
  }

  static showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed top-14 left-4 right-4 z-50 flex items-center p-4 rounded-xl shadow-lg transition-all duration-300 transform translate-y-0 ${
      type === 'error'
        ? 'bg-rose-600 text-white'
        : type === 'warning'
          ? 'bg-amber-500 text-white'
          : 'bg-emerald-600 text-white'
    }`;
    toast.innerHTML = `
      <div class="mr-3">
        ${type === 'error' ? '⚠️' : '✅'}
      </div>
      <div class="text-sm font-medium flex-1">${message}</div>
      <button type="button" onclick="this.parentElement.remove()" class="ml-auto -mx-1.5 -my-1.5 p-1.5 inline-flex h-8 w-8 rounded-lg text-white">✕</button>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-20px)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  static openWhatsApp(url) {
    if (!url) return;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      let targetUrl = url;
      try {
        const match = url.match(/https:\/\/wa\.me\/([0-9]+)\?text=(.*)/);
        if (match) {
          targetUrl = 'whatsapp://send?phone=' + match[1] + '&text=' + match[2];
        } else {
          const match2 = url.match(/https:\/\/wa\.me\/([0-9]+)/);
          if (match2) {
            targetUrl = 'whatsapp://send?phone=' + match2[1];
          }
        }
      } catch (_e) {}
      window.location.href = targetUrl;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  static getWhatsAppChatUrlOnly(waUrl) {
    if (!waUrl) return '';
    try {
      const parsed = new URL(waUrl);
      return `${parsed.origin}${parsed.pathname}`;
    } catch {
      return waUrl.split('?')[0];
    }
  }

  static triggerPdfDownload(invoiceId, filename) {
    const downloadUrl = `/invoices/pdf/${invoiceId}?download=1&ngrok-skip-browser-warning=true`;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  static async shareInvoicePdf(invoiceId, invoiceNumber, waUrl = '', triggerBtn = null) {
    if (!invoiceId) {
      if (waUrl) UIManager.openWhatsApp(UIManager.getWhatsAppChatUrlOnly(waUrl));
      return;
    }

    const cleanNum = (invoiceNumber || invoiceId).replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Invoice-${cleanNum}.pdf`;
    const chatOnlyUrl = UIManager.getWhatsAppChatUrlOnly(waUrl);
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    // On Desktop browsers, synchronous download + synchronous window.open avoids Chrome popup blockers
    if (!isMobile) {
      UIManager.triggerPdfDownload(invoiceId, filename);
      if (chatOnlyUrl) {
        UIManager.openWhatsApp(chatOnlyUrl);
        UIManager.showToast('PDF downloaded! Attach it in WhatsApp.', 'success');
      } else {
        UIManager.showToast('PDF downloaded!', 'success');
      }
      return;
    }

    // On Mobile / PWA: native Share Sheet with ONLY the .pdf file (no text details)
    const pdfUrl = `/invoices/pdf/${invoiceId}?ngrok-skip-browser-warning=true`;
    if (triggerBtn) UIManager.setButtonLoading(triggerBtn, 'Preparing PDF...');

    try {
      const response = await fetch(pdfUrl, { credentials: 'same-origin' });
      if (!response.ok) {
        throw new Error('Could not generate invoice PDF.');
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/pdf')) {
        throw new Error('Server did not return a valid PDF document.');
      }

      const blob = await response.blob();
      const pdfFile = new File([blob], filename, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: filename
        });
        return;
      }

      // Mobile fallback if OS share sheet doesn't support PDF files
      UIManager.triggerPdfDownload(invoiceId, filename);
      if (chatOnlyUrl) UIManager.openWhatsApp(chatOnlyUrl);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      UIManager.triggerPdfDownload(invoiceId, filename);
      if (chatOnlyUrl) {
        UIManager.openWhatsApp(chatOnlyUrl);
      } else {
        UIManager.showToast(err?.message || 'Failed to share PDF.', 'error');
      }
    } finally {
      if (triggerBtn) UIManager.resetButton(triggerBtn);
    }
  }
}

// Global click listeners: Native WhatsApp launcher on mobile & page loader
document.addEventListener('click', (e) => {
  const waLink = e.target.closest('a[href*="wa.me/"]');
  if (waLink) {
    if (waLink.dataset.pdfShare === 'true') {
      return;
    }
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      e.preventDefault();
      UIManager.openWhatsApp(waLink.href);
      return;
    }
  }

  const target = e.target.closest('a');
  if (
    target &&
    target.href &&
    !target.target &&
    target.href.startsWith(window.location.origin) &&
    !target.href.includes('#')
  ) {
    UIManager.showPageLoader();
  }
});
