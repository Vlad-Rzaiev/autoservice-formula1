import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { useLocale, useTranslations } from 'next-intl';
import { defaultLocale, isAppLocale } from '@/i18n/locale-config';
import { Link } from '@/i18n/navigation';
import type { AppointmentsListLabels } from '../../config/appointments-list.types';
import {
  appointmentStatusSchema,
  type AppointmentStatus,
  type AppLocale,
  type AppointmentListItemDto,
} from '@autoservice/contracts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { routes } from '@/config';
import { StatusBadge } from '@/components/common';

interface AppointmentCardProps {
  appointment: AppointmentListItemDto;
  labels: AppointmentsListLabels;
}

export default function AppointmentCard({
  appointment,
  labels,
}: AppointmentCardProps) {
  const t = useTranslations('dashboard.home.recent-activity');

  const locale = useLocale();
  const currentLocale: AppLocale = isAppLocale(locale) ? locale : defaultLocale;

  const statusKey = appointmentStatusSchema.options.find(
    (supportedStatus: AppointmentStatus) =>
      supportedStatus === appointment.status,
  );

  return (
    <Card className="px-4 transition-colors active:bg-muted/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <StatusBadge
        status={appointment.status}
        label={statusKey ? t(`status.${statusKey}`) : appointment.status}
      />

      <CardHeader className="rounded-xl border border-border py-2">
        <div className="relative flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-start justify-between gap-3">
              <Link
                href={routes.dashboard.appointments.detail(appointment._id)}
                className="text-primary underline decoration-primary/40 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none"
              >
                {appointment.title}
              </Link>
            </CardTitle>

            <p>{appointment.service.translations[currentLocale].title}</p>
          </div>

          <FontAwesomeIcon
            icon={faChevronRight}
            className="mt-1 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
        </div>
      </CardHeader>

      <CardContent className="flex flex-wrap gap-4 p-0">
        <div className="relative flex flex-row gap-3 items-center rounded-xl border border-border p-2">
          <div>
            <p>{labels.car}</p>
            <Link
              href={routes.dashboard.cars.detail(appointment.car._id)}
              className="text-primary underline decoration-primary/40 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none"
            >
              {appointment.car.brand} {appointment.car.model}
            </Link>
          </div>

          <FontAwesomeIcon
            icon={faChevronRight}
            className="mt-1 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
        </div>

        <div className="relative flex flex-row gap-3 items-center rounded-xl border border-border p-2">
          <div>
            <p>{labels.client}</p>
            <Link
              href={routes.dashboard.clients.detail(appointment.client._id)}
              className="text-primary underline decoration-primary/40 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none"
            >
              {appointment.client.firstName} {appointment.client.lastName}
            </Link>
          </div>

          <FontAwesomeIcon
            icon={faChevronRight}
            className="mt-1 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
        </div>

        <div className="rounded-xl border border-border p-2">
          <p>{labels.mechanic}</p>
          <p>
            {appointment.assignedMechanic
              ? appointment.assignedMechanic
              : 'Mechanic not assigned yet'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
