import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL, type HistoryStatus } from "@/lib/account/history";

const VARIANT = {
  paid: "success",
  pending: "default",
  expired: "secondary",
  failed: "destructive",
} as const;

/** An order's status, in the same words and colors for buyers and admins. */
export function OrderStatusBadge({ status }: { status: HistoryStatus }) {
  return <Badge variant={VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
