import type { EntityState, TaskState, Review } from './types';

// === Entity State Machine ===

const VALID_ENTITY_TRANSITIONS: Record<EntityState, readonly EntityState[]> = {
  draft: ['in_progress'],
  in_progress: ['in_review'],
  in_review: ['approved', 'in_progress'],
  approved: ['closed'],
  closed: [],
};

export function getValidEntityTransitions(currentState: EntityState): readonly EntityState[] {
  return VALID_ENTITY_TRANSITIONS[currentState];
}

export function canTransitionEntity(from: EntityState, to: EntityState): boolean {
  return VALID_ENTITY_TRANSITIONS[from].includes(to);
}

/**
 * Validates an entity state transition.
 * Returns null if valid, or an error message string if invalid.
 */
export function validateEntityTransition(
  from: EntityState,
  to: EntityState,
  reviews: readonly Review[],
): string | null {
  if (!canTransitionEntity(from, to)) {
    return `Cannot transition from "${from}" to "${to}". Valid transitions: ${VALID_ENTITY_TRANSITIONS[from].join(', ') || 'none'}`;
  }

  // Special rule: transitioning to 'approved' requires all reviews to be approved
  if (to === 'approved') {
    if (reviews.length === 0) {
      return 'Cannot approve: no reviews have been submitted';
    }
    const pendingOrRejected = reviews.filter((r) => r.status !== 'approved');
    if (pendingOrRejected.length > 0) {
      return `Cannot approve: ${pendingOrRejected.length} review(s) are not yet approved`;
    }
  }

  return null;
}

// === Task State Machine ===

const VALID_TASK_TRANSITIONS: Record<TaskState, readonly TaskState[]> = {
  todo: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

export function getValidTaskTransitions(currentState: TaskState): readonly TaskState[] {
  return VALID_TASK_TRANSITIONS[currentState];
}

export function canTransitionTask(from: TaskState, to: TaskState): boolean {
  return VALID_TASK_TRANSITIONS[from].includes(to);
}

/**
 * Validates a task state transition.
 * Returns null if valid, or an error message string if invalid.
 */
export function validateTaskTransition(from: TaskState, to: TaskState): string | null {
  if (!canTransitionTask(from, to)) {
    return `Cannot transition task from "${from}" to "${to}". Valid transitions: ${VALID_TASK_TRANSITIONS[from].join(', ') || 'none'}`;
  }
  return null;
}
