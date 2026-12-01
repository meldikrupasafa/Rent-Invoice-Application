export class DateFormatter {
  /**
   * Formats a date into DD/MM/YYYY (e.g., 15/11/2026)
   */
  static format(dateInput: Date | string | null | undefined): string {
    return this.toDisplayDate(dateInput);
  }

  static toDisplayDate(dateInput: Date | string | null | undefined): string {
    if (!dateInput) return '';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  }

  /**
   * Formats a date/time into DD/MM/YYYY hh:mm A (e.g., 07/01/2027 05:00 PM)
   */
  static toDisplayDateTime(dateInput: Date | string | null | undefined): string {
    if (!dateInput) return '';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 hour is 12 AM
    const formattedHours = String(hours).padStart(2, '0');

    return `${d}/${m}/${y} ${formattedHours}:${minutes} ${ampm}`;
  }

  /**
   * Converts a date object to ISO local string for datetime-local input
   */
  static toInputDateTime(dateInput: Date | string | null | undefined): string {
    if (!dateInput) return '';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  /**
   * Converts a date object to YYYY-MM-DD for date input
   */
  static toInputDate(dateInput: Date | string | null | undefined): string {
    if (!dateInput) return '';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  /**
   * Returns current Date with 00:00:00 time
   */
  static startOfDay(dateInput: Date | string = new Date()): Date {
    const d = new Date(dateInput);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /**
   * Returns current Date with 23:59:59.999 time
   */
  static endOfDay(dateInput: Date | string = new Date()): Date {
    const d = new Date(dateInput);
    d.setHours(23, 59, 59, 999);
    return d;
  }
}

module.exports = DateFormatter;
