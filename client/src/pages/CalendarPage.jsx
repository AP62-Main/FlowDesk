import CalendarView from '../components/calendar/CalendarView';

export default function CalendarPage() {
  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <h1 className="page-title">Calendar</h1>
        <p className="page-subtitle">Deadlines, payments, and follow-ups</p>
      </div>
      <CalendarView />
    </div>
  );
}
