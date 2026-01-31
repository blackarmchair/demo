import { useState } from 'react';
import type { CreateEntityInput } from '@/domain/types';
import type { ValidationError } from '@/domain/validation';
import styles from './EntityForm.module.css';

interface EntityFormProps {
  onSubmit: (input: CreateEntityInput) => { errors?: ValidationError[] };
  onCancel: () => void;
}

export function EntityForm({ onSubmit, onCancel }: EntityFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = onSubmit({ title, description, assignee });
    if (result.errors && result.errors.length > 0) {
      setErrors(result.errors);
    }
  }

  function getFieldError(field: string): string | undefined {
    return errors.find((err) => err.field === field)?.message;
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2>New Entity</h2>

      <div className={styles.field}>
        <label htmlFor="entity-title" className={styles.label}>
          Title <span className={styles.required}>*</span>
        </label>
        <input
          id="entity-title"
          type="text"
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-required="true"
          aria-invalid={!!getFieldError('title')}
        />
        {getFieldError('title') && (
          <p className={styles.error} role="alert">{getFieldError('title')}</p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="entity-description" className={styles.label}>
          Description
        </label>
        <textarea
          id="entity-description"
          className={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
        {getFieldError('description') && (
          <p className={styles.error} role="alert">{getFieldError('description')}</p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="entity-assignee" className={styles.label}>
          Assignee
        </label>
        <input
          id="entity-assignee"
          type="text"
          className={styles.input}
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        />
        {getFieldError('assignee') && (
          <p className={styles.error} role="alert">{getFieldError('assignee')}</p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submitButton}>
          Create Entity
        </button>
        <button type="button" className={styles.cancelButton} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
