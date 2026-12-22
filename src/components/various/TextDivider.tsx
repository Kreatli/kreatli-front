import React from 'react';

interface Props {
  children: React.ReactNode;
}

export const TextDivider = ({ children }: Props) => (
  <div className="flex items-center text-sm text-foreground-500 after:flex-1 after:content-[''] after:p-[0.5px] after:bg-foreground-200 after:m-2 before:flex-1 before:content-[''] before:p-[0.5px] before:bg-foreground-200 before:m-2">
    {children}
  </div>
);
