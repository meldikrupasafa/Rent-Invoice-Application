import QRCode from 'qrcode';
const EnvConfig = require('../config/EnvConfig');

export class QrCodeService {
  private defaultUpiId: string;
  private merchantName: string;

  constructor() {
    const env = EnvConfig.get();
    this.defaultUpiId = env.BUSINESS_UPI_ID || '6352821777@upi';
    this.merchantName = env.BUSINESS_NAME || 'MELDI KRUPA SAFA';
  }

  generateUpiUri(
    amount: number | string,
    invoiceNumber?: string,
    customUpiId: string | null = null
  ): string {
    const upiId = customUpiId || this.defaultUpiId;
    const formattedAmount = (parseFloat(String(amount)) || 0).toFixed(2);
    const note = encodeURIComponent(`Invoice ${invoiceNumber || 'Rent'}`);
    const name = encodeURIComponent(this.merchantName);

    return `upi://pay?pa=${upiId}&pn=${name}&am=${formattedAmount}&cu=INR&tn=${note}`;
  }

  async generateQrDataUrl(upiUri: string): Promise<string | null> {
    try {
      return await QRCode.toDataURL(upiUri, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 256,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } catch (err) {
      console.error('Failed to generate QR code data URL:', err);
      return null;
    }
  }
}

module.exports = QrCodeService;
