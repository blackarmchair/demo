import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/entities', label: 'Entities' },
  { to: '/reports', label: 'Reports' },
] as const;

function Breadcrumb() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) {
    return <span className={styles.breadcrumb}>Dashboard</span>;
  }

  return (
    <span className={styles.breadcrumb}>
      {segments.map((seg, i) => (
        <span key={seg}>
          {i > 0 && <span className={styles.breadcrumbSeparator}>/</span>}
          <span className={styles.breadcrumbSegment}>
            {seg.charAt(0).toUpperCase() + seg.slice(1)}
          </span>
        </span>
      ))}
    </span>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <h1 className={styles.logoText}>WorkTracker</h1>
        </div>
        <nav className={styles.nav} aria-label="Main navigation">
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <Breadcrumb />
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
