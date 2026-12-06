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
    if (button.dataset.isLoading !== 'true') {
      button.dataset.originalHtml = button.innerHTML;
    }
    button.dataset.isLoading = 'true';
    button.disabled = true;
    button.setAttribute('aria-disabled', 'true');
    button.style.pointerEvents = 'none';
    const iconOnly = button.dataset.iconOnly === 'true';
    button.innerHTML = `<span class="inline-flex items-center justify-center gap-1.5">
      <svg class="animate-spin h-4 w-4 text-current shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      ${iconOnly ? '' : `<span>${text}</span>`}
    </span>`;
    button.classList.add('opacity-60', 'cursor-not-allowed', 'pointer-events-none');
  }

  static resetButton(button) {
    if (!button) return;
    button.disabled = false;
    button.removeAttribute('aria-disabled');
    button.style.pointerEvents = '';
    delete button.dataset.isLoading;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
    }
    button.classList.remove(
      'opacity-60',
      'opacity-75',
      'cursor-not-allowed',
      'pointer-events-none'
    );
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

  /**
   * Downscales oversized mobile camera photos cleanly on canvas so uploads
   * stay fast and within server limits over mobile networks.
   */
  static async prepareImageForUpload(file, maxDimension = 1400, quality = 0.85) {
    if (!file || typeof file.size !== 'number') return file;
    const isStandardType = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(
      (file.type || '').toLowerCase()
    );
    if (isStandardType && file.size <= 900 * 1024) {
      return file;
    }

    let objectUrl = null;
    try {
      objectUrl = URL.createObjectURL(file);
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = objectUrl;
      });

      const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round((img.width || 1) * scale));
      const height = Math.max(1, Math.round((img.height || 1) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;

      ctx.drawImage(img, 0, 0, width, height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob) return file;

      const baseName = (file.name || 'photo').replace(/\.[^/.]+$/, '');
      return new File([blob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now()
      });
    } catch (_err) {
      return file;
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }

  /**
   * Submits multipart forms via fetch with explicit FormData, avoiding empty file-input
   * and DataTransfer serialization bugs in iOS Safari over HTTP/2.
   */
  static async submitMultipartForm({
    form,
    submitButton,
    files = [],
    fileFieldName = 'photos',
    fallbackRedirectUrl = '/',
    loadingText = 'Saving...',
    defaultErrorMessage = 'Failed to save. Please try again.'
  }) {
    if (!form || form.dataset.submitting === 'true' || submitButton?.disabled) return;
    form.dataset.submitting = 'true';
    if (submitButton) UIManager.setButtonLoading(submitButton, loadingText);

    try {
      const formData = new FormData(form);
      // Always strip the DOM file input entry so empty or DataTransfer-mutated inputs never corrupt multipart boundaries
      formData.delete(fileFieldName);

      if (Array.isArray(files) && files.length > 0) {
        for (const file of files) {
          const prepared = await UIManager.prepareImageForUpload(file);
          if (prepared && prepared.size > 5 * 1024 * 1024) {
            throw new Error(
              `"${file.name || 'Photo'}" exceeds the 5MB limit even after compression.`
            );
          }
          const safeName = prepared.name || `photo-${Date.now()}.jpg`;
          formData.append(fileFieldName, prepared, safeName);
        }
      }

      const response = await fetch(form.action, {
        method: (form.method || 'POST').toUpperCase(),
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin',
        body: formData
      });

      if (response.redirected && response.url && response.url.includes('/auth/login')) {
        window.location.assign(response.url);
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        if (response.ok) {
          window.location.assign(response.url || fallbackRedirectUrl);
          return;
        }
        throw new Error(defaultErrorMessage);
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || defaultErrorMessage);
      }

      const successMessage = result.message || 'Saved successfully!';
      try {
        sessionStorage.setItem(
          'agy_pending_toast',
          JSON.stringify({ message: successMessage, type: 'success' })
        );
      } catch (_storageErr) {
        // Ignore private browsing sessionStorage restrictions
      }
      UIManager.showToast(successMessage, 'success');
      window.location.assign(result.data?.redirectUrl || fallbackRedirectUrl);
    } catch (err) {
      form.dataset.submitting = 'false';
      if (submitButton) UIManager.resetButton(submitButton);
      UIManager.showToast(err?.message || defaultErrorMessage, 'error');
    }
  }

  /**
   * Binds debounced live fetch search to a search input, swapping matching server-rendered
   * containers without losing input focus or typing continuity.
   */
  static initDebouncedSearch({
    inputId,
    swapIds = [],
    buildUrl,
    debounceMs = 320,
    onAfterSwap = null
  }) {
    const input = document.getElementById(inputId);
    if (!input || input.dataset.liveSearchBound === 'true') return;
    input.dataset.liveSearchBound = 'true';

    const clearBtn = document.getElementById(`${inputId}ClearBtn`);
    const spinnerEl = document.getElementById(`${inputId}Spinner`);
    let timer = null;
    let controller = null;

    const syncClearVisibility = () => {
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !input.value);
      }
    };
    syncClearVisibility();

    const executeSearch = async (queryValue) => {
      if (controller) controller.abort();
      controller = new AbortController();
      if (spinnerEl) spinnerEl.classList.remove('hidden');

      try {
        const url = buildUrl(queryValue.trim());
        const res = await fetch(url, {
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
          credentials: 'same-origin',
          signal: controller.signal
        });
        if (!res.ok) throw new Error('Search request failed');

        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');

        swapIds.forEach((id) => {
          const currentEl = document.getElementById(id);
          const nextEl = doc.getElementById(id);
          if (currentEl && nextEl) {
            currentEl.innerHTML = nextEl.innerHTML;
          }
        });

        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', url);
        }
        if (typeof onAfterSwap === 'function') {
          onAfterSwap(queryValue.trim());
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.warn('Live search fallback notice:', err);
        }
      } finally {
        if (spinnerEl) spinnerEl.classList.add('hidden');
      }
    };

    input.addEventListener('input', () => {
      syncClearVisibility();
      clearTimeout(timer);
      timer = setTimeout(() => executeSearch(input.value), debounceMs);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(timer);
        executeSearch(input.value);
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        syncClearVisibility();
        clearTimeout(timer);
        executeSearch('');
        input.focus();
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const raw = sessionStorage.getItem('agy_pending_toast');
    if (raw) {
      sessionStorage.removeItem('agy_pending_toast');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.message) {
        UIManager.showToast(parsed.message, parsed.type || 'success');
      }
    }
  } catch (_err) {
    // Ignore invalid or restricted storage
  }
});

// Capture-phase guard: block duplicate submissions on any mutating form
document.addEventListener(
  'submit',
  (e) => {
    const form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    const method = (form.getAttribute('method') || form.method || 'GET').toUpperCase();
    if (method === 'GET' && form.dataset.preventDoubleSubmit !== 'true') return;

    if (form.dataset.submitting === 'true') {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
  },
  true
);

// Bubble-phase auto-loader: disable submit button & show spinner for standard POST forms
document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!form || form.tagName !== 'FORM' || e.defaultPrevented) return;
  const method = (form.getAttribute('method') || form.method || 'GET').toUpperCase();
  if (method === 'GET') return;

  if (typeof form.checkValidity === 'function' && !form.checkValidity()) return;

  form.dataset.submitting = 'true';
  const submitBtn =
    e.submitter || form.querySelector('button[type="submit"], input[type="submit"]');
  if (submitBtn) {
    UIManager.setButtonLoading(submitBtn, submitBtn.dataset.loadingText || 'Saving...');
  }
  UIManager.showPageLoader();
});

// Reset locked forms/buttons if user navigates back via browser bfcache
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  document.querySelectorAll('form[data-submitting="true"]').forEach((form) => {
    form.dataset.submitting = 'false';
  });
  document.querySelectorAll('button[data-is-loading="true"]').forEach((btn) => {
    UIManager.resetButton(btn);
  });
  UIManager.hidePageLoader();
});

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
