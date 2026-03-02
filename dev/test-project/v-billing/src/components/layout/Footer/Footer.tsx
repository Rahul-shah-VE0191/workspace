import React from 'react';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>
        © {currentYear} V-Billing. All rights reserved.
      </p>
      <nav className={styles.links}>
        <a href="/privacy" className={styles.link}>Privacy Policy</a>
        <a href="/terms" className={styles.link}>Terms of Service</a>
        <a href="/support" className={styles.link}>Support</a>
      </nav>
    </footer>
  );
};

export default Footer;
