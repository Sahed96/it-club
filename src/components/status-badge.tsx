import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/store";
import { STR, useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<ApplicationStatus, string> = {
  pending: "bg-amber-100 text-amber-900 hover:bg-amber-100",
  verifying: "bg-sky-100 text-sky-900 hover:bg-sky-100",
  approved: "bg-green-100 text-green-900 hover:bg-green-100",
  rejected: "bg-red-100 text-red-900 hover:bg-red-100",
};

// `user` shows the applicant-facing names (গৃহীত / প্রসেসিং-এ আছে /
// সম্পূর্ণ হয়েছে); the admin side keeps অপেক্ষমাণ / যাচাই চলছে / অনুমোদিত.
export default function StatusBadge({
  status,
  user = false,
}: {
  status: ApplicationStatus;
  user?: boolean;
}) {
  const { t } = useLang();
  return (
    <Badge data-status={status} className={cn("status-badge font-bold", STATUS_CLASS[status])}>
      {user ? t(STR.statusLabelUser[status]) : STATUS_LABELS[status]}
    </Badge>
  );
}
