import {
  appointmentDetailsResponseSchema,
  type AppointmentDetailsDto,
} from '@autoservice/contracts';
import { apiClient } from '@/lib';

export async function getAppointmentById(
  appointmentId: string,
): Promise<AppointmentDetailsDto> {
  const response = await apiClient.get<unknown>(
    `/appointments/${appointmentId}`,
  );

  return appointmentDetailsResponseSchema.parse(response.data).data;
}
