import { sendGTMEvent } from '@next/third-parties/google';
import { Button, Input, Tooltip } from '@nextui-org/react';
import { useInfiniteQuery } from '@tanstack/react-query';
import NextLink from 'next/link';
import React from 'react';

import { useBodyScroll } from '../../../hooks/useBodyScroll';
import { useBreakpointValue } from '../../../hooks/useBreakpointValue';
import { useDebounce } from '../../../hooks/useDebounce';
import { useSearchParams } from '../../../hooks/useSearchParams';
import { useSession } from '../../../hooks/useSession';
import { requestJobOffers } from '../../../services/job';
import { requestPublicJobOffers } from '../../../services/public';
import { Api } from '../../../typings/api';
import { Job } from '../../../typings/job';
import { Public } from '../../../typings/public';
import { canPostJobs } from '../../../utils/canPostJobs';
import { ProfileUnverifiedTooltip } from '../../profile/Profile/ProfileUnverifiedTooltip';
import { EmptyState } from '../../various/EmptyState';
import { Icon } from '../../various/Icon';
import { LazyList } from '../../various/LazyList';
import { JobAlertForm } from '../JobAlertForm';
import { JobCard } from '../JobCard';
import styles from './JobsListing.module.scss';
import { JobsListingFilters } from './JobsListingFilters';
import { JobsListingSkeleton } from './JobsListingSkeleton';

const LIMIT = 10;

interface Props {
  /** First page of public jobs, rendered on the server for visitors and search engines. */
  initialJobOffers?: Public.JobOffers | null;
}

interface JobOffersPage {
  jobOffers: (Job.Offer | Public.JobOffer)[];
  jobOffersCount: number;
}

export const JobsListing = ({ initialJobOffers }: Props) => {
  const { currentUser, currentUserId, isSignedIn, isLoading: isSessionLoading } = useSession();
  const { searchParamsAsObject, setSearchParams } = useSearchParams<Api.GetParams['/job-offers']>();

  const [search, setSearch] = React.useState('');
  const [isFiltersOpen, setIsFilersOpen] = React.useState(false);

  const searchDebounced = useDebounce(search);

  const requestJobOffersQuery = {
    ...searchParamsAsObject,
    ...(searchDebounced && { search: searchDebounced }),
  };

  const { data, isFetching, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
    initialPageParam: 1,
    enabled: !isSessionLoading,
    queryKey: ['job-offers', requestJobOffersQuery, { isSignedIn }],
    queryFn: ({ pageParam }): Promise<JobOffersPage> => {
      const params = { ...requestJobOffersQuery, offset: (pageParam - 1) * LIMIT };

      return isSignedIn ? requestJobOffers(params) : requestPublicJobOffers(params);
    },
    initialData:
      initialJobOffers && !isSignedIn && Object.keys(requestJobOffersQuery).length === 0
        ? { pages: [initialJobOffers], pageParams: [1] }
        : undefined,
    getNextPageParam: (lastPage, allPages) =>
      (lastPage.jobOffersCount > allPages.length * LIMIT ? allPages.length + 1 : undefined), // prettier-ignore
  });

  const cards = React.useMemo(() => {
    return data?.pages.flatMap((page) => page.jobOffers) ?? [];
  }, [data?.pages]);

  const { setIsScrollDisabled } = useBodyScroll();
  const isCreator = currentUser?.role === 'creator';
  const isMobile = useBreakpointValue({ LG: false }, true);

  React.useEffect(
    () => () => {
      setIsScrollDisabled(false);
    },
    [setIsScrollDisabled],
  );

  const handleFiltersChange = (filters: Api.GetParams['/job-offers']) => {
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

  const handleSearchClear = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearch('');
  };

  const handleCloseFilters = React.useCallback(() => {
    setIsFilersOpen(false);
    setIsScrollDisabled(false);
  }, [setIsScrollDisabled]);

  const onCreateJobPostingClicked = () => {
    sendGTMEvent({
      event: 'create-job-posting-clicked',
      userId: currentUserId,
    });
  };

  React.useEffect(() => {
    if (!isMobile) {
      handleCloseFilters();
    }
  }, [handleCloseFilters, isMobile]);

  const shouldShowEmptyState = !isSessionLoading && !isFetching && !cards.length;

  const isExceededLimits = currentUser?.role === 'creator' && currentUser?.exceededLimits.jobOffers;

  return (
    <div className={styles.wrapper}>
      <JobsListingFilters
        count={data?.pages[0]?.jobOffersCount}
        isMobile={isMobile}
        isOpen={isFiltersOpen}
        filters={searchParamsAsObject}
        onClose={handleCloseFilters}
        onChange={handleFiltersChange}
      />
      <div className={styles.cardsWrapper}>
        <div className="mb-6">
          <h1 className="text-3xl font-semibold mb-2">Open jobs from creators</h1>
          {!currentUser && (
            <p className="text-foreground-500">Browse without an account. Sign up free when you want to apply.</p>
          )}
        </div>
        <div className="flex gap-4 mb-6">
          <Input
            value={search}
            startContent={<Icon icon="search" size={20} />}
            aria-label="Search"
            fullWidth
            isClearable
            placeholder="Search jobs"
            labelPlacement="outside"
            onChange={handleSearchChange}
            onClear={handleSearchClear}
          />
          {isCreator && (
            <div className="flex-initial">
              <Tooltip
                isDisabled={!isExceededLimits}
                content="You've reached your job limit. Get to the next tier to increase the limit"
              >
                <div>
                  <ProfileUnverifiedTooltip isAllowed={canPostJobs(currentUser)}>
                    <Button
                      as={NextLink}
                      isIconOnly={isMobile}
                      isDisabled={isExceededLimits || !canPostJobs(currentUser)}
                      href="/jobs/create"
                      color="secondary"
                      radius="full"
                      startContent={<Icon icon="plus" size={18} />}
                      aria-label="Post a job"
                      onClick={onCreateJobPostingClicked}
                    >
                      {!isMobile ? 'Post a job' : null}
                    </Button>
                  </ProfileUnverifiedTooltip>
                </div>
              </Tooltip>
            </div>
          )}
          {isMobile && (
            <div className="flex-initial lg:hidden">
              <Button
                isIconOnly
                radius="full"
                variant="flat"
                color="secondary"
                aria-label="Filters"
                onClick={handleOpenFilters}
              >
                <Icon icon="filter" />
              </Button>
            </div>
          )}
        </div>
        {shouldShowEmptyState ? (
          <EmptyState
            title="No open jobs match"
            text="Try fewer filters, or get an email when a new job is posted."
          />
        ) : (
          <LazyList isLoading={isFetchingNextPage} hasMore={hasNextPage} onLoadMore={fetchNextPage}>
            <div className={styles.cards}>
              {cards.map((card) => (
                <JobCard key={card._id} jobOffer={card} />
              ))}
              {(isLoading || isFetchingNextPage) && <JobsListingSkeleton />}
            </div>
          </LazyList>
        )}
        {!isCreator && !isSessionLoading && (
          <div className="mt-6">
            <JobAlertForm email={currentUser?.email} />
          </div>
        )}
      </div>
    </div>
  );
};
