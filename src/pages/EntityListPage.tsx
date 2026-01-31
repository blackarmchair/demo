import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEntities } from '@/hooks/useEntities';
import { ALL_ENTITY_STATES, ENTITY_STATE_LABELS } from '@/domain/types';
import type { EntityState, Entity } from '@/domain/types';
import { EntityStateBadge } from '@/components/StateBadge';
import { EntityForm } from '@/components/EntityForm';
import styles from './EntityListPage.module.css';

type SortField = 'title' | 'state' | 'assignee' | 'createdAt' | 'updatedAt';
type SortDir = 'asc' | 'desc';

export function EntityListPage() {
  const { entities, createEntity } = useEntities();
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [filterState, setFilterState] = useState<EntityState | ''>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const filtered = useMemo(() => {
    let result = entities;

    if (filterState) {
      result = result.filter((e) => e.state === filterState);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((e) => e.title.toLowerCase().includes(q));
    }

    result = [...result].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [entities, filterState, searchQuery, sortField, sortDir]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  function sortIndicator(field: SortField): string {
    if (sortField !== field) return '';
    return sortDir === 'asc' ? ' \u2191' : ' \u2193';
  }

  function handleCreate(input: Parameters<typeof createEntity>[0]) {
    const result = createEntity(input);
    if (!result.errors && result.entity) {
      setShowForm(false);
      navigate(`/entities/${result.entity.id}`);
    }
    return result;
  }

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h1>Entities</h1>
        <button
          type="button"
          className={styles.newButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'New Entity'}
        </button>
      </div>

      {showForm && (
        <EntityForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className={styles.controls}>
        <div className={styles.searchField}>
          <label htmlFor="entity-search" className={styles.srOnly}>
            Search entities
          </label>
          <input
            id="entity-search"
            type="text"
            className={styles.searchInput}
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filterField}>
          <label htmlFor="entity-state-filter" className={styles.srOnly}>
            Filter by state
          </label>
          <select
            id="entity-state-filter"
            className={styles.select}
            value={filterState}
            onChange={(e) => setFilterState(e.target.value as EntityState | '')}
          >
            <option value="">All States</option>
            {ALL_ENTITY_STATES.map((s) => (
              <option key={s} value={s}>
                {ENTITY_STATE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>
          {entities.length === 0 ? 'No entities yet. Create one to get started.' : 'No matching entities.'}
        </p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <SortableHeader field="title" label="Title" onSort={handleSort} indicator={sortIndicator} />
                <SortableHeader field="state" label="State" onSort={handleSort} indicator={sortIndicator} />
                <SortableHeader field="assignee" label="Assignee" onSort={handleSort} indicator={sortIndicator} />
                <SortableHeader field="createdAt" label="Created" onSort={handleSort} indicator={sortIndicator} />
                <SortableHeader field="updatedAt" label="Updated" onSort={handleSort} indicator={sortIndicator} />
              </tr>
            </thead>
            <tbody>
              {filtered.map((entity) => (
                <EntityRow key={entity.id} entity={entity} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SortableHeader({
  field,
  label,
  onSort,
  indicator,
}: {
  field: SortField;
  label: string;
  onSort: (f: SortField) => void;
  indicator: (f: SortField) => string;
}) {
  return (
    <th>
      <button
        type="button"
        className={styles.sortButton}
        onClick={() => onSort(field)}
        aria-label={`Sort by ${label}`}
      >
        {label}{indicator(field)}
      </button>
    </th>
  );
}

function EntityRow({ entity }: { entity: Entity }) {
  return (
    <tr>
      <td>
        <Link to={`/entities/${entity.id}`} className={styles.entityLink}>
          {entity.title}
        </Link>
      </td>
      <td>
        <EntityStateBadge state={entity.state} />
      </td>
      <td>{entity.assignee || <span className={styles.muted}>Unassigned</span>}</td>
      <td className={styles.dateCell}>{new Date(entity.createdAt).toLocaleDateString()}</td>
      <td className={styles.dateCell}>{new Date(entity.updatedAt).toLocaleDateString()}</td>
    </tr>
  );
}
