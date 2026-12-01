export class CurrencyFormatter {
  /**
   * Formats a number to ₹ INR format (e.g. ₹ 800.00)
   */
  static format(amount: number | string = 0): string {
    const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
    return `₹ ${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  static toNumeric(amount: number | string = 0): string {
    const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
    return num.toFixed(2);
  }
}

module.exports = CurrencyFormatter;
