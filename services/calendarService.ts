export const generateGoogleCalendarUrl = (
  title: string,
  date: string,
  time: string,
  zone: string // The user's target zone where the event is happening
) => {
  // We need to construct the start/end time.
  // Since "date" and "time" are already converted to the target zone in the UI,
  // we treat them as the local wall time for that event.
  // Google Calendar URL accepts dates in UTC string (YYYYMMDDTHHMMSSZ) 
  // OR local time with a ctz (TimeZone) parameter.
  
  // Format: YYYYMMDDTHHMMSS
  const startStr = `${date.replace(/-/g, '')}T${time.replace(/:/g, '')}00`;
  
  // End time (assume 1 hour duration)
  const [h, m] = time.split(':').map(Number);
  const endH = (h + 1) % 24;
  const endStr = `${date.replace(/-/g, '')}T${endH.toString().padStart(2, '0')}${m.toString().padStart(2, '0')}00`;

  const details = `Time converted from Time Keeper.`;
  
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.append('action', 'TEMPLATE');
  url.searchParams.append('text', title);
  url.searchParams.append('dates', `${startStr}/${endStr}`);
  url.searchParams.append('details', details);
  url.searchParams.append('ctz', zone); // Critical: Tells GCal what timezone this time represents

  return url.toString();
};

export const downloadIcsFile = (
  title: string,
  date: string,
  time: string,
  zone: string
) => {
  // Simple ICS generation
  // Note: For robust cross-timezone ICS, usage of a library is preferred, 
  // but we can generate a simple one here using the floating time + TZID or simplified logic.
  
  const startStr = `${date.replace(/-/g, '')}T${time.replace(/:/g, '')}00`;
  const [h, m] = time.split(':').map(Number);
  const endH = (h + 1) % 24;
  const endStr = `${date.replace(/-/g, '')}T${endH.toString().padStart(2, '0')}${m.toString().padStart(2, '0')}00`;

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//TimeKeeper//EN
BEGIN:VEVENT
UID:${Date.now()}@timekeeper.app
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART;TZID=${zone}:${startStr}
DTEND;TZID=${zone}:${endStr}
SUMMARY:${title}
DESCRIPTION:Scheduled via Time Keeper
END:VEVENT
END:VCALENDAR`;

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', `${title.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};