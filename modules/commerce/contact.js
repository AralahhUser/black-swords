export const previewContact = "00000000000";

export function normalizeContact(value) {
  if (typeof value !== "string" || !/^\+?[\d -]+$/.test(value.trim())) return null;
  const number = value.replace(/[+ -]/g,"");
  return /^519\d{8}$/.test(number) ? number : null;
}

export function checkoutContact(config, {preview = false} = {}) {
  if (preview && config?.preview === true && config.whatsappNumber === previewContact) return previewContact;
  return config?.whatsappConfirmed === true ? normalizeContact(config.whatsappNumber) : null;
}
