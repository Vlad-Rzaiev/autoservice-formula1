import type {
  AppointmentListItemDto,
  AppointmentsListPagination,
} from '@autoservice/contracts';
import AppointmentsTable from './appointments-table';
import AppointmentCard from './appointment-card';
import AppointmentsPagination from './appointments-pagination';

export interface AppointmentsListLabels {
  title: string;
  mechanic: string;
  car: string;
  client: string;
  duration: string;
  service: string;
  status: string;
  actions: string;
}
export interface AppointmentsPaginationLabels {
  showing: string;
  page: string;
  previous: string;
  next: string;
}

interface AppointmentsListContentProps {
  appointments: AppointmentListItemDto[];
  listLabels: AppointmentsListLabels;
  pagination: AppointmentsListPagination;
  paginationLabels: AppointmentsPaginationLabels;
  isFetching: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onPageChange: (page: number) => void;
}

export default function AppointmentsListContent({
  appointments,
  listLabels,
  pagination,
  paginationLabels,
  isFetching,
  onPrevious,
  onNext,
  onPageChange,
}: AppointmentsListContentProps) {
  return (
    <div className="space-y-4">
      <AppointmentsTable appointments={appointments} labels={listLabels} />

      <div className="space-y-3 min-[1003px]:hidden">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointment={appointment}
            labels={listLabels}
          />
        ))}
      </div>

      {pagination && pagination.totalItems > 0 && (
        <AppointmentsPagination
          pagination={pagination}
          labels={paginationLabels}
          isFetching={isFetching}
          onPrevious={onPrevious}
          onNext={onNext}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
