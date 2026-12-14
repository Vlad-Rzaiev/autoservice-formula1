import z from 'zod';
import {
  appointmentDetailsDtoSchema,
  appointmentDtoSchema,
  appointmentListItemDtoSchema,
  appointmentsSummarySchema,
} from './appointment.schemas.js';
import { createApiResponseSchema } from '../common/api-response.schema.js';

export const appointmentsListPaginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalItems: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export type AppointmentsListPagination = z.infer<
  typeof appointmentsListPaginationSchema
>;

export const appointmentListResponseDataSchema = z.object({
  items: z.array(appointmentListItemDtoSchema),
  pagination: appointmentsListPaginationSchema,
});

export type AppointmentListResponseData = z.infer<
  typeof appointmentListResponseDataSchema
>;

export const appointmentsListResponseSchema = createApiResponseSchema(
  appointmentListResponseDataSchema,
);

export const appointmentResponseSchema =
  createApiResponseSchema(appointmentDtoSchema);

export const appointmentsSummaryResponseSchema = createApiResponseSchema(
  appointmentsSummarySchema,
);

export const appointmentDetailsResponseSchema = createApiResponseSchema(
  appointmentDetailsDtoSchema,
);
