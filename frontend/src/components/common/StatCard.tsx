import React from 'react';
import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<Props> = ({ label, value, icon: Icon, color = 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400', trend, trendUp }) => (
  <div className="card flex items-start justify-between">
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {trend && (
        <p className={clsx('text-xs mt-1', trendUp ? 'text-green-600' : 'text-red-600')}>{trend}</p>
      )}
    </div>
    <div className={clsx('p-3 rounded-xl', color)}>
      <Icon size={22} />
    </div>
  </div>
);

export default StatCard;
