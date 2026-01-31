import { v4 as uuidv4 } from 'uuid';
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
import type { Repository } from './repository';

const STORAGE_KEYS = {
  entities: 'worktracker_entities',
  tasks: 'worktracker_tasks',
  reviews: 'worktracker_reviews',
  events: 'worktracker_events',
} as const;

function readStore<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function writeStore<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function createLocalStorageRepository(): Repository {
  function getEntities(): Entity[] {
    return readStore<Entity>(STORAGE_KEYS.entities);
  }

  function getEntity(id: string): Entity | undefined {
    return getEntities().find((e) => e.id === id);
  }

  function createEntity(input: CreateEntityInput): Entity {
    const now = new Date().toISOString();
    const entity: Entity = {
      id: uuidv4(),
      title: input.title.trim(),
      description: input.description,
      state: 'draft',
      assignee: input.assignee,
      createdAt: now,
      updatedAt: now,
    };
    const entities = getEntities();
    entities.push(entity);
    writeStore(STORAGE_KEYS.entities, entities);
    return entity;
  }

  function updateEntity(id: string, input: UpdateEntityInput): Entity {
    const entities = getEntities();
    const index = entities.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new Error(`Entity not found: ${id}`);
    }
    const existing = entities[index]!;
    const updated: Entity = {
      ...existing,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      description: input.description !== undefined ? input.description : existing.description,
      assignee: input.assignee !== undefined ? input.assignee : existing.assignee,
      updatedAt: new Date().toISOString(),
    };
    entities[index] = updated;
    writeStore(STORAGE_KEYS.entities, entities);
    return updated;
  }

  function transitionEntity(id: string, newState: EntityState): Entity {
    const entities = getEntities();
    const index = entities.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new Error(`Entity not found: ${id}`);
    }
    const existing = entities[index]!;
    const updated: Entity = {
      ...existing,
      state: newState,
      updatedAt: new Date().toISOString(),
    };
    entities[index] = updated;
    writeStore(STORAGE_KEYS.entities, entities);
    return updated;
  }

  function getTasksByEntity(entityId: string): Task[] {
    return readStore<Task>(STORAGE_KEYS.tasks).filter((t) => t.entityId === entityId);
  }

  function getTask(id: string): Task | undefined {
    return readStore<Task>(STORAGE_KEYS.tasks).find((t) => t.id === id);
  }

  function createTask(input: CreateTaskInput): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4(),
      entityId: input.entityId,
      title: input.title.trim(),
      description: input.description,
      state: 'todo',
      createdAt: now,
      updatedAt: now,
    };
    const tasks = readStore<Task>(STORAGE_KEYS.tasks);
    tasks.push(task);
    writeStore(STORAGE_KEYS.tasks, tasks);
    return task;
  }

  function transitionTask(id: string, newState: TaskState): Task {
    const tasks = readStore<Task>(STORAGE_KEYS.tasks);
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`Task not found: ${id}`);
    }
    const existing = tasks[index]!;
    const updated: Task = {
      ...existing,
      state: newState,
      updatedAt: new Date().toISOString(),
    };
    tasks[index] = updated;
    writeStore(STORAGE_KEYS.tasks, tasks);
    return updated;
  }

  function getReviewsByEntity(entityId: string): Review[] {
    return readStore<Review>(STORAGE_KEYS.reviews).filter((r) => r.entityId === entityId);
  }

  function getReview(id: string): Review | undefined {
    return readStore<Review>(STORAGE_KEYS.reviews).find((r) => r.id === id);
  }

  function createReview(entityId: string): Review {
    const review: Review = {
      id: uuidv4(),
      entityId,
      status: 'pending',
      comment: '',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    };
    const reviews = readStore<Review>(STORAGE_KEYS.reviews);
    reviews.push(review);
    writeStore(STORAGE_KEYS.reviews, reviews);
    return review;
  }

  function resolveReview(id: string, status: 'approved' | 'rejected', comment: string): Review {
    const reviews = readStore<Review>(STORAGE_KEYS.reviews);
    const index = reviews.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Review not found: ${id}`);
    }
    const existing = reviews[index]!;
    if (existing.status !== 'pending') {
      throw new Error(`Review ${id} is already resolved with status "${existing.status}"`);
    }
    const updated: Review = {
      ...existing,
      status,
      comment,
      resolvedAt: new Date().toISOString(),
    };
    reviews[index] = updated;
    writeStore(STORAGE_KEYS.reviews, reviews);
    return updated;
  }

  function getAllPendingReviews(): Review[] {
    return readStore<Review>(STORAGE_KEYS.reviews).filter((r) => r.status === 'pending');
  }

  function getEventsByEntity(entityId: string): DomainEvent[] {
    return readStore<DomainEvent>(STORAGE_KEYS.events)
      .filter((e) => e.entityId === entityId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  function getRecentEvents(limit: number): DomainEvent[] {
    return readStore<DomainEvent>(STORAGE_KEYS.events)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  function addEvent(event: DomainEvent): void {
    const events = readStore<DomainEvent>(STORAGE_KEYS.events);
    events.push(event);
    writeStore(STORAGE_KEYS.events, events);
  }

  return {
    getEntities,
    getEntity,
    createEntity,
    updateEntity,
    transitionEntity,
    getTasksByEntity,
    getTask,
    createTask,
    transitionTask,
    getReviewsByEntity,
    getReview,
    createReview,
    resolveReview,
    getAllPendingReviews,
    getEventsByEntity,
    getRecentEvents,
    addEvent,
  };
}
