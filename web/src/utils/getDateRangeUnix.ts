import moment from 'moment';

export type DateRangeOption = '1-day' | '3-day' | '1-week' | '1-month' | 'time';

interface CustomDateRange {
  startDate: Date;
  endDate: Date;
}

export function getDateRangeUnix(
  range: DateRangeOption | string,
  customDates?: CustomDateRange
): { startDate: number; endDate: number } | null {
  const now = moment(); // current moment

  switch (range) {
    case '1-day':
      return {
        startDate: moment(now).startOf('day').unix(),
        endDate: moment(now).endOf('day').unix(),
      };
    case '3-day':
      return {
        startDate: moment(now).subtract(2, 'days').startOf('day').unix(),
        endDate: moment(now).endOf('day').unix(),
      };
    case '1-week':
      return {
        startDate: moment(now).subtract(6, 'days').startOf('day').unix(),
        endDate: moment(now).endOf('day').unix(),
      };
    case '1-month':
      return {
        startDate: moment(now).subtract(1, 'months').startOf('day').unix(),
        endDate: moment(now).endOf('day').unix(),
      };
    case 'time':
      if (customDates?.startDate && customDates?.endDate) {
        return {
          startDate: moment(customDates.startDate).startOf('hour').unix(),
          endDate: moment(customDates.endDate).endOf('hour').unix(),
        };
      } else {
        return null;
      }
    default:
      throw new Error('Invalid range value');
  }
}