'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  faMagnifyingGlass,
  faScrewdriverWrench,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/providers';
import { useAppointments } from '../api/use-appointments';
import type {
  AppointmentsListQuery,
  AppointmentStatus,
} from '@autoservice/contracts';
import { Container, Section } from '@/components/layout';
import { QueryState } from '@/components/states';
import { ListSkeleton } from '@/components/common';
import AppointmentsStatCards from './appointments-stat-cards';
import AppointmentsSearch from './appointments-search';
import AppointmentsListContent from './appointments-list-content';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

export default function AppointmentsContainer() {
  const t = useTranslations('dashboard.appointments');
  const { user } = useAuth();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AppointmentStatus | undefined>();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const query: AppointmentsListQuery = {
    page,
    limit: PAGE_SIZE,
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
  };

  const { data, isPending, isError, isFetching, refetch } = useAppointments(
    query,
    user?.userId,
  );

  const appointments = data?.items ?? [];
  const pagination = data?.pagination;
  const totalItems = pagination?.totalItems ?? 0;

  const from =
    pagination && totalItems > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0;
  const to = pagination
    ? Math.min(pagination.page * pagination.limit, totalItems)
    : 0;

  const listLabels = {
    title: t('table.title'),
    mechanic: t('table.mechanic'),
    car: t('table.car'),
    client: t('table.client'),
    duration: t('table.duration'),
    service: t('table.service'),
    status: t('table.status'),
    actions: t('table.actions'),
  };
  const paginationLabels = {
    showing: t('pagination.showing', {
      from,
      to,
      total: totalItems,
    }),
    page: t('pagination.page', {
      page: pagination?.page ?? page,
      totalPages: pagination?.totalPages ?? 0,
    }),
    previous: t('pagination.previous'),
    next: t('pagination.next'),
  };

  const handleStatusChange = (nextStatus: AppointmentStatus | undefined) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const hasFilters = Boolean(search || status);

  return (
    <Section className="mt-4">
      <Container>
        <div className="flex flex-col gap-5">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('title')}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {t('description')}
            </p>
          </div>

          <AppointmentsStatCards
            activeStatus={status}
            onStatusChange={handleStatusChange}
          />

          <AppointmentsSearch
            value={searchInput}
            placeholder={t('search-placeholder')}
            onChange={setSearchInput}
          />
        </div>

        <QueryState
          isPending={isPending}
          isError={isError}
          isEmpty={Boolean(appointments && appointments.length === 0)}
          loadingMessage={t('loading-title')}
          loadingDescription={t('loading-description')}
          loadingContent={<ListSkeleton loadingLabel={t('loading-title')} />}
          errorMessage={t('error-title')}
          errorDescription={t('error-description')}
          retryLabel={t('retry')}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
          emptyMessage={hasFilters ? t('no-results-title') : t('empty-title')}
          emptyDescription={
            hasFilters ? t('no-results-description') : t('empty-description')
          }
          emptyIcon={hasFilters ? faMagnifyingGlass : faScrewdriverWrench}
        >
          {data && data.items.length > 0 && (
            <AppointmentsListContent
              appointments={appointments}
              listLabels={listLabels}
              pagination={pagination}
              paginationLabels={paginationLabels}
              isFetching={isFetching}
              onPrevious={() => setPage((current) => Math.max(1, current - 1))}
              onNext={() => setPage((current) => current + 1)}
              onPageChange={setPage}
            />
          )}
        </QueryState>
      </Container>
    </Section>
  );
}
