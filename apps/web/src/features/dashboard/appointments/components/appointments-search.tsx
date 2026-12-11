import { Input } from '@/components/ui';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

interface AppointmentsSearchProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export default function AppointmentsSearch({
  value,
  placeholder,
  onChange,
}: AppointmentsSearchProps) {
  return (
    <div className="relative w-full mb-4">
      <FontAwesomeIcon
        icon={faMagnifyingGlass}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
      />

      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 pl-9"
      />
    </div>
  );
}
