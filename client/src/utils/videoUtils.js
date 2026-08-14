/**
 * Parse standard ISO 8601 durations (PT1M15S, PT45S) or MM:SS / HH:MM:SS strings into seconds integer.
 */
export function parseDurationInSeconds(duration) {
  if (duration === null || duration === undefined || duration === '') return null;
  if (typeof duration === 'number') return duration;
  
  const str = String(duration).trim();
  
  if (str.startsWith('PT')) {
    const match = str.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (match) {
      const hours = parseInt(match[1] || '0', 10);
      const minutes = parseInt(match[2] || '0', 10);
      const seconds = parseInt(match[3] || '0', 10);
      return hours * 3600 + minutes * 60 + seconds;
    }
  }

  if (str.includes(':')) {
    const parts = str.split(':').map(p => parseInt(p, 10));
    if (parts.some(isNaN)) return null;
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
  }

  const num = parseInt(str, 10);
  return isNaN(num) ? null : num;
}

/**
 * Determine whether a video is a Short video (< 60 seconds or tagged with #shorts).
 */
export function isShortVideo(video) {
  if (!video) return false;

  const durationSec = parseDurationInSeconds(video.duration);
  if (durationSec !== null) {
    if (durationSec < 60) return true;
  }

  const textToCheck = `${video.title || ''} ${video.description || ''}`.toLowerCase();
  if (
    textToCheck.includes('#shorts') ||
    textToCheck.includes('#short') ||
    textToCheck.includes('youtube shorts') ||
    textToCheck.includes('yt shorts')
  ) {
    return true;
  }

  return false;
}
