import { Button } from '@nextui-org/react';
import cx from 'classnames';
import React from 'react';

import { Icon } from '../Icon';
import styles from './FiltersPanel.module.scss';

interface Props {
  children: React.ReactNode;
  /** On small screens the filters are a drawer; on large ones a sidebar that is always there. */
  isMobile: boolean;
  isOpen: boolean;
  /** For example "Show 12 jobs". */
  applyLabel: string;
  onClear?: () => void;
  onClose: () => void;
}

export const FiltersPanel = ({ children, isMobile, isOpen, applyLabel, onClear, onClose }: Props) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const isDrawerOpen = isMobile && isOpen;

  React.useEffect(() => {
    if (!isDrawerOpen) {
      return undefined;
    }

    const opener = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    ref.current?.focus();
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      opener?.focus();
    };
  }, [isDrawerOpen, onClose]);

  return (
    <>
      {/* Escape and the close button do the same for keyboards. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      {isDrawerOpen && <div className={styles.background} onClick={onClose} />}
      <div
        ref={ref}
        tabIndex={-1}
        className={cx(styles.panel, { [styles.opened]: isOpen })}
        {...(isMobile && { role: 'dialog', 'aria-modal': true, 'aria-label': 'Filters' })}
      >
        <div className={styles.header}>
          <p className="text-lg font-semibold">Filters</p>
          <Button isIconOnly variant="light" radius="full" aria-label="Close filters" onClick={onClose}>
            <Icon icon="cross" />
          </Button>
        </div>
        <div className={styles.inner}>{children}</div>
        <div className={styles.footer}>
          {onClear && (
            <Button variant="light" color="secondary" onClick={onClear}>
              Clear all
            </Button>
          )}
          <Button color="secondary" className="flex-1" onClick={onClose}>
            {applyLabel}
          </Button>
        </div>
      </div>
    </>
  );
};
