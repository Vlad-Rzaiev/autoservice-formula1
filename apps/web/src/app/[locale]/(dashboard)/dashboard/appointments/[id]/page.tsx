import { AppointmentDetails } from '@/features/dashboard';

interface AppointmentPageProps {
  params: Promise<{ id: string }>;
}

export default async function AppointmentPage({
  params,
}: AppointmentPageProps) {
  const { id } = await params;

  return <AppointmentDetails appointmentId={id} />;
}
