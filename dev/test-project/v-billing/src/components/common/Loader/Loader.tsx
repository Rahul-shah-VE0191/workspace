import React from 'react';
import clsx from 'clsx';
import styles from './Loader.module.css';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'white';
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  variant = 'primary',
  className,
}) => {
  return (
    <div className={clsx(styles.loader, styles[size], styles[variant], className)} role="status">
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Loader;
