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

  static async shareInvoicePdf(invoiceId, invoiceNumber, waUrl = '', triggerBtn = null) {
    if (!invoiceId) return;
    const cleanNum = (invoiceNumber || invoiceId).replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Invoice-${cleanNum}.pdf`;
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

      // Mobile / PWA native OS share sheet with real .pdf attachment
      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: `Invoice ${invoiceNumber || ''}`.trim(),
          text: `Invoice ${invoiceNumber || ''} from Meldi Krupa Safa`
        });
        return;
      }

      // Desktop browser fallback: download the PDF and open customer's WhatsApp chat
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      UIManager.showToast('PDF downloaded! Drag & drop it into the WhatsApp chat.', 'success');
      if (waUrl) {
        setTimeout(() => UIManager.openWhatsApp(waUrl), 600);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      UIManager.showToast(err?.message || 'Failed to share PDF.', 'error');
    } finally {
      if (triggerBtn) UIManager.resetButton(triggerBtn);
    }
  }
}

// Global click listeners: Native WhatsApp launcher on mobile & page loader
document.addEventListener('click', (e) => {
  const waLink = e.target.closest('a[href*="wa.me/"]');
  if (waLink) {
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
