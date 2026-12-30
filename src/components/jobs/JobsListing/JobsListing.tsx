import { sendGTMEvent } from '@next/third-parties/google';
import { Button, Input } from '@nextui-org/react';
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
import { getShortJobList, hasActivePromotion, pinPromotedJobs } from '../../../utils/promotedJobs';
import { ProOffer } from '../../pro/ProOffer';
import { ProfileUnverifiedTooltip } from '../../profile/Profile/ProfileUnverifiedTooltip';
import { EmptyState } from '../../various/EmptyState';
import { GuestActions } from '../../various/GuestActions';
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

const getEmptyStateProps = (isError: boolean, isFiltered: boolean, isCreator: boolean) => {
  if (isError) {
    return { title: "We couldn't load the jobs", text: 'Refresh the page to try again.' };
  }

  // Creators don't get the job alerts form below the list.
  if (isFiltered) {
    return {
      title: 'No open jobs match',
      text: isCreator ? 'Try fewer filters.' : 'Try fewer filters, or get an email when a new job is posted.',
    };
  }

  return {
    title: 'No open jobs right now',
    text: isCreator ? 'Yours could be the first.' : 'Get an email when a new job is posted.',
  };
};

export const JobsListing = ({ initialJobOffers }: Props) => {
  const { currentUser, currentUserId, isSignedIn, isLoading: isSessionLoading } = useSession();
  // The activation page adds "signin" to bring people back here; it isn't a filter.
  const { searchParamsAsObject: allSearchParams, setSearchParams } = useSearchParams<Api.GetParams['/job-offers']>();

  const searchParamsAsObject = React.useMemo(() => {
    const filters: typeof allSearchParams & { signin?: string } = { ...allSearchParams };

    delete filters.signin;

    return filters as typeof allSearchParams;
  }, [allSearchParams]);

  const [search, setSearch] = React.useState('');
  const [isFiltersOpen, setIsFilersOpen] = React.useState(false);

  const searchDebounced = useDebounce(search);

  const requestJobOffersQuery = {
    ...searchParamsAsObject,
    ...(searchDebounced && { search: searchDebounced }),
  };

  const { data, isError, isFetching, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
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
    const jobOffers = data?.pages.flatMap((page) => page.jobOffers) ?? [];

    return isSignedIn ? pinPromotedJobs(jobOffers) : getShortJobList(jobOffers);
  }, [data?.pages, isSignedIn]);
  const hasPromotedJobs = cards.some(hasActivePromotion);
  const jobsCount = data?.pages[0]?.jobOffersCount ?? 0;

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

  const emptyStateProps = getEmptyStateProps(isError, Object.keys(requestJobOffersQuery).length > 0, isCreator);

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
            <p className="text-foreground-500">
              {hasPromotedJobs ? 'These are some of them.' : 'These are the newest ones.'} Sign up free to see every open
              job and apply.
            </p>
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
              <ProfileUnverifiedTooltip isAllowed={canPostJobs(currentUser)}>
                <Button
                  as={NextLink}
                  isIconOnly={isMobile}
                  isDisabled={!canPostJobs(currentUser)}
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
        {isSignedIn && <ProOffer placement="jobs" className="mb-6" />}
        {shouldShowEmptyState ? (
          // EmptyState fills its parent, so without a box of its own it pushes what follows over the footer.
          <div>
            <EmptyState {...emptyStateProps} />
          </div>
        ) : (
          <LazyList isLoading={isFetchingNextPage} hasMore={isSignedIn && hasNextPage} onLoadMore={fetchNextPage}>
            {hasPromotedJobs && (
              <p className="mb-3 text-sm text-foreground-500">Promoted jobs paid to be shown first.</p>
            )}
            <div className={styles.cards}>
              {cards.map((card) => (
                <JobCard key={card._id} jobOffer={card} />
              ))}
              {(isLoading || isFetchingNextPage) && <JobsListingSkeleton />}
            </div>
          </LazyList>
        )}
        {!isSignedIn && !isSessionLoading && (
          <div className="mt-6">
            <GuestActions
              label={jobsCount > cards.length ? `Sign up free to see all ${jobsCount} jobs` : 'Sign up free to apply'}
              accountType="professional"
              returnTo="/jobs"
            />
          </div>
        )}
        {!isSignedIn && !isSessionLoading && <ProOffer placement="jobs" className="mt-6" />}
        {!isCreator && !isSessionLoading && (
          <div className="mt-6">
            <JobAlertForm email={currentUser?.email} />
          </div>
        )}
      </div>
    </div>
  );
};
