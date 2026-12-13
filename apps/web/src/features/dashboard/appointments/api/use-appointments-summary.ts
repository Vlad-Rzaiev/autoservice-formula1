import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/providers';
import { appointmentsKeys } from './appointments.keys';
import { getAppointmentsSummary } from './get-appointments-summary';

export function useAppointmentsSummary() {
  const { user, accessToken } = useAuth();

  return useQuery({
    queryKey: appointmentsKeys.summary(user?.userId),
    queryFn: ({ signal }) => getAppointmentsSummary({ signal }),
    staleTime: 30_000,
    enabled: Boolean(user?.userId && accessToken),
    retry: false,
  });
}
