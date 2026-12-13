import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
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
import { formatPersonName } from '../lib/format-person-name';

interface AppointmentCardProps {
  appointment: AppointmentListItemDto;
  labels: AppointmentsListLabels;
}

const timeFormat = { hour: '2-digit', minute: '2-digit' } as const;
const dateFormat = { day: 'numeric', month: 'short', year: 'numeric' } as const;

export default function AppointmentCard({
  appointment,
  labels,
}: AppointmentCardProps) {
  const t = useTranslations('dashboard.home.recent-activity');
  const format = useFormatter();

  const locale = useLocale();
  const currentLocale: AppLocale = isAppLocale(locale) ? locale : defaultLocale;

  const statusKey = appointmentStatusSchema.options.find(
    (supportedStatus: AppointmentStatus) =>
      supportedStatus === appointment.status,
  );

  const start = new Date(appointment.scheduledStart);
  const end = new Date(appointment.scheduledEnd);
  const dateLabel = format.dateTime(start, dateFormat);
  const timeLabel = `${format.dateTime(start, timeFormat)} – ${format.dateTime(end, timeFormat)}`;

  const serviceTitle = appointment.service?.translations[currentLocale].title;
  const clientName =
    formatPersonName(appointment.client) || t('unknown-client');
  const mechanicName = formatPersonName(appointment.assignedMechanic);

  return (
    <Card className="relative transition-colors active:bg-muted/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <StatusBadge
            status={appointment.status}
            label={statusKey ? t(`status.${statusKey}`) : appointment.status}
          />

          <div className="text-right text-xs leading-tight text-muted-foreground">
            <p className="font-medium text-foreground">{dateLabel}</p>
            <p>{timeLabel}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="line-clamp-2">
              <Link
                href={routes.dashboard.appointments.detail(appointment._id)}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {appointment.title}
              </Link>
            </CardTitle>

            {serviceTitle && (
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {serviceTitle}
              </p>
            )}
          </div>

          <FontAwesomeIcon
            icon={faChevronRight}
            className="mt-1 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
        </div>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-3">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{labels.car}</dt>
            <dd className="mt-0.5 text-sm font-medium">
              <Link
                href={routes.dashboard.cars.detail(appointment.car._id)}
                className="relative z-10 -my-1 block truncate py-1 text-primary underline decoration-primary/40 underline-offset-4"
              >
                {appointment.car.brand} {appointment.car.model}
              </Link>
              {appointment.car.licensePlate && (
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {appointment.car.licensePlate}
                </span>
              )}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{labels.client}</dt>
            <dd className="mt-0.5 text-sm font-medium">
              <Link
                href={routes.dashboard.clients.detail(appointment.client._id)}
                className="relative z-10 -my-1 block truncate py-1 text-primary underline decoration-primary/40 underline-offset-4"
              >
                {clientName}
              </Link>
            </dd>
          </div>

          <div className="col-span-2 min-w-0">
            <dt className="text-xs text-muted-foreground">{labels.mechanic}</dt>
            <dd className="mt-0.5 truncate text-sm font-medium">
              {mechanicName || (
                <span className="font-normal text-muted-foreground">
                  {t('unassigned-mechanic')}
                </span>
              )}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
