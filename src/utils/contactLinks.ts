export interface InquiryMessageFields {
  orderCode?: string;
  customerName?: string;
  customerPhone?: string;
  brandName?: string;
  serviceTitle?: string;
  projectType?: string;
  location?: string;
  areaSqm?: string;
  sceneCount?: string;
  budgetRange?: string;
  targetTimeline?: string;
  description?: string;
}

export function buildInquiryMessage(fields: InquiryMessageFields): string {
  const lines = [
    'سلام استودیو حسین نفریه،',
    fields.orderCode ? `کد پیگیری: ${fields.orderCode}` : '',
    fields.serviceTitle ? `خدمت / موضوع: ${fields.serviceTitle}` : '',
    fields.customerName?.trim() ? `نام و نام خانوادگی: ${fields.customerName.trim()}` : '',
    fields.customerPhone?.trim() ? `شماره تماس: ${fields.customerPhone.trim()}` : '',
    fields.brandName?.trim() ? `نام برند: ${fields.brandName.trim()}` : '',
    fields.projectType?.trim() ? `نوع پروژه / مکان: ${fields.projectType.trim()}` : '',
    fields.location?.trim() ? `موقعیت: ${fields.location.trim()}` : '',
    fields.areaSqm?.trim() ? `متراژ تقریبی: ${fields.areaSqm.trim()}` : '',
    fields.sceneCount?.trim() ? `تعداد فضاها: ${fields.sceneCount.trim()}` : '',
    fields.budgetRange?.trim() ? `بودجه تقریبی: ${fields.budgetRange.trim()}` : '',
    fields.targetTimeline?.trim() ? `زمان‌بندی موردنظر: ${fields.targetTimeline.trim()}` : '',
    fields.description?.trim() ? `توضیحات: ${fields.description.trim()}` : '',
  ].filter(Boolean);

  return lines.join('\n');
}

export function getWhatsAppShareUrl(whatsappNumber: string, message: string): string {
  const cleanPhone = whatsappNumber.replace(/[^\d]/g, '') || '989192627119';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function getTelegramShareUrl(telegramUrl: string, message: string): string {
  const base = (telegramUrl || 'https://t.me/HOSSEIN_NAFARIEH').split('?')[0];
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function getTelUrl(phone: string): string {
  const clean = phone.replace(/[^\d+]/g, '') || '09192627119';
  return `tel:${clean}`;
}
