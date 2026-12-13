export function formatPersonName(
  person:
    { firstName: string | null; lastName: string | null } | null | undefined,
): string {
  return [person?.firstName, person?.lastName].filter(Boolean).join(' ');
}
