import React from 'react';

import { EarnedToday } from './EarnedToday';
import { Overview } from './Overview';

export const DashboardOverview = React.forwardRef<HTMLDivElement>((_, ref) => {
  return (
    <div ref={ref} className="flex flex-col gap-5">
      <Overview />
      <EarnedToday />
    </div>
  );
});
