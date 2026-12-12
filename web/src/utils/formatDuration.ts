import moment from 'moment';

export function formatDuration(seconds: number): string {
  const duration = moment.duration(seconds, 'seconds');
  const minutes = Math.floor(duration.asMinutes());
  const remainingSeconds = duration.seconds();

  return `${minutes}m ${remainingSeconds}s`;
}