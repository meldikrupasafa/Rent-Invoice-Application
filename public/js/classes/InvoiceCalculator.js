class InvoiceCalculator {
  constructor() {
    this.items = [];
    this.initEventListeners();
  }

  initEventListeners() {
    [
      'discountValueInput',
      'discountTypeSelect',
      'advanceAmountInput',
      'depositAmountInput',
      'depositReceivedInput'
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => this.recalculate());
      document.getElementById(id)?.addEventListener('change', () => this.recalculate());
    });
  }

  addItem(item) {
    this.items.push(item);
    this.renderItemsList();
    this.recalculate();
  }

  loadItems(initialItems = []) {
    this.items = Array.isArray(initialItems) ? initialItems : [];
    this.renderItemsList();
    this.recalculate();
  }

  updateItem(index, updatedItem) {
    if (!this.items[index]) return;
    this.items[index] = {
      ...this.items[index],
      ...updatedItem
    };
    this.renderItemsList();
    this.recalculate();
  }

  removeItem(index) {
    if (!this.items[index]) return;
    const item = this.items[index];
    const itemName = item.productCodeSnapshot || item.productNameSnapshot || 'this item';

    if (typeof openDeleteConfirmModal === 'function') {
      openDeleteConfirmModal(null, itemName, () => {
        this.items.splice(index, 1);
        this.renderItemsList();
        this.recalculate();
        if (typeof UIManager !== 'undefined') {
          UIManager.showToast('Item removed from invoice', 'info');
        }
      });
      return;
    }

    this.items.splice(index, 1);
    this.renderItemsList();
    this.recalculate();
    if (typeof UIManager !== 'undefined') {
      UIManager.showToast('Item removed from invoice', 'info');
    }
  }

  changeItemQty(index, delta) {
    if (!this.items[index]) return;
    const currentQty = parseInt(this.items[index].quantity, 10) || 1;
    const newQty = currentQty + delta;
    if (newQty < 1) {
      this.removeItem(index);
      return;
    }
    this.items[index].quantity = newQty;
    this.renderItemsList();
    this.recalculate();
    if (typeof UIManager !== 'undefined') {
      UIManager.showToast(`Updated quantity: ${newQty}`, 'info');
    }
  }

  formatItemDateTime(val) {
    if (!val) return '';
    const str = String(val);
    const m = str.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m) {
      return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
    }
    return str.replace('T', ' ');
  }

  renderItemsList() {
    const container = document.getElementById('itemsContainer');
    if (!container) return;

    if (this.items.length === 0) {
      container.innerHTML = `
        <p id="noItemsPlaceholder" class="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          No items added yet. Click "+ Add items" to select wedding safas.
        </p>
      `;
      return;
    }

    container.innerHTML = this.items
      .map(
        (item, idx) => `
      <div class="bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
        <div class="flex items-start gap-3 flex-1 min-w-0">
          <img src="${item.photoSnapshot || '/assets/logo.jpg'}" alt="${item.productCodeSnapshot}" class="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0">
          <div class="flex-1 min-w-0 text-xs">
            <div class="flex items-start justify-between gap-2">
              <span class="font-bold text-slate-800 text-xs sm:text-sm truncate">${item.productCodeSnapshot}</span>
              <span class="font-black text-slate-800 text-xs shrink-0 sm:hidden">₹ ${(item.quantity * item.rate).toFixed(2)}</span>
            </div>
            <p class="text-[11px] text-slate-500 truncate mt-0.5">${item.description || item.productNameSnapshot || ''}</p>
            <p class="text-[10px] text-slate-400 mt-1 truncate">${this.formatItemDateTime(item.deliveryDateTime)} → ${this.formatItemDateTime(item.returnDateTime)}</p>
          </div>
        </div>
        <div class="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 text-xs shrink-0">
          <div class="flex items-center gap-2 sm:flex-col sm:items-end">
            <span class="hidden sm:block font-black text-slate-800 text-right">₹ ${(item.quantity * item.rate).toFixed(2)}</span>
            <div class="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 border border-slate-200">
              <button type="button" onclick="calc.changeItemQty(${idx}, -1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-white hover:bg-slate-200 text-slate-800 font-black text-xs shadow-2xs active:scale-90 transition-transform cursor-pointer" title="Decrease Qty">−</button>
              <span class="text-xs font-bold text-slate-800 px-1.5 min-w-[22px] text-center">${item.quantity}</span>
              <button type="button" onclick="calc.changeItemQty(${idx}, 1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-white hover:bg-slate-200 text-slate-800 font-black text-xs shadow-2xs active:scale-90 transition-transform cursor-pointer" title="Increase Qty">+</button>
            </div>
            <span class="text-[10px] text-slate-400 whitespace-nowrap">@ ₹${parseFloat(item.rate).toFixed(2)}</span>
          </div>
          <div class="flex items-center gap-0.5">
            <button type="button" onclick="if (typeof openEditItemModal === 'function') openEditItemModal(${idx})" class="p-1.5 text-brand-800 hover:bg-brand-50 rounded-lg cursor-pointer" title="Edit Item">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
            <button type="button" onclick="calc.removeItem(${idx})" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer" title="Delete Item">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  recalculate() {
    const subTotal = this.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);

    const discountType = document.getElementById('discountTypeSelect')?.value || 'fixed';
    const discountInput = parseFloat(document.getElementById('discountValueInput')?.value) || 0;

    let discountAmount = 0;
    if (discountType === 'percentage') {
      discountAmount = (subTotal * discountInput) / 100;
    } else {
      discountAmount = discountInput;
    }
    discountAmount = Math.min(discountAmount, subTotal);

    const totalAmount = Math.max(0, subTotal - discountAmount);
    const advanceAmount = Math.min(
      parseFloat(document.getElementById('advanceAmountInput')?.value) || 0,
      totalAmount
    );
    const pendingAmount = Math.max(0, totalAmount - advanceAmount);

    const depositAmount = parseFloat(document.getElementById('depositAmountInput')?.value) || 0;
    const depositReceived = Math.min(
      parseFloat(document.getElementById('depositReceivedInput')?.value) || 0,
      depositAmount
    );
    const depositPending = Math.max(0, depositAmount - depositReceived);

    const netDue = pendingAmount + depositPending;

    // DOM Updates
    this.updateDom('itemsCountDisplay', this.items.length);
    this.updateDom('subTotalDisplay', `₹ ${subTotal.toFixed(2)}`);
    this.updateDom('pendingAmtDisplay', `₹ ${pendingAmount.toFixed(2)}`);
    this.updateDom('depositPendingDisplay', depositPending.toFixed(2));
    this.updateDom('netDueDisplay', `₹ ${netDue.toFixed(2)}`);
  }

  updateDom(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerText = value;
  }
}
