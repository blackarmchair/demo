import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Task, CreateTaskInput, TaskState } from '@/domain/types';
import { validateCreateTask } from '@/domain/validation';
import { validateTaskTransition } from '@/domain/transitions';
import { taskCreatedEvent, taskStateChangedEvent } from '@/domain/events';
import type { ValidationError } from '@/domain/validation';
import { useRepository } from './useRepository';

interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  createTask: (input: CreateTaskInput) => { task?: Task; errors?: ValidationError[] };
  transitionTask: (id: string, newState: TaskState) => { task?: Task; error?: string };
}

export function useTasks(entityId: string): UseTasksResult {
  const repo = useRepository();
  const [tasks, setTasks] = useState<Task[]>(() => repo.getTasksByEntity(entityId));
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setTasks(repo.getTasksByEntity(entityId));
  }, [repo, entityId]);

  const create = useCallback(
    (input: CreateTaskInput): { task?: Task; errors?: ValidationError[] } => {
      const errors = validateCreateTask(input);
      if (errors.length > 0) {
        return { errors };
      }
      const task = repo.createTask(input);
      repo.addEvent(taskCreatedEvent(uuidv4(), entityId, task.title));
      setTasks(repo.getTasksByEntity(entityId));
      return { task };
    },
    [repo, entityId],
  );

  const transition = useCallback(
    (id: string, newState: TaskState): { task?: Task; error?: string } => {
      const task = repo.getTask(id);
      if (!task) {
        return { error: `Task not found: ${id}` };
      }
      const validationError = validateTaskTransition(task.state, newState);
      if (validationError) {
        return { error: validationError };
      }
      const previousState = task.state;
      const updated = repo.transitionTask(id, newState);
      repo.addEvent(taskStateChangedEvent(uuidv4(), entityId, task.title, previousState, newState));
      setTasks(repo.getTasksByEntity(entityId));
      return { task: updated };
    },
    [repo, entityId],
  );

  return {
    tasks,
    loading,
    error,
    refresh,
    createTask: create,
    transitionTask: transition,
  };
}
