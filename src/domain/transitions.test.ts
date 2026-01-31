import { describe, it, expect } from 'vitest';
import {
  canTransitionEntity,
  getValidEntityTransitions,
  validateEntityTransition,
  canTransitionTask,
  getValidTaskTransitions,
  validateTaskTransition,
} from './transitions';
import type { Review } from './types';

function makeReview(status: 'pending' | 'approved' | 'rejected'): Review {
  return {
    id: 'r1',
    entityId: 'e1',
    status,
    comment: status === 'rejected' ? 'Needs work' : '',
    createdAt: new Date().toISOString(),
    resolvedAt: status === 'pending' ? null : new Date().toISOString(),
  };
}

describe('Entity State Machine', () => {
  describe('getValidEntityTransitions', () => {
    it('returns [in_progress] for draft', () => {
      expect(getValidEntityTransitions('draft')).toEqual(['in_progress']);
    });

    it('returns [in_review] for in_progress', () => {
      expect(getValidEntityTransitions('in_progress')).toEqual(['in_review']);
    });

    it('returns [approved, in_progress] for in_review', () => {
      expect(getValidEntityTransitions('in_review')).toEqual(['approved', 'in_progress']);
    });

    it('returns [closed] for approved', () => {
      expect(getValidEntityTransitions('approved')).toEqual(['closed']);
    });

    it('returns [] for closed', () => {
      expect(getValidEntityTransitions('closed')).toEqual([]);
    });
  });

  describe('canTransitionEntity', () => {
    it('allows draft -> in_progress', () => {
      expect(canTransitionEntity('draft', 'in_progress')).toBe(true);
    });

    it('disallows draft -> in_review', () => {
      expect(canTransitionEntity('draft', 'in_review')).toBe(false);
    });

    it('disallows draft -> approved', () => {
      expect(canTransitionEntity('draft', 'approved')).toBe(false);
    });

    it('disallows backward closed -> approved', () => {
      expect(canTransitionEntity('closed', 'approved')).toBe(false);
    });

    it('allows in_review -> in_progress (send back)', () => {
      expect(canTransitionEntity('in_review', 'in_progress')).toBe(true);
    });
  });

  describe('validateEntityTransition', () => {
    it('returns null for valid transition draft -> in_progress', () => {
      expect(validateEntityTransition('draft', 'in_progress', [])).toBeNull();
    });

    it('returns error for invalid transition', () => {
      const result = validateEntityTransition('draft', 'closed', []);
      expect(result).toBeTruthy();
      expect(result).toContain('Cannot transition');
    });

    it('requires reviews to exist for in_review -> approved', () => {
      const result = validateEntityTransition('in_review', 'approved', []);
      expect(result).toContain('no reviews');
    });

    it('requires all reviews approved for in_review -> approved', () => {
      const reviews = [makeReview('approved'), makeReview('pending')];
      const result = validateEntityTransition('in_review', 'approved', reviews);
      expect(result).toContain('not yet approved');
    });

    it('allows in_review -> approved when all reviews approved', () => {
      const reviews = [makeReview('approved'), makeReview('approved')];
      const result = validateEntityTransition('in_review', 'approved', reviews);
      expect(result).toBeNull();
    });

    it('allows in_review -> in_progress (send back) without review check', () => {
      const result = validateEntityTransition('in_review', 'in_progress', []);
      expect(result).toBeNull();
    });
  });
});

describe('Task State Machine', () => {
  describe('getValidTaskTransitions', () => {
    it('returns [in_progress] for todo', () => {
      expect(getValidTaskTransitions('todo')).toEqual(['in_progress']);
    });

    it('returns [done] for in_progress', () => {
      expect(getValidTaskTransitions('in_progress')).toEqual(['done']);
    });

    it('returns [] for done', () => {
      expect(getValidTaskTransitions('done')).toEqual([]);
    });
  });

  describe('canTransitionTask', () => {
    it('allows todo -> in_progress', () => {
      expect(canTransitionTask('todo', 'in_progress')).toBe(true);
    });

    it('allows in_progress -> done', () => {
      expect(canTransitionTask('in_progress', 'done')).toBe(true);
    });

    it('disallows done -> todo', () => {
      expect(canTransitionTask('done', 'todo')).toBe(false);
    });

    it('disallows in_progress -> todo (backward)', () => {
      expect(canTransitionTask('in_progress', 'todo')).toBe(false);
    });
  });

  describe('validateTaskTransition', () => {
    it('returns null for valid transition', () => {
      expect(validateTaskTransition('todo', 'in_progress')).toBeNull();
    });

    it('returns error for invalid transition', () => {
      const result = validateTaskTransition('done', 'todo');
      expect(result).toBeTruthy();
      expect(result).toContain('Cannot transition');
    });
  });
});
