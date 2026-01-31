import type { DomainEvent } from '@/domain/types';
import styles from './EventLog.module.css';

interface EventLogProps {
  events: DomainEvent[];
}

export function EventLog({ events }: EventLogProps) {
  if (events.length === 0) {
    return <p className={styles.empty}>No events yet</p>;
  }

  return (
    <ul className={styles.list}>
      {events.map((event) => (
        <li key={event.id} className={styles.item}>
          <div className={styles.eventHeader}>
            <span className={styles.eventType}>{formatEventType(event.type)}</span>
            <time className={styles.timestamp} dateTime={event.timestamp}>
              {new Date(event.timestamp).toLocaleString()}
            </time>
          </div>
          <p className={styles.description}>{event.description}</p>
        </li>
      ))}
    </ul>
  );
}

function formatEventType(type: string): string {
  return type
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
