import React from 'react';

/**
 * Pressing "back" on another site can bring our page back exactly as it was left, without loading it again.
 * Use this to undo a state that assumed people were leaving, like a button that keeps loading.
 */
export const useOnPageRestore = (onRestore: () => void) => {
  React.useEffect(() => {
    const handlePageShow = ({ persisted }: PageTransitionEvent) => {
      if (persisted) {
        onRestore();
      }
    };

    window.addEventListener('pageshow', handlePageShow);

    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [onRestore]);
};
