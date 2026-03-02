import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiFileText,
  FiUsers,
  FiCreditCard,
  FiBarChart2,
  FiSettings,
} from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import { ROUTES } from '@config/routes.config';
import { appConfig } from '@config/app.config';
import styles from './Sidebar.module.css';
import clsx from 'clsx';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: <FiHome size={20} /> },
  { label: 'Invoices', path: ROUTES.INVOICES, icon: <FiFileText size={20} /> },
  { label: 'Customers', path: ROUTES.CUSTOMERS, icon: <FiUsers size={20} /> },
  { label: 'Payments', path: ROUTES.PAYMENTS, icon: <FiCreditCard size={20} /> },
  { label: 'Reports', path: ROUTES.REPORTS, icon: <FiBarChart2 size={20} /> },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: <FiSettings size={20} /> },
];

export const Sidebar: React.FC = () => {
  const { sidebarOpen, sidebarCollapsed } = useAppSelector((state) => state.ui);

  return (
    <aside
      className={clsx(styles.sidebar, {
        [styles.open]: sidebarOpen,
        [styles.collapsed]: sidebarCollapsed,
      })}
    >
      <div className={styles.logo}>
        <span className={styles.logoIcon}>V</span>
        {!sidebarCollapsed && <span className={styles.logoText}>{appConfig.name}</span>}
      </div>

      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  clsx(styles.navLink, { [styles.active]: isActive })
                }
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {!sidebarCollapsed && (
                  <span className={styles.navLabel}>{item.label}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.footer}>
        <p className={styles.version}>v{appConfig.version}</p>
      </div>
    </aside>
  );
};

export default Sidebar;
