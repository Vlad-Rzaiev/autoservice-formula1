import { Container, Section } from '@/components/layout';

interface AppointmentDetailsProps {
  appointmentId: string;
}

export default function AppointmentDetails({
  appointmentId,
}: AppointmentDetailsProps) {
  return (
    <Section className="mt-4">
      <Container>
        <div>page id: {appointmentId}</div>
      </Container>
    </Section>
  );
}
