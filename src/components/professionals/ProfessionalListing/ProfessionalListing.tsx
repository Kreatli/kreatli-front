/* eslint-disable no-confusing-arrow */
import { Button, Input } from '@nextui-org/react';
import { useInfiniteQuery } from '@tanstack/react-query';
import React from 'react';

import { useBodyScroll } from '../../../hooks/useBodyScroll';
import { useBreakpointValue } from '../../../hooks/useBreakpointValue';
import { useDebounce } from '../../../hooks/useDebounce';
import { useSearchParams } from '../../../hooks/useSearchParams';
import { useSession } from '../../../hooks/useSession';
import { requestPublicProfessionals } from '../../../services/public';
import { requestProfessionals } from '../../../services/users';
import { Api } from '../../../typings/api';
import { Public } from '../../../typings/public';
import { User } from '../../../typings/user';
import { EmptyState } from '../../various/EmptyState';
import { Icon } from '../../various/Icon';
import { LazyList } from '../../various/LazyList';
import styles from './ProfessionalListing.module.scss';
import { ProfessionalListingCards } from './ProfessionalListingCards';
import { ProfessionalListingFilters } from './ProfessionalListingFilters';
import { ProfessionalListingSkeleton } from './ProfessionalListingSkeleton';

const LIMIT = 12;

interface Props {
  /** First page of public profiles, rendered on the server for visitors and search engines. */
  initialProfessionals?: Public.Professionals | null;
}

interface ProfessionalsPage {
  professionals: (User.Professional | Public.Professional)[];
  professionalsCount: number;
}

export const ProfessionalListing = ({ initialProfessionals }: Props) => {
  const { isSignedIn, isLoading: isSessionLoading } = useSession();
  const { searchParamsAsObject, setSearchParams } = useSearchParams<Api.GetParams['/professionals']>();

  const [search, setSearch] = React.useState('');
  const [isFiltersOpen, setIsFilersOpen] = React.useState(false);

  const searchDebounced = useDebounce(search);

  const requestProfessionalsQuery = {
    ...searchParamsAsObject,
    ...(searchDebounced && { search: searchDebounced }),
  };

  const { data, isFetching, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
    initialPageParam: 1,
    enabled: !isSessionLoading,
    queryKey: ['professionals', requestProfessionalsQuery, { isSignedIn }],
    queryFn: ({ pageParam }): Promise<ProfessionalsPage> => {
      const params = { ...requestProfessionalsQuery, offset: (pageParam - 1) * LIMIT };

      return isSignedIn ? requestProfessionals(params) : requestPublicProfessionals(params);
    },
    initialData:
      initialProfessionals && !isSignedIn && Object.keys(requestProfessionalsQuery).length === 0
        ? { pages: [initialProfessionals], pageParams: [1] }
        : undefined,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.professionalsCount > allPages.length * LIMIT ? allPages.length + 1 : undefined,
  });

  const cards = React.useMemo(() => {
    return data?.pages.flatMap((page) => page.professionals) ?? [];
  }, [data?.pages]);

  const { setIsScrollDisabled } = useBodyScroll();
  const isMobile = useBreakpointValue({ LG: false }, true);

  React.useEffect(
    () => () => {
      setIsScrollDisabled(false);
    },
    [setIsScrollDisabled],
  );

  const handleFiltersChange = (filters: Api.GetParams['/professionals']) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearchParams(filters);
  };

  const handleOpenFilters = () => {
    setIsFilersOpen(true);
    setIsScrollDisabled(true);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearch(event.target.value);
  };

  const handleClear = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearch('');
  };

  const handleCloseFilters = React.useCallback(() => {
    setIsFilersOpen(false);
    setIsScrollDisabled(false);
  }, [setIsScrollDisabled]);

  React.useEffect(() => {
    if (!isMobile) {
      handleCloseFilters();
    }
  }, [handleCloseFilters, isMobile]);

  const shouldShowEmptyState = !isSessionLoading && !isFetching && !cards.length;

  return (
    <div className={styles.wrapper}>
      <ProfessionalListingFilters
        count={data?.pages[0]?.professionalsCount}
        isMobile={isMobile}
        isOpen={isFiltersOpen}
        filters={searchParamsAsObject}
        onClose={handleCloseFilters}
        onChange={handleFiltersChange}
      />
      <div className={styles.cardsWrapper}>
        <div className="mb-6">
          <h1 className="text-3xl font-semibold mb-2">Browse clippers and editors</h1>
          {!isSignedIn && (
            <p className="text-foreground-500">
              See skills and experience without an account. Sign up free to message someone.
            </p>
          )}
        </div>
        {/* The public API has no text search, so visitors filter by skill, level and location. */}
        {(isSignedIn || isMobile) && (
          <div className="flex gap-6 mb-6">
            <div className="flex-1">
              {isSignedIn && (
                <Input
                  value={search}
                  startContent={<Icon icon="search" size={20} />}
                  aria-label="Search"
                  fullWidth
                  isClearable
                  labelPlacement="outside"
                  placeholder="Search clippers"
                  onClear={handleClear}
                  onChange={handleSearchChange}
                />
              )}
            </div>
            {isMobile && (
              <Button
                isIconOnly
                radius="full"
                variant="flat"
                color="secondary"
                className="lg:hidden"
                aria-label="Filters"
                onClick={handleOpenFilters}
              >
                <Icon icon="filter" />
              </Button>
            )}
          </div>
        )}
        {cards.some(({ isPro }) => isPro) && (
          <p className="mb-4 text-sm text-foreground-500">
            Clippers marked &quot;Pro&quot; pay for Clipper Pro. It is not a recommendation from Kreatli.
          </p>
        )}
        {shouldShowEmptyState ? (
          <EmptyState
            title="No clippers match"
            text="Try fewer filters or a different search."
          />
        ) : (
          <LazyList isLoading={isFetchingNextPage} hasMore={hasNextPage} onLoadMore={fetchNextPage}>
            <div className={styles.cards}>
              <ProfessionalListingCards cards={cards} />
              {(isLoading || isFetchingNextPage) && <ProfessionalListingSkeleton />}
            </div>
          </LazyList>
        )}
      </div>
    </div>
  );
};
