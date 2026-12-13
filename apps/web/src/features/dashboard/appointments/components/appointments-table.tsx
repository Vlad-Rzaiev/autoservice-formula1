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
import { useFormatter, useTranslations } from 'next-intl';
import { formatPersonName } from '../lib/format-person-name';

interface AppointmentsTableProps {
  appointments: AppointmentListItemDto[];
  labels: AppointmentsListLabels;
}

const timeFormat = { hour: '2-digit', minute: '2-digit' } as const;
const dateFormat = { day: 'numeric', month: 'short', year: 'numeric' } as const;

export default function AppointmentsTable({
  appointments,
  labels,
}: AppointmentsTableProps) {
  const t = useTranslations('dashboard.home.recent-activity');
  const format = useFormatter();

  return (
    <div className="mt-6 hidden overflow-hidden rounded-xl border border-border bg-card min-[1003px]:block">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">{labels.title}</TableHead>
              <TableHead className="text-center">{labels.car}</TableHead>
              <TableHead className="text-center">{labels.client}</TableHead>
              <TableHead className="text-center">{labels.mechanic}</TableHead>
              <TableHead className="text-center">{labels.duration}</TableHead>
              <TableHead className="text-center">{labels.status}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {appointments.map((appointment) => {
              const statusKey = appointmentStatusSchema.options.find(
                (supportedStatus: AppointmentStatus) =>
                  supportedStatus === appointment.status,
              );

              const start = new Date(appointment.scheduledStart);
              const end = new Date(appointment.scheduledEnd);
              const dateLabel = format.dateTime(start, dateFormat);
              const timeLabel = `${format.dateTime(start, timeFormat)} – ${format.dateTime(end, timeFormat)}`;

              const clientName =
                formatPersonName(appointment.client) || t('unknown-client');
              const mechanicName = formatPersonName(
                appointment.assignedMechanic,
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
                    {appointment.car.licensePlate && (
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {appointment.car.licensePlate}
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    <Link
                      href={routes.dashboard.clients.detail(
                        appointment.client._id,
                      )}
                      className="underline hover:text-destructive focus:text-destructive"
                    >
                      {clientName}
                    </Link>
                  </TableCell>

                  <TableCell className="text-center">
                    {mechanicName || (
                      <span className="text-muted-foreground">
                        {t('unassigned-mechanic')}
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="text-center whitespace-nowrap">
                    <p className="font-medium">{dateLabel}</p>
                    <p className="text-xs text-muted-foreground">{timeLabel}</p>
                  </TableCell>

                  <TableCell className="text-center">
                    <StatusBadge
                      status={appointment.status}
                      label={
                        statusKey
                          ? t(`status.${statusKey}`)
                          : appointment.status
                      }
                    />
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
