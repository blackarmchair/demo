import type { CreateEntityInput, UpdateEntityInput, CreateTaskInput } from './types';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateCreateEntity(input: CreateEntityInput): ValidationError[] {
  const errors: ValidationError[] = [];

  const title = input.title.trim();
  if (title.length === 0) {
    errors.push({ field: 'title', message: 'Title is required' });
  } else if (title.length > 200) {
    errors.push({ field: 'title', message: 'Title must be 200 characters or fewer' });
  }

  if (input.description.length > 5000) {
    errors.push({ field: 'description', message: 'Description must be 5000 characters or fewer' });
  }

  if (input.assignee.length > 100) {
    errors.push({ field: 'assignee', message: 'Assignee must be 100 characters or fewer' });
  }

  return errors;
}

export function validateUpdateEntity(input: UpdateEntityInput): ValidationError[] {
  const errors: ValidationError[] = [];

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length === 0) {
      errors.push({ field: 'title', message: 'Title is required' });
    } else if (title.length > 200) {
      errors.push({ field: 'title', message: 'Title must be 200 characters or fewer' });
    }
  }

  if (input.description !== undefined && input.description.length > 5000) {
    errors.push({ field: 'description', message: 'Description must be 5000 characters or fewer' });
  }

  if (input.assignee !== undefined && input.assignee.length > 100) {
    errors.push({ field: 'assignee', message: 'Assignee must be 100 characters or fewer' });
  }

  return errors;
}

export function validateCreateTask(input: CreateTaskInput): ValidationError[] {
  const errors: ValidationError[] = [];

  const title = input.title.trim();
  if (title.length === 0) {
    errors.push({ field: 'title', message: 'Title is required' });
  } else if (title.length > 200) {
    errors.push({ field: 'title', message: 'Title must be 200 characters or fewer' });
  }

  if (input.description.length > 2000) {
    errors.push({ field: 'description', message: 'Description must be 2000 characters or fewer' });
  }

  if (!input.entityId) {
    errors.push({ field: 'entityId', message: 'Entity ID is required' });
  }

  return errors;
}

export function validateReviewComment(comment: string, isRejection: boolean): ValidationError[] {
  const errors: ValidationError[] = [];

  if (isRejection && comment.trim().length === 0) {
    errors.push({ field: 'comment', message: 'Comment is required when rejecting a review' });
  }

  if (comment.length > 2000) {
    errors.push({ field: 'comment', message: 'Comment must be 2000 characters or fewer' });
  }

  return errors;
}
