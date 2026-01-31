import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useEntities } from '@/hooks/useEntities';
import { useRecentEvents } from '@/hooks/useEvents';
import { ALL_ENTITY_STATES, ENTITY_STATE_LABELS } from '@/domain/types';
import type { EntityState } from '@/domain/types';
import { EntityStateBadge } from '@/components/StateBadge';
import { EventLog } from '@/components/EventLog';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { entities } = useEntities();
  const { events } = useRecentEvents(20);

  const countsByState: Record<EntityState, number> = useMemo(() => {
    const counts: Record<EntityState, number> = {
      draft: 0,
      in_progress: 0,
      in_review: 0,
      approved: 0,
      closed: 0,
    };
    for (const entity of entities) {
      counts[entity.state]++;
    }
    return counts;
  }, [entities]);

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h1>Dashboard</h1>
        <Link to="/entities" className={styles.newEntityButton}>
          New Entity
        </Link>
      </div>

      <section className={styles.section}>
        <h2>Entities by State</h2>
        <div className={styles.cards}>
          {ALL_ENTITY_STATES.map((state) => (
            <div key={state} className={styles.card}>
              <div className={styles.cardCount}>{countsByState[state]}</div>
              <div className={styles.cardLabel}>
                <EntityStateBadge state={state} />
              </div>
              <div className={styles.cardName}>{ENTITY_STATE_LABELS[state]}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Recent Activity</h2>
        <EventLog events={events} />
      </section>
    </div>
  );
}
