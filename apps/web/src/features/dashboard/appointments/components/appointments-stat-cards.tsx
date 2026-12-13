'use client';

import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarCheck,
  faCircleCheck,
  faHourglassHalf,
  faScrewdriverWrench,
} from '@fortawesome/free-solid-svg-icons';
import type { AppointmentStatus } from '@autoservice/contracts';
import { CardGrid } from '@/components/common';
import { Card, CardContent } from '@/components/ui';
import { useAppointmentsSummary } from '../api/use-appointments-summary';
import { cn } from '@/lib';

interface AppointmentsStatCardsProps {
  activeStatus?: AppointmentStatus;
  onStatusChange: (status: AppointmentStatus | undefined) => void;
}

const cards = [
  { key: 'pending', status: 'pending', icon: faHourglassHalf },
  { key: 'confirmed', status: 'confirmed', icon: faCalendarCheck },
  { key: 'inProgress', status: 'in_progress', icon: faScrewdriverWrench },
  { key: 'completed', status: 'completed', icon: faCircleCheck },
] as const;

export default function AppointmentsStatCards({
  activeStatus,
  onStatusChange,
}: AppointmentsStatCardsProps) {
  const t = useTranslations('dashboard.appointments.stats');
  const { data } = useAppointmentsSummary();

  return (
    <CardGrid columns="four">
      {cards.map(({ key, status, icon }) => {
        const isActive = activeStatus === status;

        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onStatusChange(isActive ? undefined : status)}
            className="group rounded-xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card
              className={cn(
                'h-full transition-colors group-active:bg-muted/60',
                isActive && 'bg-primary/5 ring-2 ring-primary',
              )}
            >
              <CardContent className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <FontAwesomeIcon icon={icon} className="size-4" aria-hidden />
                </span>

                <div className="min-w-0">
                  <p className="text-2xl leading-none font-bold">
                    {data ? data[key] : '–'}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {t(key)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </button>
        );
      })}
    </CardGrid>
  );
}
