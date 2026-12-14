'use client';

import { useTranslations } from 'next-intl';
import { faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons';

import { useAuth } from '@/providers';
import { QueryState } from '@/components/states';
import { ListSkeleton } from '@/components/common';
import { useAppointment } from '../api/use-appointments';
import AppointmentView from './appointment-view';

interface AppointmentDetailsProps {
  appointmentId: string;
}

export default function AppointmentDetails({
  appointmentId,
}: AppointmentDetailsProps) {
  const t = useTranslations('dashboard.appointment');
  const { user } = useAuth();

  const {
    data: appointment,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAppointment(appointmentId, user?.userId);

  return (
    <QueryState
      isPending={isPending}
      isError={isError}
      isEmpty={!appointment}
      loadingMessage={t('loading-state.loading-title')}
      loadingDescription={t('loading-state.loading-description')}
      loadingContent={
        <ListSkeleton loadingLabel={t('loading-state.loading-title')} />
      }
      errorMessage={t('loading-state.error-title')}
      errorDescription={t('loading-state.error-description')}
      retryLabel={t('loading-state.retry')}
      isRetrying={isFetching}
      onRetry={() => void refetch()}
      emptyMessage={t('loading-state.empty-title')}
      emptyDescription={t('loading-state.empty-description')}
      emptyIcon={faScrewdriverWrench}
    >
      {appointment && <AppointmentView appointment={appointment} />}
    </QueryState>
  );
}
