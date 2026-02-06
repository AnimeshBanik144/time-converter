import { TimezoneOption } from '../types';

// Get all supported IANA timezones from the browser
export const getAllTimezones = (): TimezoneOption[] => {
  try {
    // @ts-ignore - supportedValuesOf is available in modern browsers
    const zones = Intl.supportedValuesOf('timeZone');
    return zones.map((z: string) => ({
      value: z,
      label: z.replace(/_/g, ' '),
      offset: getOffset(z)
    }));
  } catch (e) {
    console.warn("Intl.supportedValuesOf not supported, using fallback list");
    // Minimal fallback if browser is very old
    return [
      { value: 'UTC', label: 'UTC', offset: '+00:00' },
      { value: 'America/New_York', label: 'America/New York', offset: getOffset('America/New_York') },
      { value: 'Europe/London', label: 'Europe/London', offset: getOffset('Europe/London') },
      { value: 'Asia/Tokyo', label: 'Asia/Tokyo', offset: getOffset('Asia/Tokyo') },
    ];
  }
};

const getOffset = (timeZone: string): string => {
  try {
    const now = new Date();
    const str = new Intl.DateTimeFormat('en-US', { 
        timeZone, 
        timeZoneName: 'longOffset' 
    }).format(now);
    // Extract GMT+xx:xx
    const match = str.match(/GMT([+-]\d{2}:\d{2})/);
    return match ? match[1] : '';
  } catch (e) {
    return '';
  }
};

export const getDstName = (zone: string, dateStr: string, timeStr: string): string => {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [h, min] = timeStr.split(':').map(Number);
    // Construct date. Note: We use the components directly.
    // However, to check the zone's status, we need to interpret these components IN that zone.
    // Since we don't have a parser that takes components+zone -> timestamp easily without libraries,
    // we will use the current wall time components assuming they are valid for the zone.
    
    // Approximation: Create a Date object that represents this moment roughly.
    // Using a fixed UTC reference then formatting it back to the zone is safe for checking metadata.
    const now = new Date();
    now.setFullYear(y);
    now.setMonth(m - 1);
    now.setDate(d);
    now.setHours(h);
    now.setMinutes(min);
    
    // We want the name of the timezone at this specific instant
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      timeZoneName: 'long'
    });
    
    // formatToParts is better
    const parts = formatter.formatToParts(now);
    const zoneName = parts.find(p => p.type === 'timeZoneName')?.value;
    return zoneName || '';
  } catch (e) {
    return '';
  }
};

export const convertTime = (
  sourceDate: string, 
  sourceTime: string, 
  sourceZone: string, 
  targetZone: string
): { date: string; time: string } => {
  if (!sourceDate || !sourceTime) return { date: '', time: '' };

  try {
    // 1. Parse YYYY-MM-DD and HH:mm
    const [y, m, d] = sourceDate.split('-').map(Number);
    const [h, min] = sourceTime.split(':').map(Number);

    // 2. We use Intl to "reverse" find the UTC timestamp that matches this wall time in sourceZone
    // Create a UTC date with the same numbers
    const localLikeUtc = Date.UTC(y, m - 1, d, h, min);
    
    // We need to find `T` such that `getZoneTime(T, sourceZone)` equals our input `y,m,d,h,min`
    // Start with the UTC equivalent as a guess
    let guess = localLikeUtc;
    
    // Refine guess (simple convergence)
    for(let i=0; i<3; i++) {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: sourceZone,
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: 'numeric', minute: 'numeric',
            hour12: false
        }).formatToParts(new Date(guess));
        
        const part = (type: string) => parseInt(parts.find(p => p.type === type)?.value || '0');
        
        const currentZoneTimeAsUtc = Date.UTC(part('year'), part('month')-1, part('day'), part('hour'), part('minute'));
        const diff = localLikeUtc - currentZoneTimeAsUtc;
        
        if (Math.abs(diff) < 1000) break; // Close enough
        guess += diff;
    }

    const correctTimestamp = guess;

    // Now convert this timestamp to target zone
    const formatter = new Intl.DateTimeFormat('en-CA', { // en-CA gives YYYY-MM-DD
      timeZone: targetZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
      hour12: false
    });

    const partsTarget = formatter.formatToParts(new Date(correctTimestamp));
    const pt = (type: string) => partsTarget.find(p => p.type === type)?.value || '00';
    
    return {
        date: `${pt('year')}-${pt('month')}-${pt('day')}`,
        time: `${pt('hour')}:${pt('minute')}`
    };

  } catch (e) {
    console.error("Conversion error", e);
    return { date: '', time: '' };
  }
};
