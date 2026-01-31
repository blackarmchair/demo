import type {
  Entity,
  Task,
  Review,
  DomainEvent,
  CreateEntityInput,
  UpdateEntityInput,
  CreateTaskInput,
  EntityState,
  TaskState,
} from '@/domain/types';

export interface Repository {
  // Entities
  getEntities(): Entity[];
  getEntity(id: string): Entity | undefined;
  createEntity(input: CreateEntityInput): Entity;
  updateEntity(id: string, input: UpdateEntityInput): Entity;
  transitionEntity(id: string, newState: EntityState): Entity;

  // Tasks
  getTasksByEntity(entityId: string): Task[];
  getTask(id: string): Task | undefined;
  createTask(input: CreateTaskInput): Task;
  transitionTask(id: string, newState: TaskState): Task;

  // Reviews
  getReviewsByEntity(entityId: string): Review[];
  getReview(id: string): Review | undefined;
  createReview(entityId: string): Review;
  resolveReview(id: string, status: 'approved' | 'rejected', comment: string): Review;
  getAllPendingReviews(): Review[];

  // Events
  getEventsByEntity(entityId: string): DomainEvent[];
  getRecentEvents(limit: number): DomainEvent[];
  addEvent(event: DomainEvent): void;
}
