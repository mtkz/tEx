export function anonymizeContactInfo(info: string): string {

   if (info.includes('@')) {
    // Email case
    const [local, domain] = info.split('@');
    if (local.length <= 3) {
      return `${local[0]}*@${domain}`;
    } else {
      const firstTwo = local.slice(0, 2);
      const lastChar = local.slice(-1);
      const masked = `${firstTwo}**${lastChar}`;
      return `${masked}@${domain}`;
    }
  } else {
    // Phone number case
    const phoneRegex = /^(\+\d{1,3}\s\d{3})(\d+)(\d{2})$/;
    const match = info.match(phoneRegex);
    if (match) {
      const [, start, end] = match;
      return `${start}${'*'.repeat(2)}${end}`;
    }
  }

  return info; // Return as is if format is unrecognized
}
