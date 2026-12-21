import React from 'react';

interface Props {
  children: React.ReactNode;
}

/**
 * Wrap form fields placed inside an AccordionItem with this. Without it, the accordion moves the first focus it sees
 * to the step header, so the first click on a field is lost and nothing the person types is entered.
 */
export const AccordionContent = ({ children }: Props) => (
  <div onFocus={(event) => event.stopPropagation()}>{children}</div>
);
