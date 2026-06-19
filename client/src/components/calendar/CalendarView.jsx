import { useEffect, useState, useCallback } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import * as calendarApi from '../../api/calendar.api';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

export default function CalendarView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async (range) => {
    setLoading(true);
    try {
      const res = await calendarApi.getCalendarEvents({
        start: range?.start?.toISOString(),
        end: range?.end?.toISOString(),
      });
      const mapped = (res.data.events || []).map((e) => ({
        ...e,
        start: new Date(e.start),
        end: new Date(e.end || e.start),
      }));
      setEvents(mapped);
    } catch (_) {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleEventDrop = async ({ event, start }) => {
    try {
      await calendarApi.updateEvent({ id: event.id, type: event.type, start });
      fetchEvents();
    } catch (_) {}
  };

  return (
    <div className="glass-card p-4" style={{ height: 600 }}>
      {loading ? (
        <div className="skeleton h-full rounded-lg" />
      ) : (
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          onRangeChange={fetchEvents}
          eventPropGetter={(event) => ({
            style: { backgroundColor: event.color || '#7C3AED', border: 'none', borderRadius: 4 },
          })}
        />
      )}
    </div>
  );
}
