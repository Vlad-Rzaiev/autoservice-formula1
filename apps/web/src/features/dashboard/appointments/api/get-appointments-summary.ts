import {
  appointmentsSummaryResponseSchema,
  type AppointmentSummary,
} from '@autoservice/contracts';
import { apiClient } from '@/lib';

export async function getAppointmentsSummary({
  signal,
}: {
  signal?: AbortSignal;
}): Promise<AppointmentSummary> {
  const response = await apiClient.get<unknown>('/appointments/summary', {
    signal,
  });

  return appointmentsSummaryResponseSchema.parse(response.data).data;
}
