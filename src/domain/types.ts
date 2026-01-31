// === States ===
export type EntityState = 'draft' | 'in_progress' | 'in_review' | 'approved' | 'closed';
export type TaskState = 'todo' | 'in_progress' | 'done';
export type ReviewStatus = 'pending' | 'approved' | 'rejected';

// === Core Records ===
export interface Entity {
  id: string;
  title: string;
  description: string;
  state: EntityState;
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  entityId: string;
  title: string;
  description: string;
  state: TaskState;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  entityId: string;
  status: ReviewStatus;
  comment: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface DomainEvent {
  id: string;
  entityId: string;
  type: EventType;
  description: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

export type EventType =
  | 'entity_created'
  | 'entity_updated'
  | 'entity_state_changed'
  | 'task_created'
  | 'task_state_changed'
  | 'review_requested'
  | 'review_approved'
  | 'review_rejected';

// === Input DTOs ===
export interface CreateEntityInput {
  title: string;
  description: string;
  assignee: string;
}

export interface UpdateEntityInput {
  title?: string;
  description?: string;
  assignee?: string;
}

export interface CreateTaskInput {
  entityId: string;
  title: string;
  description: string;
}

export interface ResolveReviewInput {
  reviewId: string;
  status: 'approved' | 'rejected';
  comment: string;
}

// === State display helpers ===
export const ENTITY_STATE_LABELS: Record<EntityState, string> = {
  draft: 'Draft',
  in_progress: 'In Progress',
  in_review: 'In Review',
  approved: 'Approved',
  closed: 'Closed',
};

export const TASK_STATE_LABELS: Record<TaskState, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const ALL_ENTITY_STATES: readonly EntityState[] = [
  'draft',
  'in_progress',
  'in_review',
  'approved',
  'closed',
] as const;
