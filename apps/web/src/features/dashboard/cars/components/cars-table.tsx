import { Link } from '@/i18n/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCarTunnel, faGaugeHigh } from '@fortawesome/free-solid-svg-icons';
import { useLocale } from 'next-intl';
import type { CarDto } from '@autoservice/contracts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import CarThumbnail from './car-thumbnail';
import type { CarsListLabels } from '../../config/cars-list.types';
import { routes } from '@/config';
import { IconButton } from '@/components/common';

interface CarsTableProps {
  cars: CarDto[];
  labels: CarsListLabels;
}

export default function CarsTable({ cars, labels }: CarsTableProps) {
  const locale = useLocale();

  const formatMileage = (mileage: number) =>
    new Intl.NumberFormat(locale).format(mileage);

  return (
    <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-16">{labels.car}</TableHead>
              <TableHead className="text-center">{labels.year}</TableHead>
              <TableHead className="text-center">
                {labels.licensePlate}
              </TableHead>
              <TableHead className="text-center">{labels.vin}</TableHead>
              <TableHead className="text-center">{labels.mileage}</TableHead>
              <TableHead className="text-center">{labels.actions}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {cars.map((car) => (
              <TableRow
                key={car._id}
                className="transition-colors hover:bg-muted/30"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <CarThumbnail car={car} />

                    <div className="min-w-0">
                      <h2 className="font-semibold text-foreground ">
                        {car.brand} {car.model}
                      </h2>

                      {car.generation && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {car.generation}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-center">{car.year}</TableCell>

                <TableCell className="text-center">
                  {car.licensePlate ? (
                    <Badge
                      variant="outline"
                      className="font-mono tracking-wide"
                    >
                      {car.licensePlate}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">
                      {labels.unknownLicensePlate}
                    </span>
                  )}
                </TableCell>

                <TableCell className="text-center">
                  <span className="font-mono text-xs text-muted-foreground">
                    {car.vin}
                  </span>
                </TableCell>

                <TableCell className="text-center">
                  {car.mileage !== null ? (
                    <span className="inline-flex items-center gap-2 whitespace-nowrap text-foreground">
                      <FontAwesomeIcon
                        icon={faGaugeHigh}
                        aria-hidden="true"
                        className="text-muted-foreground"
                      />

                      <span className="tabular-nums">
                        {formatMileage(car.mileage)} {labels.mileageUnit}
                      </span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      {labels.unknownMileage}
                    </span>
                  )}
                </TableCell>

                <TableCell className="text-center">
                  <IconButton
                    asChild
                    variant="iconGhost"
                    size="icon-lg"
                    aria-label="view-car"
                  >
                    <Link href={routes.dashboard.cars.detail(car._id)}>
                      <FontAwesomeIcon icon={faCarTunnel} />
                    </Link>
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
