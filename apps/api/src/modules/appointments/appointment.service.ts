import { Types } from 'mongoose';
import createHttpError from 'http-errors';
import type {
  AppointmentDetailsDto,
  AppointmentListItemDto,
  AppointmentsListQuery,
  AppointmentStatus,
  AppointmentSummary,
  CreateAppointmentInput,
  UpdateAppointmentInput,
  UserRole,
} from '@autoservice/contracts';
import {
  AppointmentCollection,
  type AppointmentLeanDocument,
} from './appointment.model.js';
import { UserCollection } from '../user/user.model.js';
import { escapeRegex } from '../../utils/escape-regex.js';
import { CarCollection } from '../cars/car.model.js';
import { ServiceCollection } from '../services/service.model.js';
import {
  toAppointmentDetailsDto,
  toAppointmentListItemDto,
} from './appointment.mapper.js';

export const getAppointments = async (
  query: AppointmentsListQuery,
  currentUser: { userId: string; role: UserRole },
): Promise<{
  appointments: AppointmentListItemDto[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}> => {
  const {
    page,
    limit,
    search,
    clientId,
    carId,
    serviceId,
    assignedMechanicId,
    status,
    scheduledFrom,
    scheduledTo,
  } = query;

  const skip = (page - 1) * limit;

  let resolvedClientId = clientId;
  let resolvedAssignedMechanicId = assignedMechanicId;

  if (currentUser.role === 'client') {
    const client = await UserCollection.findOne({
      userId: currentUser.userId,
      role: 'client',
    })
      .select('_id')
      .lean()
      .exec();

    if (!client) {
      throw createHttpError(404, 'User not found.');
    }

    resolvedClientId = client._id.toString();
  }

  if (currentUser.role === 'mechanic') {
    const mechanic = await UserCollection.findOne({
      userId: currentUser.userId,
      role: 'mechanic',
    })
      .select('_id')
      .lean()
      .exec();

    if (!mechanic) {
      throw createHttpError(404, 'User not found.');
    }

    resolvedAssignedMechanicId = mechanic._id.toString();
  }

  let searchFilter: Record<string, unknown> = {};

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: 'i' };
    const tokens = search.split(/\s+/).filter(Boolean).map(escapeRegex);

    const [matchedUsers, matchedCars, matchedServices] = await Promise.all([
      UserCollection.find({
        $and: tokens.map((token) => ({
          $or: [
            { firstName: { $regex: token, $options: 'i' } },
            { lastName: { $regex: token, $options: 'i' } },
            { phone: { $regex: token, $options: 'i' } },
          ],
        })),
      })
        .select('_id')
        .limit(100)
        .lean()
        .exec(),
      CarCollection.find({
        $or: [{ brand: regex }, { model: regex }, { licensePlate: regex }],
      })
        .select('_id')
        .limit(100)
        .lean()
        .exec(),
      ServiceCollection.find({
        $or: [
          { 'translations.pl.title': regex },
          { 'translations.en.title': regex },
          { 'translations.uk.title': regex },
        ],
      })
        .select('_id')
        .limit(100)
        .lean()
        .exec(),
    ]);

    const userIds = matchedUsers.map((user) => user._id);

    searchFilter = {
      $or: [
        { title: regex },
        { description: regex },
        { notes: regex },
        { clientId: { $in: userIds } },
        { assignedMechanicId: { $in: userIds } },
        { carId: { $in: matchedCars.map((car) => car._id) } },
        { serviceId: { $in: matchedServices.map((service) => service._id) } },
      ],
    };
  }

  const scheduleFilter =
    scheduledFrom && scheduledTo
      ? {
          scheduledStart: { $lt: new Date(scheduledTo) },
          scheduledEnd: { $gt: new Date(scheduledFrom) },
        }
      : scheduledFrom
        ? {
            scheduledEnd: { $gt: new Date(scheduledFrom) },
          }
        : scheduledTo
          ? {
              scheduledStart: { $lt: new Date(scheduledTo) },
            }
          : {};

  const filter = {
    ...(resolvedClientId ? { clientId: resolvedClientId } : {}),
    ...(carId ? { carId } : {}),
    ...(serviceId ? { serviceId } : {}),
    ...(resolvedAssignedMechanicId
      ? { assignedMechanicId: resolvedAssignedMechanicId }
      : {}),
    ...(status ? { status } : {}),
    ...scheduleFilter,
    ...searchFilter,
  };

  const [appointments, totalItems] = await Promise.all([
    AppointmentCollection.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),

    AppointmentCollection.countDocuments(filter).exec(),
  ]);

  const clientIds = [
    ...new Map(
      appointments.map((appointment) => [
        appointment.clientId.toString(),
        appointment.clientId,
      ]),
    ).values(),
  ];

  const carIds = [
    ...new Map(
      appointments.map((appointment) => [
        appointment.carId.toString(),
        appointment.carId,
      ]),
    ).values(),
  ];

  const serviceIds = [
    ...new Map(
      appointments.flatMap((appointment) =>
        appointment.serviceId
          ? [[appointment.serviceId.toString(), appointment.serviceId]]
          : [],
      ),
    ).values(),
  ];

  const mechanicIds = [
    ...new Map(
      appointments.flatMap((appointment) =>
        appointment.assignedMechanicId
          ? [
              [
                appointment.assignedMechanicId.toString(),
                appointment.assignedMechanicId,
              ],
            ]
          : [],
      ),
    ).values(),
  ];

  const [clients, cars, services, mechanics] = await Promise.all([
    UserCollection.find({ _id: { $in: clientIds } })
      .select('_id firstName lastName phone')
      .lean()
      .exec(),

    CarCollection.find({ _id: { $in: carIds } })
      .select('_id brand model year licensePlate')
      .lean()
      .exec(),

    ServiceCollection.find({ _id: { $in: serviceIds } })
      .select('_id slug translations')
      .lean()
      .exec(),

    UserCollection.find({ _id: { $in: mechanicIds } })
      .select('_id firstName lastName')
      .lean()
      .exec(),
  ]);

  const clientsMap = new Map(
    clients.map((client) => [client._id.toString(), client]),
  );

  const carsMap = new Map(cars.map((car) => [car._id.toString(), car]));

  const servicesMap = new Map(
    services.map((service) => [service._id.toString(), service]),
  );

  const mechanicsMap = new Map(
    mechanics.map((mechanic) => [mechanic._id.toString(), mechanic]),
  );

  const appointmentItems = appointments.map((appointment) => {
    const client = clientsMap.get(appointment.clientId.toString());
    const car = carsMap.get(appointment.carId.toString());

    if (!client || !car) {
      throw createHttpError(500, 'Appointment has missing client or car data.');
    }

    const service = appointment.serviceId
      ? (servicesMap.get(appointment.serviceId.toString()) ?? null)
      : null;

    const assignedMechanic = appointment.assignedMechanicId
      ? (mechanicsMap.get(appointment.assignedMechanicId.toString()) ?? null)
      : null;

    return toAppointmentListItemDto(appointment, {
      client,
      car,
      service,
      assignedMechanic,
    });
  });

  return {
    appointments: appointmentItems,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

export const getAppointmentById = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  const appointment = await AppointmentCollection.findById(appointmentId)
    .lean()
    .exec();

  if (!appointment) {
    throw createHttpError(404, 'Appointment not found.');
  }

  if (currentUser.role === 'owner' || currentUser.role === 'manager') {
    return appointment;
  }

  const user = await UserCollection.findOne({
    userId: currentUser.userId,
    role: currentUser.role,
  })
    .select('_id')
    .lean()
    .exec();

  if (!user) {
    throw createHttpError(404, 'User not found.');
  }

  if (
    currentUser.role === 'client' &&
    appointment.clientId.toString() !== user._id.toString()
  ) {
    throw createHttpError(403, 'You do not have access to this appointment.');
  }

  if (
    currentUser.role === 'mechanic' &&
    appointment.assignedMechanicId?.toString() !== user._id.toString()
  ) {
    throw createHttpError(403, 'You do not have access to this appointment.');
  }

  return appointment;
};

export const getAppointmentDetails = async (
  appointmentId: string,
  currentUser: { userId: string; role: UserRole },
): Promise<AppointmentDetailsDto> => {
  const appointment = await getAppointmentById(appointmentId, currentUser);

  const [client, car, service, assignedMechanic] = await Promise.all([
    UserCollection.findById(appointment.clientId)
      .select('_id firstName lastName phone')
      .lean()
      .exec(),
    CarCollection.findById(appointment.carId)
      .select('_id brand model year licensePlate')
      .lean()
      .exec(),
    appointment.serviceId
      ? ServiceCollection.findById(appointment.serviceId)
          .select('_id slug translations')
          .lean()
          .exec()
      : null,
    appointment.assignedMechanicId
      ? UserCollection.findById(appointment.assignedMechanicId)
          .select('_id firstName lastName')
          .lean()
          .exec()
      : null,
  ]);

  if (!client || !car) {
    throw createHttpError(500, 'Appointment has missing client or car data.');
  }

  return toAppointmentDetailsDto(appointment, {
    client,
    car,
    service,
    assignedMechanic,
  });
};

export const createAppointment = async (
  input: CreateAppointmentInput,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  if (currentUser.role === 'mechanic') {
    throw createHttpError(403, 'Mechanics cannot create appointments.');
  }

  let clientId = input.clientId;

  if (currentUser.role === 'client') {
    const client = await UserCollection.findOne({
      userId: currentUser.userId,
      role: 'client',
    })
      .select('_id')
      .lean()
      .exec();

    if (!client) {
      throw createHttpError(404, 'User not found.');
    }

    clientId = client._id.toString();
  }

  if (!clientId) {
    throw createHttpError(400, 'Client ID is required.');
  }

  const client = await UserCollection.findOne({
    _id: clientId,
    role: 'client',
  })
    .select('_id')
    .lean()
    .exec();

  if (!client) {
    throw createHttpError(404, 'Client not found.');
  }

  const car = await CarCollection.findOne({
    _id: input.carId,
    ownerId: client._id,
    isActive: true,
  })
    .select('_id')
    .lean()
    .exec();

  if (!car) {
    throw createHttpError(
      404,
      'Car not found or does not belong to the selected client.',
    );
  }

  if (input.serviceId) {
    const service = await ServiceCollection.exists({
      _id: input.serviceId,
      isActive: true,
    });

    if (!service) {
      throw createHttpError(404, 'Service not found.');
    }
  }

  let assignedMechanicId = null;

  if (currentUser.role !== 'client' && input.assignedMechanicId) {
    const mechanic = await UserCollection.findOne({
      _id: input.assignedMechanicId,
      role: 'mechanic',
      isActive: true,
    })
      .select('_id')
      .lean()
      .exec();

    if (!mechanic) {
      throw createHttpError(404, 'Mechanic not found.');
    }

    assignedMechanicId = mechanic._id;
  }

  const scheduledStart = new Date(input.scheduledStart);
  const scheduledEnd = new Date(input.scheduledEnd);

  const blockingStatuses = ['pending', 'confirmed', 'in_progress'] as const;

  const overlappingAppointmentFilter = {
    status: { $in: blockingStatuses },
    scheduledStart: { $lt: scheduledEnd },
    scheduledEnd: { $gt: scheduledStart },
    $or: [
      { carId: car._id },
      ...(assignedMechanicId ? [{ assignedMechanicId }] : []),
    ],
  };

  const conflictingAppointment = await AppointmentCollection.exists(
    overlappingAppointmentFilter,
  );

  if (conflictingAppointment) {
    throw createHttpError(
      409,
      'The selected car or mechanic already has an appointment during this time.',
    );
  }

  const appointment = await AppointmentCollection.create({
    clientId: client._id,
    carId: car._id,
    serviceId: input.serviceId,
    assignedMechanicId,
    scheduledStart,
    scheduledEnd,
    status: 'pending',
    title: input.title,
    description: input.description,
    notes: input.notes,
    repairId: null,
  });

  return appointment.toObject() as AppointmentLeanDocument;
};

export const updateAppointment = async (
  appointmentId: string,
  input: UpdateAppointmentInput,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  if (currentUser.role === 'mechanic') {
    throw createHttpError(403, 'Mechanics cannot update appointments.');
  }

  const appointment =
    await AppointmentCollection.findById(appointmentId).exec();

  if (!appointment) {
    throw createHttpError(404, 'Appointment not found.');
  }

  const isClient = currentUser.role === 'client';
  const isManager =
    currentUser.role === 'manager' || currentUser.role === 'owner';

  let currentClientId: Types.ObjectId | null = null;

  if (isClient) {
    const client = await UserCollection.findOne({
      userId: currentUser.userId,
      role: 'client',
    })
      .select('_id')
      .lean()
      .exec();

    if (!client) {
      throw createHttpError(404, 'User not found.');
    }

    currentClientId = client._id;

    if (appointment.clientId.toString() !== client._id.toString()) {
      throw createHttpError(403, 'You do not have access to this appointment.');
    }

    if (appointment.status !== 'pending') {
      throw createHttpError(
        403,
        'Clients can only update pending appointments.',
      );
    }
  }

  if (
    isManager &&
    ['completed', 'cancelled', 'no_show'].includes(appointment.status)
  ) {
    throw createHttpError(
      400,
      'Completed, cancelled, or no-show appointments cannot be updated.',
    );
  }

  const nextClientId =
    isManager && input.clientId
      ? new Types.ObjectId(input.clientId)
      : appointment.clientId;

  const nextCarId = input.carId
    ? new Types.ObjectId(input.carId)
    : appointment.carId;

  const nextServiceId =
    input.serviceId !== undefined
      ? input.serviceId
        ? new Types.ObjectId(input.serviceId)
        : null
      : appointment.serviceId;

  const nextMechanicId =
    isManager && input.assignedMechanicId !== undefined
      ? input.assignedMechanicId
        ? new Types.ObjectId(input.assignedMechanicId)
        : null
      : appointment.assignedMechanicId;

  const nextScheduledStart = input.scheduledStart
    ? new Date(input.scheduledStart)
    : appointment.scheduledStart;

  const nextScheduledEnd = input.scheduledEnd
    ? new Date(input.scheduledEnd)
    : appointment.scheduledEnd;

  if (nextScheduledEnd <= nextScheduledStart) {
    throw createHttpError(400, 'Scheduled end must be after scheduled start.');
  }

  const client = await UserCollection.findOne({
    _id: nextClientId,
    role: 'client',
  })
    .select('_id')
    .lean()
    .exec();

  if (!client) {
    throw createHttpError(404, 'Client not found.');
  }

  if (
    currentClientId &&
    nextClientId.toString() !== currentClientId.toString()
  ) {
    throw createHttpError(403, 'Clients cannot change the appointment owner.');
  }

  const car = await CarCollection.findOne({
    _id: nextCarId,
    ownerId: client._id,
    isActive: true,
  })
    .select('_id')
    .lean()
    .exec();

  if (!car) {
    throw createHttpError(
      404,
      'Car not found or does not belong to the selected client.',
    );
  }

  if (nextServiceId) {
    const service = await ServiceCollection.exists({
      _id: nextServiceId,
      isActive: true,
    });

    if (!service) {
      throw createHttpError(404, 'Service not found.');
    }
  }

  if (nextMechanicId) {
    const mechanic = await UserCollection.findOne({
      _id: nextMechanicId,
      role: 'mechanic',
      isActive: true,
    })
      .select('_id')
      .lean()
      .exec();

    if (!mechanic) {
      throw createHttpError(404, 'Mechanic not found.');
    }
  }

  const hasScheduleChanges =
    input.carId !== undefined ||
    input.assignedMechanicId !== undefined ||
    input.scheduledStart !== undefined ||
    input.scheduledEnd !== undefined ||
    (isManager && input.clientId !== undefined);

  if (hasScheduleChanges) {
    const blockingStatuses = ['pending', 'confirmed', 'in_progress'] as const;

    const conflictingAppointment = await AppointmentCollection.exists({
      _id: { $ne: appointment._id },
      status: { $in: blockingStatuses },
      scheduledStart: { $lt: nextScheduledEnd },
      scheduledEnd: { $gt: nextScheduledStart },
      $or: [
        { carId: nextCarId },
        ...(nextMechanicId ? [{ assignedMechanicId: nextMechanicId }] : []),
      ],
    });

    if (conflictingAppointment) {
      throw createHttpError(
        409,
        'The selected car or mechanic already has an appointment during this time.',
      );
    }
  }

  appointment.clientId = nextClientId;
  appointment.carId = nextCarId;
  appointment.serviceId = nextServiceId;
  appointment.assignedMechanicId = nextMechanicId;
  appointment.scheduledStart = nextScheduledStart;
  appointment.scheduledEnd = nextScheduledEnd;

  if (input.title !== undefined) {
    appointment.title = input.title;
  }

  if (input.description !== undefined) {
    appointment.description = input.description;
  }

  if (input.notes !== undefined) {
    appointment.notes = input.notes;
  }

  await appointment.save();

  return appointment.toObject() as AppointmentLeanDocument;
};

export const getAppointmentsSummary = async (currentUser: {
  userId: string;
  role: UserRole;
}): Promise<AppointmentSummary> => {
  const scope: Record<string, unknown> = {};

  if (currentUser.role === 'client' || currentUser.role === 'mechanic') {
    const user = await UserCollection.findOne({
      userId: currentUser.userId,
      role: currentUser.role,
    })
      .select('_id')
      .lean()
      .exec();

    if (!user) {
      throw createHttpError(404, 'User not found.');
    }

    if (currentUser.role === 'client') {
      scope.clientId = user._id;
    } else {
      scope.assignedMechanicId = user._id;
    }
  }

  const rows = await AppointmentCollection.aggregate<{
    _id: AppointmentStatus;
    count: number;
  }>([
    { $match: scope },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]).exec();

  const countByStatus = new Map(rows.map((row) => [row._id, row.count]));

  return {
    pending: countByStatus.get('pending') ?? 0,
    confirmed: countByStatus.get('confirmed') ?? 0,
    inProgress: countByStatus.get('in_progress') ?? 0,
    completed: countByStatus.get('completed') ?? 0,
  };
};

const changeAppointmentStatus = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
  allowedStatuses: readonly AppointmentStatus[],
  nextStatus: AppointmentStatus,
  allowAssignedMechanic = false,
): Promise<AppointmentLeanDocument> => {
  const appointment =
    await AppointmentCollection.findById(appointmentId).exec();

  if (!appointment) {
    throw createHttpError(404, 'Appointment not found.');
  }

  if (!allowedStatuses.includes(appointment.status)) {
    throw createHttpError(
      409,
      `Cannot change appointment status from "${appointment.status}" to "${nextStatus}".`,
    );
  }

  const isManagerOrOwner =
    currentUser.role === 'owner' || currentUser.role === 'manager';

  if (!isManagerOrOwner) {
    if (!allowAssignedMechanic || currentUser.role !== 'mechanic') {
      throw createHttpError(
        403,
        'You do not have permission to change this appointment status.',
      );
    }

    const mechanic = await UserCollection.findOne({
      userId: currentUser.userId,
      role: 'mechanic',
    })
      .select('_id')
      .lean()
      .exec();

    if (!mechanic) {
      throw createHttpError(404, 'User not found.');
    }

    if (
      appointment.assignedMechanicId?.toString() !== mechanic._id.toString()
    ) {
      throw createHttpError(
        403,
        'You can only manage appointments assigned to you.',
      );
    }
  }

  const updatedAppointment = await AppointmentCollection.findOneAndUpdate(
    {
      _id: appointment._id,
      status: appointment.status,
    },
    {
      $set: { status: nextStatus },
    },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )
    .lean()
    .exec();

  if (!updatedAppointment) {
    throw createHttpError(
      409,
      'Appointment status has changed. Please reload the appointment.',
    );
  }

  return updatedAppointment;
};

export const confirmAppointment = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  return changeAppointmentStatus(
    appointmentId,
    currentUser,
    ['pending'],
    'confirmed',
  );
};

export const startAppointment = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  return changeAppointmentStatus(
    appointmentId,
    currentUser,
    ['confirmed'],
    'in_progress',
    true,
  );
};

export const completeAppointment = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  return changeAppointmentStatus(
    appointmentId,
    currentUser,
    ['in_progress'],
    'completed',
    true,
  );
};

export const cancelAppointment = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  return changeAppointmentStatus(
    appointmentId,
    currentUser,
    ['pending', 'confirmed'],
    'cancelled',
  );
};

export const markAppointmentNoShow = async (
  appointmentId: string,
  currentUser: {
    userId: string;
    role: UserRole;
  },
): Promise<AppointmentLeanDocument> => {
  return changeAppointmentStatus(
    appointmentId,
    currentUser,
    ['confirmed'],
    'no_show',
  );
};
