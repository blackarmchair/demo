import { useMemo } from 'react';
import { useEntities } from '@/hooks/useEntities';
import { ALL_ENTITY_STATES, ENTITY_STATE_LABELS } from '@/domain/types';
import type { EntityState } from '@/domain/types';
import { useRepository } from '@/hooks/useRepository';
import styles from './ReportsPage.module.css';

export function ReportsPage() {
  const { entities } = useEntities();
  const repo = useRepository();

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

  const maxCount = Math.max(...Object.values(countsByState), 1);

  const closedRecently = useMemo(() => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const closed = entities.filter((e) => e.state === 'closed');
    const last7 = closed.filter((e) => now - new Date(e.updatedAt).getTime() < 7 * day).length;
    const last30 = closed.filter((e) => now - new Date(e.updatedAt).getTime() < 30 * day).length;
    return { last7, last30 };
  }, [entities]);

  const pendingReviewCount = useMemo(() => {
    return repo.getAllPendingReviews().length;
  }, [repo]);

  return (
    <div className={styles.page}>
      <h1>Reports</h1>

      <section className={styles.section}>
        <h2>State Distribution</h2>
        <div className={styles.chart}>
          {ALL_ENTITY_STATES.map((state) => (
            <div key={state} className={styles.barRow}>
              <span className={styles.barLabel}>{ENTITY_STATE_LABELS[state]}</span>
              <div className={styles.barTrack}>
                <div
                  className={`${styles.barFill} ${styles[`bar_${state}`]}`}
                  style={{ width: `${(countsByState[state] / maxCount) * 100}%` }}
                  role="meter"
                  aria-valuenow={countsByState[state]}
                  aria-valuemin={0}
                  aria-valuemax={maxCount}
                  aria-label={`${ENTITY_STATE_LABELS[state]}: ${countsByState[state]}`}
                />
              </div>
              <span className={styles.barCount}>{countsByState[state]}</span>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.metricsRow}>
        <section className={styles.metricCard}>
          <h2>Completion Rate</h2>
          <div className={styles.metricGrid}>
            <div className={styles.metric}>
              <span className={styles.metricValue}>{closedRecently.last7}</span>
              <span className={styles.metricLabel}>Last 7 days</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricValue}>{closedRecently.last30}</span>
              <span className={styles.metricLabel}>Last 30 days</span>
            </div>
          </div>
        </section>

        <section className={styles.metricCard}>
          <h2>Open Reviews</h2>
          <div className={styles.metric}>
            <span className={styles.metricValue}>{pendingReviewCount}</span>
            <span className={styles.metricLabel}>Pending reviews</span>
          </div>
        </section>

        <section className={styles.metricCard}>
          <h2>Total Entities</h2>
          <div className={styles.metric}>
            <span className={styles.metricValue}>{entities.length}</span>
            <span className={styles.metricLabel}>Total</span>
          </div>
        </section>
      </div>
    </div>
  );
}
