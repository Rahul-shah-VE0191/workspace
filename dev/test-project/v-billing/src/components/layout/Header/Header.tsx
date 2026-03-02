import React from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiUser, FiMenu, FiSearch } from 'react-icons/fi';
import { useAuth } from '@hooks/useAuth';
import { useAppDispatch } from '@store/hooks';
import { toggleSidebar } from '@store/slices/uiSlice';
import { ROUTES } from '@config/routes.config';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const dispatch = useAppDispatch();

  const handleMenuToggle = () => {
    dispatch(toggleSidebar());
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          className={styles.menuButton}
          onClick={handleMenuToggle}
          aria-label="Toggle menu"
        >
          <FiMenu size={20} />
        </button>
        <div className={styles.search}>
          <FiSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search..."
            className={styles.searchInput}
          />
        </div>
      </div>

      <div className={styles.right}>
        <button className={styles.iconButton} aria-label="Notifications">
          <FiBell size={20} />
          <span className={styles.badge}>3</span>
        </button>

        <div className={styles.userMenu}>
          <button className={styles.userButton}>
            <div className={styles.avatar}>
              <FiUser size={18} />
            </div>
            <span className={styles.userName}>
              {user?.firstName} {user?.lastName}
            </span>
          </button>
          <div className={styles.dropdown}>
            <Link to={ROUTES.SETTINGS_PROFILE} className={styles.dropdownItem}>
              Profile
            </Link>
            <Link to={ROUTES.SETTINGS} className={styles.dropdownItem}>
              Settings
            </Link>
            <hr className={styles.divider} />
            <button onClick={logout} className={styles.dropdownItem}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
