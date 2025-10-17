import { differenceInDays, parseISO } from 'date-fns';
import { Badge } from "@/components/ui/badge";

type RenewalBadgeProps = {
  renewalDate: string;
};

export function RenewalBadge({ renewalDate }: RenewalBadgeProps) {
  const today = new Date();
  const date = parseISO(renewalDate);
  const daysToRenewal = differenceInDays(date, today);

  if (daysToRenewal <= 30 && daysToRenewal >= 0) {
    return (
      <Badge className="bg-red-500 text-white">
        {daysToRenewal === 0 ? 'Hoje' : `em ${daysToRenewal} dia(s)`}
      </Badge>
    );
  }

  if (daysToRenewal < 0) {
     return (
      <Badge className="bg-gray-200 text-gray-800">
        Vencido
      </Badge>
    );
  }

  return (
    <span>{new Date(renewalDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
  );
}