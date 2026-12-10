import { EventItem } from '../models/event.model';

// Ajoute un zéro devant les nombres inférieurs à 10
const pad = (n: number) => String(n).padStart(2, '0');

// Formate une date au format iCalendar
function toIcsDate(d: Date): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

// Échappe les caractères spéciaux pour le format iCalendar
function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

// Génère et télécharge un fichier .ics pour l'événement
export function downloadIcs(event: EventItem, seats: string[] = []): void {
  const start = new Date(`${event.date}T${event.time || '00:00'}:00`);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const description = [event.description, seats.length ? `Places : ${seats.join(', ')}` : '']
    .filter(Boolean)
    .join('\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EventTicket//FR',
    'BEGIN:VEVENT',
    `UID:${event.id}-${start.getTime()}@eventticket`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `LOCATION:${escapeIcs(event.venue)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(event.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.title.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

// Partage l'événement via l'API native ou copie son lien
export async function shareEvent(event: EventItem): Promise<'shared' | 'copied' | 'failed'> {
  const url = `${location.origin}/events/${event.id}`;
  const data = { title: event.title, text: `${event.title} — ${event.venue}`, url };
  try {
    if (navigator.share) {
      await navigator.share(data);
      return 'shared';
    }
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
