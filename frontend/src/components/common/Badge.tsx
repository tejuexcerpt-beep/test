import React from 'react';
import clsx from 'clsx';

const colorMap: Record<string, string> = {
  success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  primary: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
};

const Badge: React.FC<{ children: React.ReactNode; variant?: keyof typeof colorMap }> = ({ children, variant = 'default' }) => (
  <span className={clsx('badge', colorMap[variant])}>{children}</span>
);

export default Badge;
