import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEntities } from '@/hooks/useEntities';
import { useTasks } from '@/hooks/useTasks';
import { useReviews } from '@/hooks/useReviews';
import { useEntityEvents } from '@/hooks/useEvents';
import { getValidEntityTransitions } from '@/domain/transitions';
import { ENTITY_STATE_LABELS } from '@/domain/types';
import type { EntityState } from '@/domain/types';
import { EntityStateBadge } from '@/components/StateBadge';
import { TaskList } from '@/components/TaskList';
import { ReviewList } from '@/components/ReviewList';
import { EventLog } from '@/components/EventLog';
import styles from './EntityDetailPage.module.css';

type Tab = 'tasks' | 'reviews' | 'events';

export function EntityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { entities, updateEntity, transitionEntity } = useEntities();
  const entityId = id ?? '';
  const { tasks, createTask, transitionTask, refresh: refreshTasks } = useTasks(entityId);
  const { reviews, requestReview, resolveReview, refresh: refreshReviews } = useReviews(entityId);
  const { events, refresh: refreshEvents } = useEntityEvents(entityId);

  const [activeTab, setActiveTab] = useState<Tab>('tasks');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const [transitionError, setTransitionError] = useState<string | null>(null);

  const entity = entities.find((e) => e.id === entityId);

  const handleTransition = useCallback(
    (newState: EntityState) => {
      const result = transitionEntity(entityId, newState);
      if (result.error) {
        setTransitionError(result.error);
      } else {
        setTransitionError(null);
        refreshEvents();
        refreshReviews();
      }
    },
    [entityId, transitionEntity, refreshEvents, refreshReviews],
  );

  const handleTitleSave = useCallback(() => {
    if (editTitle.trim()) {
      updateEntity(entityId, { title: editTitle });
      refreshEvents();
    }
    setIsEditingTitle(false);
  }, [entityId, editTitle, updateEntity, refreshEvents]);

  const handleDescSave = useCallback(() => {
    updateEntity(entityId, { description: editDesc });
    refreshEvents();
    setIsEditingDesc(false);
  }, [entityId, editDesc, updateEntity, refreshEvents]);

  if (!entity) {
    return (
      <div className={styles.page}>
        <p className={styles.notFound}>
          Entity not found. <Link to="/entities">Back to list</Link>
        </p>
      </div>
    );
  }

  const validTransitions = getValidEntityTransitions(entity.state);

  return (
    <div className={styles.page}>
      <Link to="/entities" className={styles.backLink}>
        Back to Entities
      </Link>

      <header className={styles.header}>
        <div className={styles.titleRow}>
          {isEditingTitle ? (
            <div className={styles.inlineEdit}>
              <label htmlFor="edit-title" className={styles.srOnly}>Edit title</label>
              <input
                id="edit-title"
                type="text"
                className={styles.titleInput}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleSave();
                  if (e.key === 'Escape') setIsEditingTitle(false);
                }}
                autoFocus
              />
              <button type="button" className={styles.saveButton} onClick={handleTitleSave}>
                Save
              </button>
              <button type="button" className={styles.cancelButton} onClick={() => setIsEditingTitle(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <h1
              className={styles.title}
              onClick={() => {
                setEditTitle(entity.title);
                setIsEditingTitle(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setEditTitle(entity.title);
                  setIsEditingTitle(true);
                }
              }}
              aria-label={`Edit title: ${entity.title}`}
            >
              {entity.title}
            </h1>
          )}
          <EntityStateBadge state={entity.state} />
        </div>

        {entity.assignee && (
          <p className={styles.assignee}>Assigned to: {entity.assignee}</p>
        )}

        <div className={styles.timestamps}>
          <span>Created: {new Date(entity.createdAt).toLocaleString()}</span>
          <span>Updated: {new Date(entity.updatedAt).toLocaleString()}</span>
        </div>
      </header>

      <section className={styles.descriptionSection}>
        <h2>Description</h2>
        {isEditingDesc ? (
          <div className={styles.descEdit}>
            <label htmlFor="edit-desc" className={styles.srOnly}>Edit description</label>
            <textarea
              id="edit-desc"
              className={styles.descTextarea}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={4}
              autoFocus
            />
            <div className={styles.descActions}>
              <button type="button" className={styles.saveButton} onClick={handleDescSave}>
                Save
              </button>
              <button type="button" className={styles.cancelButton} onClick={() => setIsEditingDesc(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p
            className={styles.description}
            onClick={() => {
              setEditDesc(entity.description);
              setIsEditingDesc(true);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setEditDesc(entity.description);
                setIsEditingDesc(true);
              }
            }}
            aria-label="Edit description"
          >
            {entity.description || 'No description. Click to add.'}
          </p>
        )}
      </section>

      <section className={styles.stateSection}>
        <h2>State Transitions</h2>
        {transitionError && (
          <p className={styles.error} role="alert">{transitionError}</p>
        )}
        {validTransitions.length === 0 ? (
          <p className={styles.muted}>No transitions available from this state.</p>
        ) : (
          <div className={styles.transitionButtons}>
            {validTransitions.map((nextState) => (
              <button
                key={nextState}
                type="button"
                className={styles.transitionButton}
                onClick={() => handleTransition(nextState)}
              >
                Move to {ENTITY_STATE_LABELS[nextState]}
              </button>
            ))}
          </div>
        )}
      </section>

      <nav className={styles.tabs} aria-label="Entity sections">
        <button
          type="button"
          className={`${styles.tab} ${activeTab === 'tasks' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('tasks')}
          aria-selected={activeTab === 'tasks'}
          role="tab"
        >
          Tasks ({tasks.length})
        </button>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === 'reviews' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('reviews')}
          aria-selected={activeTab === 'reviews'}
          role="tab"
        >
          Reviews ({reviews.length})
        </button>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === 'events' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('events')}
          aria-selected={activeTab === 'events'}
          role="tab"
        >
          Events ({events.length})
        </button>
      </nav>

      <div className={styles.tabContent}>
        {activeTab === 'tasks' && (
          <TaskList
            tasks={tasks}
            entityId={entityId}
            onCreateTask={(input) => {
              const result = createTask(input);
              if (!result.errors) {
                refreshTasks();
                refreshEvents();
              }
              return result;
            }}
            onTransitionTask={(taskId, newState) => {
              const result = transitionTask(taskId, newState);
              if (!result.error) {
                refreshTasks();
                refreshEvents();
              }
              return result;
            }}
          />
        )}
        {activeTab === 'reviews' && (
          <ReviewList
            reviews={reviews}
            entityState={entity.state}
            onRequestReview={() => {
              requestReview();
              refreshEvents();
            }}
            onResolveReview={(reviewId, status, comment) => {
              const result = resolveReview(reviewId, status, comment);
              if (!result.errors) {
                refreshEvents();
              }
              return result;
            }}
          />
        )}
        {activeTab === 'events' && <EventLog events={events} />}
      </div>
    </div>
  );
}
