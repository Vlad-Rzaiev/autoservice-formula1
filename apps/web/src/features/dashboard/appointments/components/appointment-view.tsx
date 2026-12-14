import { defaultLocale, isAppLocale } from '@/i18n/locale-config';
import {
  appointmentStatusSchema,
  type AppointmentStatus,
  type AppLocale,
  type AppointmentDetailsDto,
} from '@autoservice/contracts';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { formatPersonName } from '../lib/format-person-name';
import { Container, Section } from '@/components/layout';
import { Link } from '@/i18n/navigation';
import { routes } from '@/config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { StatusBadge } from '@/components/common';
import InfoCard from './appointment-info-card';

const timeFormat = { hour: '2-digit', minute: '2-digit' } as const;
const dateFormat = { day: 'numeric', month: 'long', year: 'numeric' } as const;
const linkClass =
  'text-primary underline decoration-primary/40 underline-offset-4';

export default function AppointmentView({
  appointment,
}: {
  appointment: AppointmentDetailsDto;
}) {
  const t = useTranslations('dashboard.appointment');
  const tList = useTranslations('dashboard.appointments');
  const tStatus = useTranslations('dashboard.home.recent-activity');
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

  const clientName =
    formatPersonName(appointment.client) || tList('table.unknown-client');
  const mechanicName = formatPersonName(appointment.assignedMechanic);
  const serviceTitle = appointment.service?.translations[currentLocale].title;

  return (
    <Section className="mt-4">
      <Container>
        <Link
          href={routes.dashboard.appointments.list}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="size-3" aria-hidden />
          {t('back')}
        </Link>

        <div className="mt-4 flex flex-col gap-3 border-b border-border pb-6">
          <div>
            <StatusBadge
              status={appointment.status}
              label={
                statusKey ? tStatus(`status.${statusKey}`) : appointment.status
              }
            />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {appointment.title}
          </h1>

          <p className="text-muted-foreground">
            {dateLabel} · {timeLabel}
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InfoCard label={tList('table.client')}>
            <Link
              href={routes.dashboard.clients.detail(appointment.client._id)}
              className={linkClass}
            >
              {clientName}
            </Link>
            {appointment.client.phone && (
              <p>
                <a
                  href={`tel:${appointment.client.phone}`}
                  className={linkClass}
                >
                  {appointment.client.phone}
                </a>
              </p>
            )}
          </InfoCard>

          <InfoCard label={tList('table.car')}>
            <Link
              href={routes.dashboard.cars.detail(appointment.car._id)}
              className={linkClass}
            >
              {appointment.car.brand} {appointment.car.model}{' '}
              {appointment.car.year}
            </Link>
            {appointment.car.licensePlate && (
              <p className="text-sm text-muted-foreground">
                {appointment.car.licensePlate}
              </p>
            )}
          </InfoCard>

          <InfoCard label={tList('table.service')}>
            {serviceTitle ?? (
              <span className="text-muted-foreground">{t('no-service')}</span>
            )}
          </InfoCard>

          <InfoCard label={tList('table.mechanic')}>
            {mechanicName || (
              <span className="text-muted-foreground">
                {tStatus('unassigned-mechanic')}
              </span>
            )}
          </InfoCard>

          {appointment.description && (
            <div className="md:col-span-2">
              <InfoCard label={t('description')}>
                <p className="whitespace-pre-line">{appointment.description}</p>
              </InfoCard>
            </div>
          )}

          {appointment.notes && (
            <div className="md:col-span-2">
              <InfoCard label={t('notes')}>
                <p className="whitespace-pre-line">{appointment.notes}</p>
              </InfoCard>
            </div>
          )}

          {appointment.repairId && (
            <div className="md:col-span-2">
              <Link
                href={routes.dashboard.repairs.detail(appointment.repairId)}
                className={linkClass}
              >
                {t('open-repair')}
              </Link>
            </div>
          )}
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          {t('created')}:{' '}
          {format.dateTime(new Date(appointment.createdAt), dateFormat)}
          {' · '}
          {t('updated')}:{' '}
          {format.dateTime(new Date(appointment.updatedAt), dateFormat)}
        </p>
      </Container>
    </Section>
  );
}
