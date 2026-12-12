type BankValueType = 'shaba' | 'card';

/**
 * Formats a card number or IBAN with proper spacing and fills with '-' if incomplete.
 *
 * - 'card': groups of 4 digits (expected length: 16; if shorter, pad with '-' to 16)
 * - 'shaba': Iranian IBAN format: 26 characters total (IR + 2 check digits + 22 BBAN)
 *            grouping: 4,4,4,4,4,4,2 (first group includes "IR" + check digits)
 *
 * Function:
 *   formatBankValue(value, type)
 */
export function formatBankValue(value: string | undefined | null, type: BankValueType): string {

  // ✅ Normalize undefined or null to empty string
  const val = (value ?? '').toString();

  const onlyDigits = (s: string) => s.replace(/\s+/g, '').replace(/[^0-9]/g, '');
  const onlyAlnum = (s: string) => s.replace(/\s+/g, '').replace(/[^0-9A-Za-z]/g, '');

  // helper: split according to groupSizes (array of numbers), if input shorter -> padWith '-'
  function splitIntoGroups(raw: string, groupSizes: number[]): string {
    const total = groupSizes.reduce((a, b) => a + b, 0);
    // if raw shorter -> pad with '-' to reach total
    if (raw.length < total) raw = raw + '-'.repeat(total - raw.length);
    // if raw longer -> keep full raw but split according to repeating groupSizes pattern
    const parts: string[] = [];
    let idx = 0;
    for (let i = 0; i < groupSizes.length && idx < raw.length; i++) {
      const size = groupSizes[i];
      parts.push(raw.slice(idx, idx + size));
      idx += size;
    }
    // if there are leftover characters (raw longer than sum(groupSizes)), append them in groups of 4
    while (idx < raw.length) {
      parts.push(raw.slice(idx, idx + 4));
      idx += 4;
    }
    return parts.join(' ');
  }

  if (type === 'card') {
    // remove non-digits
    const cleaned = onlyDigits(val);
    // if empty or shorter than 16 -> create placeholder of 16 '-' or use existing digits then pad
    const totalLen = 16;
    const raw = cleaned.length === 0 ? '-'.repeat(totalLen) : cleaned.padEnd(totalLen, '-');
    // if user passed more than 16 digits, we'll format all of them in groups of 4
    return splitIntoGroups(raw, [4, 4, 4, 4]);
  }

  // type === 'shaba'
  {
    // Normalize: remove spaces, keep letters and digits; uppercase letters
    let cleaned = onlyAlnum(val).toUpperCase();

    // If input starts with IR (case-insensitive), keep the IR at start.
    // Otherwise if user provided digits only, we will prepend 'IR' when forming output only if empty or user didn't include 'IR'.
    const hasIR = cleaned.startsWith('IR');

    // IBAN for Iran: total 26 characters: 'IR' + 2 check digits + 22 BBAN (all together 26).
    const totalLen = 26;

    if (!hasIR) {
      // If user provided digits and they are 24 digits (2 check + 22 bban), we will prepend 'IR' so final is 26 chars.
      // But to be robust: if cleaned is empty -> create placeholder "IR" + 24 '-'
      if (cleaned === '') {
        const raw = 'IR' + '-'.repeat(totalLen - 2);
        // groups: 4,4,4,4,4,4,2 (sum 26)
        return splitIntoGroups(raw, [4, 4, 4, 4, 4, 4, 2]);
      }
      // if cleaned contains only digits and has length >= 24, assume it's the 24 digits after IR
      if (/^[0-9]+$/.test(cleaned) && cleaned.length >= 24) {
        cleaned = 'IR' + cleaned.slice(0, 24); // keep first 24 digits
      } else {
        // otherwise treat cleaned as missing IR: prepend IR and then use remaining chars (digits) if any
        cleaned = 'IR' + cleaned.replace(/[^0-9]/g, '');
      }
    } else {
      // hasIR: ensure the rest are digits (keep letters only for the 'IR' prefix)
      const rest = cleaned.slice(2).replace(/[^0-9]/g, '');
      cleaned = 'IR' + rest;
    }

    // Now ensure cleaned length at least 26 by padding with '-'
    if (cleaned.length < totalLen) cleaned = cleaned + '-'.repeat(totalLen - cleaned.length);
    // If longer than 26, keep extras but group first 26 using standard groups; extras will be appended in groups of 4
    return splitIntoGroups(cleaned, [4, 4, 4, 4, 4, 4, 2]);
  }
}

/* ===== Usage Examples =====
formatBankValue('', 'card')      -> "---- ---- ---- ----"
formatBankValue('6037991234567890', 'card') -> "6037 9912 3456 7890"
formatBankValue('60379912', 'card') -> "6037 9912 ---- ----"

formatBankValue('', 'shaba') ->
  "IR-- ---- ---- ---- ---- ---- --"

formatBankValue('IR820540102680020817909002', 'shaba') ->
  "IR82 0540 1026 8002 0817 9090 02"

formatBankValue('820540102680020817909002', 'shaba') -> // without IR provided
  "IR82 0540 1026 8002 0817 9090 02"

formatBankValue(undefined, 'card') -> "---- ---- ---- ----"
formatBankValue(null, 'shaba')     -> "IR-- ---- ---- ---- ---- ---- --"
*/