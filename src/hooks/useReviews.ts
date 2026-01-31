import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Review } from '@/domain/types';
import { validateReviewComment } from '@/domain/validation';
import {
  reviewRequestedEvent,
  reviewApprovedEvent,
  reviewRejectedEvent,
} from '@/domain/events';
import type { ValidationError } from '@/domain/validation';
import { useRepository } from './useRepository';

interface UseReviewsResult {
  reviews: Review[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  requestReview: () => Review;
  resolveReview: (
    id: string,
    status: 'approved' | 'rejected',
    comment: string,
  ) => { review?: Review; errors?: ValidationError[] };
}

export function useReviews(entityId: string): UseReviewsResult {
  const repo = useRepository();
  const [reviews, setReviews] = useState<Review[]>(() => repo.getReviewsByEntity(entityId));
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setReviews(repo.getReviewsByEntity(entityId));
  }, [repo, entityId]);

  const request = useCallback((): Review => {
    const review = repo.createReview(entityId);
    repo.addEvent(reviewRequestedEvent(uuidv4(), entityId));
    setReviews(repo.getReviewsByEntity(entityId));
    return review;
  }, [repo, entityId]);

  const resolve = useCallback(
    (
      id: string,
      status: 'approved' | 'rejected',
      comment: string,
    ): { review?: Review; errors?: ValidationError[] } => {
      const errors = validateReviewComment(comment, status === 'rejected');
      if (errors.length > 0) {
        return { errors };
      }
      const review = repo.resolveReview(id, status, comment);
      if (status === 'approved') {
        repo.addEvent(reviewApprovedEvent(uuidv4(), entityId, comment));
      } else {
        repo.addEvent(reviewRejectedEvent(uuidv4(), entityId, comment));
      }
      setReviews(repo.getReviewsByEntity(entityId));
      return { review };
    },
    [repo, entityId],
  );

  return {
    reviews,
    loading,
    error,
    refresh,
    requestReview: request,
    resolveReview: resolve,
  };
}
