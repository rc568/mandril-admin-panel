import { BaseBadge } from '@/components/common/base-badge';
import type { OrderMapped } from '../../interfaces/ui';
import { BILLING_STATUS_CONFIG } from '../constants/billing.constants';

interface Props {
  billing: OrderMapped['billing'];
}

export const OrderTableRowBillling = ({ billing }: Props) => {
  const sortBilling = billing.sort((a, b) => new Date(a.createdAt).getSeconds() - new Date(b.createdAt).getSeconds());

  return billing.length > 0 ? (
    <div className="text-xs text-muted-foreground space-y-0.5">
      <span className="font-medium text-foreground block">{sortBilling[0].billingName}</span>
      <span className="block">
        {sortBilling[0].billingDocumentNumberType} {sortBilling[0].billingDocumentNumber}
      </span>
      <div className="flex gap-1 items-center">
        {sortBilling[0].code && <span>{sortBilling[0].code} · </span>}
        <span>{BILLING_STATUS_CONFIG[sortBilling[0].status].label}</span>
        {billing.length > 1 && (
          <BaseBadge
            label={`+${billing.length - 1}`}
            className="px-1.5 border border-success text-success bg-transparent font-normal"
          />
        )}
      </div>
    </div>
  ) : (
    <div className="italic text-xs text-muted-foreground">Sin facturación</div>
  );
};
