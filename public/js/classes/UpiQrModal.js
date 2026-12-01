class UpiQrModal {
  static async open(invoiceNumber, amount) {
    const modal = document.getElementById('upiQrModal');
    if (!modal) return;

    modal.classList.remove('hidden');
    document.getElementById('upiModalAmount').innerText = `₹ ${parseFloat(amount).toFixed(2)}`;

    try {
      const res = await fetch(
        `/api/upi-qr?invoiceNumber=${encodeURIComponent(invoiceNumber)}&amount=${amount}`
      );
      const json = await res.json();
      if (json.success) {
        document.getElementById('upiQrImage').src = json.data.qrDataUrl;
        document.getElementById('upiModalWaShare').href = `https://wa.me/?text=${encodeURIComponent(
          `Please scan and pay ₹${amount} for invoice ${invoiceNumber} via UPI: ${json.data.upiUri}`
        )}`;
      }
    } catch (e) {
      console.error('Failed to load UPI QR:', e);
    }
  }

  static close() {
    const modal = document.getElementById('upiQrModal');
    if (modal) modal.classList.add('hidden');
  }
}
