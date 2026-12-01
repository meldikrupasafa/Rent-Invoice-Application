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
      <div class="bg-white p-3 rounded-xl border border-slate-100 shadow-2xs flex gap-3 items-center">
        <img src="${item.photoSnapshot || '/assets/logo.jpg'}" alt="${item.productCodeSnapshot}" class="w-12 h-12 rounded-lg object-cover border border-slate-100 shrink-0">
        <div class="flex-1 min-w-0 text-xs">
          <span class="font-bold text-slate-800 block">${item.productCodeSnapshot}</span>
          <p class="text-[11px] text-slate-500 truncate">${item.description || item.productNameSnapshot || ''}</p>
          <p class="text-[10px] text-slate-400">${item.deliveryDateTime ? item.deliveryDateTime.replace('T', ' ') : ''} → ${item.returnDateTime ? item.returnDateTime.replace('T', ' ') : ''}</p>
        </div>
        <div class="text-right text-xs shrink-0 flex items-center gap-2">
          <div class="flex flex-col items-end">
            <span class="font-black text-slate-800 block text-right">₹ ${(item.quantity * item.rate).toFixed(2)}</span>
            <div class="flex items-center gap-1 mt-1 bg-slate-100 rounded-lg p-0.5 border border-slate-200">
              <button type="button" onclick="calc.changeItemQty(${idx}, -1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-white hover:bg-slate-200 text-slate-800 font-black text-xs shadow-2xs active:scale-90 transition-transform" title="Decrease Qty">−</button>
              <span class="text-xs font-bold text-slate-800 px-1 min-w-[20px] text-center">${item.quantity}</span>
              <button type="button" onclick="calc.changeItemQty(${idx}, 1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-white hover:bg-slate-200 text-slate-800 font-black text-xs shadow-2xs active:scale-90 transition-transform" title="Increase Qty">+</button>
            </div>
            <span class="text-[9px] text-slate-400 mt-0.5">@ ₹${parseFloat(item.rate).toFixed(2)}</span>
          </div>
          <button type="button" onclick="calc.removeItem(${idx})" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg ml-1" title="Delete Item">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          </button>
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
