import { useState } from 'react';
import type { Review, EntityState } from '@/domain/types';
import { ReviewStatusBadge } from './StateBadge';
import type { ValidationError } from '@/domain/validation';
import styles from './ReviewList.module.css';

interface ReviewListProps {
  reviews: Review[];
  entityState: EntityState;
  onRequestReview: () => void;
  onResolveReview: (
    id: string,
    status: 'approved' | 'rejected',
    comment: string,
  ) => { errors?: ValidationError[] };
}

export function ReviewList({
  reviews,
  entityState,
  onRequestReview,
  onResolveReview,
}: ReviewListProps) {
  const canRequestReview = entityState === 'in_review';

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Reviews</h3>
        {canRequestReview && (
          <button type="button" className={styles.requestButton} onClick={onRequestReview}>
            Request Review
          </button>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className={styles.empty}>No reviews yet</p>
      ) : (
        <ul className={styles.list}>
          {reviews.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              onResolve={onResolveReview}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

interface ReviewItemProps {
  review: Review;
  onResolve: (
    id: string,
    status: 'approved' | 'rejected',
    comment: string,
  ) => { errors?: ValidationError[] };
}

function ReviewItem({ review, onResolve }: ReviewItemProps) {
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);

  function handleResolve(status: 'approved' | 'rejected') {
    const result = onResolve(review.id, status, comment);
    if (result.errors && result.errors.length > 0) {
      setErrors(result.errors);
    } else {
      setComment('');
      setErrors([]);
    }
  }

  const commentError = errors.find((e) => e.field === 'comment')?.message;

  return (
    <li className={styles.item}>
      <div className={styles.reviewHeader}>
        <ReviewStatusBadge status={review.status} />
        <span className={styles.date}>
          {new Date(review.createdAt).toLocaleDateString()}
        </span>
      </div>

      {review.status !== 'pending' && review.comment && (
        <p className={styles.comment}>{review.comment}</p>
      )}

      {review.status === 'pending' && (
        <div className={styles.resolveForm}>
          <div className={styles.field}>
            <label htmlFor={`review-comment-${review.id}`} className={styles.label}>
              Comment {' '}
              <span className={styles.hint}>(required for rejection)</span>
            </label>
            <textarea
              id={`review-comment-${review.id}`}
              className={styles.textarea}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Add a comment..."
            />
            {commentError && (
              <p className={styles.error} role="alert">{commentError}</p>
            )}
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.approveButton}
              onClick={() => handleResolve('approved')}
            >
              Approve
            </button>
            <button
              type="button"
              className={styles.rejectButton}
              onClick={() => handleResolve('rejected')}
            >
              Reject
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
