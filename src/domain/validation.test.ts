import { describe, it, expect } from 'vitest';
import {
  validateCreateEntity,
  validateUpdateEntity,
  validateCreateTask,
  validateReviewComment,
} from './validation';

describe('validateCreateEntity', () => {
  it('returns no errors for valid input', () => {
    const errors = validateCreateEntity({
      title: 'My Entity',
      description: 'Description',
      assignee: 'John',
    });
    expect(errors).toEqual([]);
  });

  it('requires a non-empty title', () => {
    const errors = validateCreateEntity({
      title: '',
      description: '',
      assignee: '',
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('title');
  });

  it('requires title trimmed to be non-empty', () => {
    const errors = validateCreateEntity({
      title: '   ',
      description: '',
      assignee: '',
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('title');
  });

  it('rejects title over 200 characters', () => {
    const errors = validateCreateEntity({
      title: 'x'.repeat(201),
      description: '',
      assignee: '',
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('title');
  });

  it('rejects description over 5000 characters', () => {
    const errors = validateCreateEntity({
      title: 'Valid',
      description: 'x'.repeat(5001),
      assignee: '',
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('description');
  });

  it('rejects assignee over 100 characters', () => {
    const errors = validateCreateEntity({
      title: 'Valid',
      description: '',
      assignee: 'x'.repeat(101),
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('assignee');
  });
});

describe('validateUpdateEntity', () => {
  it('returns no errors for valid partial update', () => {
    const errors = validateUpdateEntity({ title: 'New Title' });
    expect(errors).toEqual([]);
  });

  it('returns no errors for empty update', () => {
    const errors = validateUpdateEntity({});
    expect(errors).toEqual([]);
  });

  it('rejects empty title when title is provided', () => {
    const errors = validateUpdateEntity({ title: '' });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('title');
  });
});

describe('validateCreateTask', () => {
  it('returns no errors for valid input', () => {
    const errors = validateCreateTask({
      entityId: 'e1',
      title: 'Task 1',
      description: '',
    });
    expect(errors).toEqual([]);
  });

  it('requires title', () => {
    const errors = validateCreateTask({
      entityId: 'e1',
      title: '',
      description: '',
    });
    expect(errors.some((e) => e.field === 'title')).toBe(true);
  });

  it('requires entityId', () => {
    const errors = validateCreateTask({
      entityId: '',
      title: 'Task',
      description: '',
    });
    expect(errors.some((e) => e.field === 'entityId')).toBe(true);
  });
});

describe('validateReviewComment', () => {
  it('allows empty comment for approval', () => {
    const errors = validateReviewComment('', false);
    expect(errors).toEqual([]);
  });

  it('requires comment for rejection', () => {
    const errors = validateReviewComment('', true);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('comment');
  });

  it('allows comment for rejection', () => {
    const errors = validateReviewComment('Needs work', true);
    expect(errors).toEqual([]);
  });

  it('rejects comment over 2000 chars', () => {
    const errors = validateReviewComment('x'.repeat(2001), false);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.field).toBe('comment');
  });
});
