import type { Account } from "./Directory";
type Activity = {
  actor: string;
  at: string;
  outcome: string;
  channel: string;
  comment: string;
  changes: Record<string, string>;
  revision: number;
};
export type SalesRow = {
  branchId: string;
  ownerId: string;
  masked?: boolean;
  mine: boolean;
  id: string;
  revision: number;
  phone: string;
  name: string | null;
  verified: boolean | number;
  kind: "Lead" | "Bid" | "Booking" | "Test drive" | "Loan eligibility";
  firstVerifiedAt?: string;
  lastVerifiedAt?: string;
  createdAt?: string;
  vehicleTitle?: string;
  vehicleId?: string;
  removed?: number;
  amount?: number;
  response: { actor: string; at: string; elapsedMs: number | null } | null;
  details: Record<string, string>;
  history: Activity[];
};
type Rules = Record<string, string[] | "money" | "staff" | "date" | "text">;
export type SalesData = {
  user: Account;
  staff: {
    id: string;
    name: string;
    branches: string[];
    permissions: string[];
  }[];
  stock: { id: string; title: string; branchId: string }[];
  items: SalesRow[];
  fields: Record<SalesRow["kind"], Rules>;
  common: Rules;
  channels: string[];
  outcomes: string[];
};
export type SaveSales = (body: Record<string, unknown>) => Promise<void>;
const format = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});
export function dateTime(value?: string) {
  return value ? format.format(new Date(value)) : "Not recorded";
}
export function responseTime(row: SalesRow) {
  const ms = row.response?.elapsedMs;
  if (ms == null)
    return row.response
      ? dateTime(row.response.at)
      : row.createdAt
        ? "Awaiting response"
        : "No response logged";
  const min = Math.floor(ms / 60000);
  if (min < 1) return "Under 1 min";
  if (min < 60) return min + " min";
  return min < 1440
    ? Math.floor(min / 60) + "h " + (min % 60) + "m"
    : Math.floor(min / 1440) + "d " + Math.floor((min % 1440) / 60) + "h";
}
