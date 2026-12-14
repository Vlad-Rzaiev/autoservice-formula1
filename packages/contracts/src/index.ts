export type {
  ApiResponse,
  ApiSuccess,
  ApiSuccessWithoutData,
} from './common/api-response.js';

export { isSupportedLocale, supportedLocales } from './common/locale.js';

export type { AppLocale, ServiceLocale } from './common/locale.js';

export { serviceCategories } from './services/service.constants.js';

export type { ServiceCategory } from './services/service.constants.js';

export type {
  ServiceDto,
  ServiceTranslationDto,
} from './services/service.dto.js';

export type {
  ServiceResponse,
  ServicesResponse,
} from './services/service.responses.js';

export {
  serviceResponseSchema,
  servicesResponseSchema,
} from './services/service-response.schemas.js';

export { apiErrorSchema, type ApiError } from './common/api-error.schema.js';

export {
  createServiceSchema,
  type CreateServiceInput,
} from './services/service.schemas.js';

export { iconKeys, type IconKey } from './lib/constants.js';

export type {
  CompletedWorkDto,
  CompletedWorkTranslationDto,
} from './completed-works/completed-works.dto.js';

export {
  completedWorksCategories,
  completedWorksCategoriesSlug,
  type CompletedWorksCategory,
  type CompletedWorksCategorySlug,
} from './completed-works/completed-works.constants.js';

export {
  completedWorkDtoSchema,
  createCompletedWorkSchema,
  getCompletedWorkByIdParamsSchema,
  type CreateCompletedWorkInput,
} from './completed-works/completed-works.schemas.js';

export type {
  CompletedWorksResponse,
  CompletedWorkResponse,
} from './completed-works/completed-works.responses.js';

export {
  completedWorksResponseSchema,
  completedWorkResponseSchema,
} from './completed-works/completed-works-response.schemas.js';

export type {
  MechanicNameDto,
  MechanicTranslationDto,
  MechanicCertificateDto,
  MechanicDto,
} from './mechanics/mechanic.dto.js';

export {
  mechanicDtoSchema,
  createMechanicSchema,
  getMechanicByIdSchema,
  type CreateMechanicInput,
} from './mechanics/mechanic.schemas.js';

export {
  mechanicsResponseSchema,
  mechanicResponseSchema,
} from './mechanics/mechanic-response.schemas.js';

export type {
  MechanicsResponse,
  MechanicResponse,
} from './mechanics/mechanic.responses.js';

export type {
  SpecializationDto,
  SpecializationTranslationDto,
} from './specializations/specialization.dto.js';

export {
  specializationDtoSchema,
  getSpecializationByIdSchema,
} from './specializations/specialization.schemas.js';

export {
  specializationsResponseSchema,
  specializationResponseSchema,
} from './specializations/specialization-response.schemas.js';

export type {
  SpecializationsResponse,
  SpecializationResponse,
} from './specializations/specialization.responses.js';

export type {
  WorkDirectionTranslationDto,
  WorkDirectionDto,
} from './work-directions/work-direction.dto.js';

export {
  workDirectionTranslationDtoSchema,
  workDirectionDtoSchema,
  getWorkDirectionByIdSchema,
} from './work-directions/work-direction.schemas.js';

export type {
  WorkDirectionsResponse,
  WorkDirectionResponse,
} from './work-directions/work-direction.responses.js';

export type {
  workDirectionsResponseSchema,
  workDirectionResponseSchema,
} from './work-directions/work-direction-response.schemas.js';

export {
  apiErrorCodes,
  apiErrorCodeSchema,
  type ApiErrorCode,
} from './common/api-error-codes.js';

export {
  userRoleSchema,
  userGenderSchema,
  phoneSchema,
  userDtoSchema,
} from './auth/user.schemas.js';

export type { UserPhone, User } from './auth/user.schemas.js';

export {
  registerRequestSchema,
  loginRequestSchema,
  passwordSchema,
  resetEmailRequestSchema,
  resetPasswordRequestSchema,
  resendVerificationEmailRequestSchema,
} from './auth/auth.schemas.js';

export type {
  RegisterRequest,
  LoginRequest,
  ResetEmailRequest,
  ResetPasswordRequest,
  ResendVerificationEmailRequest,
} from './auth/auth.schemas.js';

export { userGenderVariants, userRole } from './auth/user.constants.js';

export type { UserGenderVariants, UserRole } from './auth/user.constants.js';

export type { RegisterDto } from './auth/register.dto.js';
export type { LoginDto } from './auth/login.dto.js';

export { userResponseSchema } from './auth/user-response.schemas.js';
export type { UserResponse } from './auth/user.response.js';

export type { UserDto } from './auth/user.dto.js';
export type { AuthDto } from './auth/auth.dto.js';

export {
  clientDtoSchema,
  clientListQuerySchema,
  clientListPaginationSchema,
  clientListStatsSchema,
  clientListResponseDataSchema,
} from './clients/client.schemas.js';

export type {
  ClientDto,
  ClientListQuery,
  ClientListPagination,
  ClientListStats,
  ClientListResponseData,
} from './clients/client.schemas.js';

export {
  clientListResponseSchema,
  clientResponseSchema,
} from './clients/client-response.schemas.js';
export type {
  ClientListResponse,
  ClientResponse,
} from './clients/client.responses.js';

export {
  bodyTypeSchema,
  fuelTypeSchema,
  transmissionSchema,
  carDtoSchema,
  carsListQuerySchema,
  carListPaginationSchema,
  carListResponseDataSchema,
  createCarSchema,
  updateCarSchema,
} from './cars/car.schemas.js';

export type {
  CarDto,
  BodyType,
  FuelType,
  Transmission,
  CarsListQuery,
  CarListPagination,
  CarListResponseData,
  CreateCarInput,
  UpdateCarInput,
} from './cars/car.schemas.js';

export {
  carsListResponseSchema,
  carResponseSchema,
} from './cars/car-response.schemas.js';

export type { CarsListResponse, CarResponse } from './cars/car.responses.js';

export { mongoObjectIdSchema } from './common/mongo.schemas.js';

export {
  repairStatusSchema,
  repairPhotosSchema,
  repairDtoSchema,
  createRepairSchema,
  updateRepairSchema,
  repairsListQuerySchema,
  repairApprovalSchema,
  approveRepairSchema,
  repairListItemDtoSchema,
  clientRepairHistoryQuerySchema,
} from './repairs/repair.schemas.js';

export type {
  RepairStatus,
  RepairPhotosDto,
  RepairDto,
  CreateRepairInput,
  UpdateRepairInput,
  RepairsListQuery,
  RepairApprovalDto,
  ApproveRepairInput,
  RepairListItemDto,
  ClientRepairHistoryQuery,
} from './repairs/repair.schemas.js';

export {
  repairItemTypeSchema,
  repairItemDtoSchema,
  createRepairItemSchema,
  updateRepairItemSchema,
  repairItemSourceSchema,
} from './repairs/repair-item.schemas.js';

export type {
  RepairItemType,
  RepairItemDto,
  CreateRepairItemInput,
  UpdateRepairItemInput,
  RepairItemSource,
} from './repairs/repair-item.schemas.js';

export {
  repairListResponseDataSchema,
  repairResponseSchema,
  repairsListResponseSchema,
  repairItemResponseSchema,
  repairItemsListResponseDataSchema,
  repairItemsListResponseSchema,
  clientRepairHistoryResponseDataSchema,
  clientRepairHistoryResponseSchema,
} from './repairs/repair-response.schemas.js';

export type {
  RepairListResponseData,
  ClientRepairHistoryResponse,
  ClientRepairHistoryResponseData,
} from './repairs/repair-response.schemas.js';

export type {
  RepairResponse,
  RepairsListResponse,
  RepairItemResponse,
  RepairItemsListResponse,
} from './repairs/repair.responses.js';

export {
  appointmentStatusSchema,
  appointmentDtoSchema,
  createAppointmentSchema,
  updateAppointmentSchema,
  appointmentsListQuerySchema,
  appointmentListItemDtoSchema,
  appointmentsSummarySchema,
  appointmentDetailsDtoSchema,
} from './appointment/appointment.schemas.js';

export type {
  AppointmentStatus,
  AppointmentDto,
  CreateAppointmentInput,
  UpdateAppointmentInput,
  AppointmentsListQuery,
  AppointmentListItemDto,
  AppointmentSummary,
  AppointmentDetailsDto,
} from './appointment/appointment.schemas.js';

export type {
  AppointmentResponse,
  AppointmentListResponse,
} from './appointment/appointment.responses.js';

export {
  appointmentListResponseDataSchema,
  appointmentsListResponseSchema,
  appointmentResponseSchema,
  appointmentsListPaginationSchema,
  appointmentsSummaryResponseSchema,
  appointmentDetailsResponseSchema,
} from './appointment/appointment-response.schemas.js';

export {
  AppointmentListResponseData,
  AppointmentsListPagination,
} from './appointment/appointment-response.schemas.js';

export {
  dashboardSummarySchema,
  dashboardSummaryQuerySchema,
} from './dashboard/dashboard-summary.schemas.js';

export type {
  DashboardSummaryDto,
  DashboardSummaryQuery,
} from './dashboard/dashboard-summary.schemas.js';

export { dashboardSummaryResponseSchema } from './dashboard/dashboard-summary-response.schemas.js';
