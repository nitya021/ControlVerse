/**
 * Parse standard ISO 8601 durations (PT1M15S, PT45S) or MM:SS / HH:MM:SS strings into seconds integer.
 */
export function parseDurationInSeconds(duration) {
  if (duration === null || duration === undefined || duration === '') return null;
  if (typeof duration === 'number') return duration;
  
  const str = String(duration).trim();
  
  // 1. Parse ISO 8601 format (e.g., PT1H2M3S or PT45S)
  if (str.startsWith('PT')) {
    const match = str.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (match) {
      const hours = parseInt(match[1] || '0', 10);
      const minutes = parseInt(match[2] || '0', 10);
      const seconds = parseInt(match[3] || '0', 10);
      return hours * 3600 + minutes * 60 + seconds;
    }
  }

  // 2. Parse MM:SS or HH:MM:SS format (e.g., "0:45", "45:00", "1:15:30")
  if (str.includes(':')) {
    const parts = str.split(':').map(p => parseInt(p, 10));
    if (parts.some(isNaN)) return null;
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1]; // MM:SS
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2]; // HH:MM:SS
    }
  }

  // 3. Plain integer seconds
  const num = parseInt(str, 10);
  return isNaN(num) ? null : num;
}

/**
 * Determine whether a video is a Short video (< 60 seconds or tagged with #shorts).
 */
export function isShortVideo(video) {
  if (!video) return false;

  // Check duration metadata
  const durationSec = parseDurationInSeconds(video.duration);
  if (durationSec !== null) {
    if (durationSec < 60) return true; // Videos under 60 seconds are treated as Shorts
  }

  // Fallback: Check title and description for shorts hashtag/metadata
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
