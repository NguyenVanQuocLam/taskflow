import React, { useState } from 'react';

interface AvatarProps {
  src: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md' }) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'TF';

  if (failed || !src) {
    return (
      <div
        aria-hidden="true"
        className={`${SIZE_CLASSES[size]} flex shrink-0 items-center justify-center rounded-lg bg-[#6366F1]/12 font-semibold text-[#4F46E5] dark:bg-[#6366F1]/25 dark:text-indigo-300`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-lg border border-[#E2E8F0] object-cover dark:border-slate-800`}
    />
  );
};
