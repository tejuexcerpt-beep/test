import React from 'react';

const Loader: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full border-4 border-gray-200 dark:border-gray-800 border-t-primary-600" style={{ width: size, height: size }} />
  </div>
);

export default Loader;
