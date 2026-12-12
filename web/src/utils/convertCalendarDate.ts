import { toGregorian, toJalaali } from 'jalaali-js';

type ConvertType = 'jalaliToGregorian' | 'gregorianToJalali';

export function convertCalendarDate(type: ConvertType, date: string): string | undefined {
  if(!date) return
  if (type === 'jalaliToGregorian') {
    const [jy, jm, jd] = date?.split('/').map(Number);
    const { gy, gm, gd } = toGregorian(jy, jm, jd);
    return `${gy.toString().padStart(4, '0')}-${gm.toString().padStart(2, '0')}-${gd.toString().padStart(2, '0')}`;
  }

  if (type === 'gregorianToJalali') {
    const [gy, gm, gd] = date?.split('-').map(Number);
    const { jy, jm, jd } = toJalaali(gy, gm, gd);
    return `${jy.toString().padStart(4, '0')}/${jm.toString().padStart(2, '0')}/${jd.toString().padStart(2, '0')}`;
  }

  throw new Error('Invalid conversion type');
}
