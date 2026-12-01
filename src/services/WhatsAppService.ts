const DateFormatter = require('../utils/DateFormatter');
const CurrencyFormatter = require('../utils/CurrencyFormatter');

export class WhatsAppService {
  cleanPhoneNumber(phone: string | number | null | undefined): string {
    if (!phone) return '';
    let cleaned = String(phone).replace(/[^0-9]/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
      cleaned = cleaned.slice(1);
    }
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    return cleaned;
  }

  buildWhatsAppUrl(phone: string, message: string): string {
    const cleanedPhone = this.cleanPhoneNumber(phone);
    const encodedMessage = encodeURIComponent(message.trim());
    return `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
  }

  buildInvoiceShareUrl(invoice: any): string {
    const customer = invoice.customer || {};
    const phone = customer.whatsappNo || customer.mobilePrimary;
    const dateStr = DateFormatter.toDisplayDate(invoice.entryDate || invoice.createdAt);
    const invoiceNum =
      invoice.invoiceNumber || (invoice.series || 'RNT') + '#' + (invoice.billNo || '');

    const message = `
🙏 *MELDI KRUPA SAFA (Botad)*
Rangali Street, Botad | Mo: 6352821777

Dear *${customer.fullName || 'Customer'}*,
Thank you for booking with Meldi Krupa Safa!

🧾 *Invoice:* ${invoiceNum}
📅 *Date:* ${dateStr}
💰 *Total Amount:* ${CurrencyFormatter.format(invoice.totalAmount)}
💵 *Advance Paid:* ${CurrencyFormatter.format(invoice.advanceAmount)}
⏳ *Pending Due:* ${CurrencyFormatter.format(invoice.pendingAmount)}

Please keep this message for pickup and return references.
Visit us: Rangali Street, Botad.
    `;
    return this.buildWhatsAppUrl(phone, message);
  }

  buildReadyAlertUrl(invoice: any, item: any): string {
    const customer = invoice.customer || {};
    const phone = customer.whatsappNo || customer.mobilePrimary;
    const invoiceNum =
      invoice.invoiceNumber || (invoice.series || 'RNT') + '#' + (invoice.billNo || '');
    const message = `
🙏 *MELDI KRUPA SAFA - Order Ready for Pickup!*
Dear *${customer.fullName || 'Customer'}*,
Your Safa/attire item *${item.productCodeSnapshot || 'Safa'}* is packed and ready for pickup!

🧾 *Invoice:* ${invoiceNum}
📦 *Packaging Details:* ${item.description || 'Standard Box Packaging'}
📍 *Pickup Location:* Meldi Krupa Safa, Rangali Street, Botad.
📞 *Contact:* 6352821777
    `;
    return this.buildWhatsAppUrl(phone, message);
  }

  buildDeliveredAlertUrl(invoice: any, item: any): string {
    const customer = invoice.customer || {};
    const phone = customer.whatsappNo || customer.mobilePrimary;
    const invoiceNum =
      invoice.invoiceNumber || (invoice.series || 'RNT') + '#' + (invoice.billNo || '');
    const returnTimeStr = item.returnDateTime
      ? DateFormatter.toDisplayDateTime(item.returnDateTime)
      : 'As per booking';

    const message = `
🙏 *MELDI KRUPA SAFA - Delivery Confirmation*
Dear *${customer.fullName || 'Customer'}*,
Your order item *${item.productCodeSnapshot || 'Safa'}* for invoice *${invoiceNum}* has been dispatched/delivered.

📅 *Scheduled Return:* ${returnTimeStr}
Thank you for choosing Meldi Krupa Safa!
    `;
    return this.buildWhatsAppUrl(phone, message);
  }

  buildReturnAlertUrl(invoice: any, item: any): string {
    const customer = invoice.customer || {};
    const phone = customer.whatsappNo || customer.mobilePrimary;
    const invoiceNum =
      invoice.invoiceNumber || (invoice.series || 'RNT') + '#' + (invoice.billNo || '');

    const message = `
🙏 *MELDI KRUPA SAFA - Return Reminder*
Dear *${customer.fullName || 'Customer'}*,
Friendly reminder to return the rented attire (*${item.productCodeSnapshot || 'Safa'}* for invoice *${invoiceNum}*).

📍 *Return Counter:* Meldi Krupa Safa, Rangali Street, Botad
Deposit refund will be settled upon return inspection.
📞 *Helpline:* 6352821777
    `;
    return this.buildWhatsAppUrl(phone, message);
  }

  buildPaymentReminderUrl(invoice: any): string {
    const customer = invoice.customer || {};
    const phone = customer.whatsappNo || customer.mobilePrimary;

    const message = `
🙏 *MELDI KRUPA SAFA - Outstanding Payment Reminder*
Dear *${customer.fullName}*,
A payment of *${CurrencyFormatter.format(invoice.pendingAmount)}* is outstanding for invoice *${invoice.invoiceNumber}*.

Kindly pay at counter or scan & pay via UPI to: *6352821777@upi*.
Thank you!
    `;
    return this.buildWhatsAppUrl(phone, message);
  }
}

module.exports = WhatsAppService;
