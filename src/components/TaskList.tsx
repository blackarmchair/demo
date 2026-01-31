import { useState } from 'react';
import type { Task, CreateTaskInput, TaskState } from '@/domain/types';
import { getValidTaskTransitions } from '@/domain/transitions';
import { TASK_STATE_LABELS } from '@/domain/types';
import { TaskStateBadge } from './StateBadge';
import type { ValidationError } from '@/domain/validation';
import styles from './TaskList.module.css';

interface TaskListProps {
  tasks: Task[];
  entityId: string;
  onCreateTask: (input: CreateTaskInput) => { errors?: ValidationError[] };
  onTransitionTask: (id: string, newState: TaskState) => { error?: string };
}

export function TaskList({ tasks, entityId, onCreateTask, onTransitionTask }: TaskListProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState<ValidationError[]>([]);
  const [transitionError, setTransitionError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = onCreateTask({ entityId, title, description });
    if (result.errors && result.errors.length > 0) {
      setFormErrors(result.errors);
    } else {
      setTitle('');
      setDescription('');
      setFormErrors([]);
      setShowForm(false);
    }
  }

  function handleTransition(taskId: string, newState: TaskState) {
    const result = onTransitionTask(taskId, newState);
    if (result.error) {
      setTransitionError(result.error);
    } else {
      setTransitionError(null);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Tasks</h3>
        <button
          type="button"
          className={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Add Task'}
        </button>
      </div>

      {transitionError && (
        <p className={styles.error} role="alert">{transitionError}</p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="task-title" className={styles.label}>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              id="task-title"
              type="text"
              className={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-required="true"
            />
            {formErrors.find((err) => err.field === 'title') && (
              <p className={styles.error} role="alert">
                {formErrors.find((err) => err.field === 'title')?.message}
              </p>
            )}
          </div>
          <div className={styles.field}>
            <label htmlFor="task-description" className={styles.label}>
              Description
            </label>
            <textarea
              id="task-description"
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
          <button type="submit" className={styles.submitButton}>Create Task</button>
        </form>
      )}

      {tasks.length === 0 ? (
        <p className={styles.empty}>No tasks yet</p>
      ) : (
        <ul className={styles.list}>
          {tasks.map((task) => {
            const validTransitions = getValidTaskTransitions(task.state);
            return (
              <li key={task.id} className={styles.item}>
                <div className={styles.taskInfo}>
                  <span className={styles.taskTitle}>{task.title}</span>
                  <TaskStateBadge state={task.state} />
                </div>
                {task.description && (
                  <p className={styles.taskDescription}>{task.description}</p>
                )}
                {validTransitions.length > 0 && (
                  <div className={styles.taskActions}>
                    {validTransitions.map((nextState) => (
                      <button
                        key={nextState}
                        type="button"
                        className={styles.transitionButton}
                        onClick={() => handleTransition(task.id, nextState)}
                      >
                        {TASK_STATE_LABELS[nextState]}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
