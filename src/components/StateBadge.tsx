import type { EntityState, TaskState, ReviewStatus } from '@/domain/types';
import { ENTITY_STATE_LABELS, TASK_STATE_LABELS, REVIEW_STATUS_LABELS } from '@/domain/types';
import styles from './StateBadge.module.css';

interface EntityStateBadgeProps {
  state: EntityState;
}

interface TaskStateBadgeProps {
  state: TaskState;
}

interface ReviewStatusBadgeProps {
  status: ReviewStatus;
}

export function EntityStateBadge({ state }: EntityStateBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[`entity_${state}`]}`} role="status">
      {ENTITY_STATE_LABELS[state]}
    </span>
  );
}

export function TaskStateBadge({ state }: TaskStateBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[`task_${state}`]}`} role="status">
      {TASK_STATE_LABELS[state]}
    </span>
  );
}

export function ReviewStatusBadge({ status }: ReviewStatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[`review_${status}`]}`} role="status">
      {REVIEW_STATUS_LABELS[status]}
    </span>
  );
}
