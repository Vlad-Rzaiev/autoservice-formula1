import {
  appointmentStatusSchema,
  type AppointmentStatus,
  type AppointmentListItemDto,
} from '@autoservice/contracts';
import type { AppointmentsListLabels } from './appointments-list-content';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { routes } from '@/config';
import { StatusBadge } from '@/components/common';
import { useTranslations } from 'next-intl';

interface AppointmentsTableProps {
  appointments: AppointmentListItemDto[];
  labels: AppointmentsListLabels;
}

export default function AppointmentsTable({
  appointments,
  labels,
}: AppointmentsTableProps) {
  const t = useTranslations('dashboard.home.recent-activity');

  return (
    <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block mt-6">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">{labels.title}</TableHead>
              <TableHead className="text-center">{labels.car}</TableHead>
              <TableHead className="text-center">{labels.client}</TableHead>
              <TableHead className="text-center">{labels.mechanic}</TableHead>
              <TableHead className="text-center">{labels.status}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {appointments.map((appointment) => {
              const statusKey = appointmentStatusSchema.options.find(
                (supportedStatus: AppointmentStatus) =>
                  supportedStatus === appointment.status,
              );

              return (
                <TableRow
                  key={appointment._id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <TableCell className="text-center">
                    <Link
                      href={routes.dashboard.appointments.detail(
                        appointment._id,
                      )}
                      className="underline hover:text-destructive focus:text-destructive"
                    >
                      {appointment.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link
                      href={routes.dashboard.cars.detail(appointment.car._id)}
                      className="underline hover:text-destructive focus:text-destructive"
                    >
                      {appointment.car.brand} {appointment.car.model}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link
                      href={routes.dashboard.clients.detail(
                        appointment.client._id,
                      )}
                      className="underline hover:text-destructive focus:text-destructive"
                    >
                      {appointment.client.firstName
                        ? appointment.client.firstName
                        : 'unknown'}{' '}
                      {appointment.client.lastName
                        ? appointment.client.lastName
                        : ''}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    {appointment.assignedMechanic
                      ? appointment.assignedMechanic
                      : 'Mechanic not assigned yet'}
                  </TableCell>
                  <TableCell className="text-center">
                    {
                      <StatusBadge
                        status={appointment.status}
                        label={
                          statusKey
                            ? t(`status.${statusKey}`)
                            : appointment.status
                        }
                      />
                    }
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
