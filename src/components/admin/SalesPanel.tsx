import { FormEvent, useEffect, useRef, useState } from "react";
import { X, Phone, MessageCircle } from "lucide-react";
import { money } from "../../catalogue/api";
import styles from "../../styles/admin.module.css";
import {
  dateTime,
  responseTime,
  type SalesData,
  type SalesRow,
  type SaveSales,
} from "./salesModel";

const labels: Record<string, string> = {
  stage: "Stage",
  bookingState: "Booking",
  stockId: "Vehicle",
  bookingId: "Booking reference",
  deliveryAt: "Expected delivery",
  owner: "Assigned to",
  priority: "Priority",
  temperature: "Lead temperature",
  followStatus: "Follow-up status",
  followAt: "Follow-up date and time",
  nextAction: "Next action",
  driveStatus: "Test drive status",
  driveAt: "Test drive date and time",
  location: "Meeting location",
  driveOwner: "Drive executive",
  feedback: "Test drive feedback",
  lostReason: "Loss or cancellation reason",
  interests: "Vehicle preferences",
  budget: "Budget",
  purchase: "Purchase timeline",
  payment: "Payment method",
  exchange: "Exchange vehicle",
  source: "Lead source",
  revised: "Customer's revised offer",
  counter: "Counteroffer",
  agreed: "Final agreed price",
  validUntil: "Offer valid until",
  approval: "Manager approval",
  token: "Token amount",
  paymentStatus: "Payment status",
  loan: "Loan amount",
  downPayment: "Down payment",
  lender: "Lender",
};
function localDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export function SalesPanel({
  row,
  data,
  open,
  close,
  save,
}: {
  row: SalesRow;
  data: SalesData;
  open: (row: SalesRow) => void;
  close: () => void;
  save: SaveSales;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(row.details);
  const can = (k: string) => data.user.permissions.includes(k);
  const editable =
    data.user.admin || row.mine || (can("assign") && can("team"));
  const [reconfirm, confirmLegacy] = useState(false);
  const [vehicleId, chooseVehicle] = useState("");
  const [ownerId, chooseOwner] = useState(row.ownerId);
  const [branchId, chooseBranch] = useState(
    row.branchId || data.user.branches.find((b) => b.active)?.id || "",
  );
  const isLead = row.kind === "Lead";
  const isBooking = row.kind === "Booking";
  const reserved = row.details.bookingState === "Booked";
  const confirming =
    ((isLead && draft.stage === "Booking confirmed") ||
      (isBooking && draft.stage === "Confirmed")) &&
    !reserved;
  const historical = confirming && draft.stage === row.details.stage;
  const [comment, setComment] = useState(""),
    [channel, setChannel] = useState(""),
    [outcome, setOutcome] = useState("");
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const rules = { ...data.common, ...data.fields[row.kind] };
  const related = data.items.filter(
    (item) =>
      !item.masked &&
      item.id !== row.id &&
      item.verified &&
      row.verified &&
      item.phone === row.phone,
  );
  const staff = new Set(
    data.items
      .flatMap((r) => [
        r.details.owner,
        r.details.driveOwner,
        ...r.history.map((h) => h.actor),
      ])
      .filter(Boolean),
  );
  const last = row.history.find((h) => h.channel);
  const changes = Object.fromEntries(
    Object.entries(draft).filter(
      ([key, value]) => value !== (row.details[key] ?? ""),
    ),
  );
  const dirty = !!(
    (confirming &&
      (!historical || reconfirm) &&
      (vehicleId || row.vehicleId)) ||
    comment ||
    channel ||
    outcome ||
    Object.keys(changes).length
  );
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const discard = () =>
    !busy && (!dirty || window.confirm("Discard unsaved changes?"));
  function update(key: string, value: string) {
    setDraft((current) => {
      const next = { ...current, [key]: value };
      if (key === "followAt" && value)
        next.followStatus =
          row.details.followAt && row.details.followAt !== value
            ? "Rescheduled"
            : current.followStatus || "Pending";
      if (key === "driveAt" && value)
        next.driveStatus =
          row.details.driveAt && row.details.driveAt !== value
            ? "Rescheduled"
            : "Scheduled";
      return next;
    });
  }
  function field(key: string) {
    const permission = ["nextAction", "followAt", "followStatus"].includes(key)
      ? "follow"
      : [
            "driveAt",
            "driveOwner",
            "driveStatus",
            "location",
            "feedback",
          ].includes(key)
        ? "drive"
        : key === "approval"
          ? "approve"
          : "editSales";
    if (!editable || !can(permission)) return null;
    const rule = rules[key],
      value = draft[key] || "";
    return (
      <label key={key}>
        {labels[key]}
        {rule === "money" ? " (₹)" : ""}
        {Array.isArray(rule) ? (
          <select value={value} onChange={(e) => update(key, e.target.value)}>
            {key !== "stage" && key !== "priority" && (
              <option value="">None</option>
            )}
            {rule.map((option) => {
              let disabled = false;
              if (key === "stage" && (isLead || isBooking)) {
                const confirmation = isLead ? "Booking confirmed" : "Confirmed";
                const cancel = isLead ? "Booking cancelled" : "Cancelled";
                const finish = isLead ? "Won" : "Delivered";
                const docs = isLead
                  ? "Payment and documentation"
                  : "Documentation";
                if (option === confirmation)
                  disabled = !can("book") && !reserved;
                else if (option === finish)
                  disabled = !can("deliver") || !reserved;
                else if (option === docs) disabled = !reserved;
                else if (option === cancel)
                  disabled = reserved && !can("cancel");
                else if (reserved) disabled = true;
              }
              return (
                <option key={option} disabled={disabled}>
                  {option}
                </option>
              );
            })}
          </select>
        ) : rule === "date" ? (
          <input
            type="datetime-local"
            value={localDate(value)}
            onChange={(e) =>
              update(
                key,
                e.target.value ? new Date(e.target.value).toISOString() : "",
              )
            }
          />
        ) : (
          <input
            type={rule === "money" ? "number" : "text"}
            min={rule === "money" ? 1 : undefined}
            list={rule === "staff" ? "sales-staff" : undefined}
            maxLength={rule === "staff" ? 80 : 300}
            placeholder={
              rule === "staff" ? "Enter or select a name" : undefined
            }
            value={value}
            onChange={(e) => update(key, e.target.value)}
          />
        )}
      </label>
    );
  }
  function display(key: string, value: string) {
    if (!value) return "Cleared";
    if (rules[key] === "money") return money(Number(value));
    if (rules[key] === "date") return dateTime(value);
    return value;
  }
  async function ownership(action: "release" | "assign") {
    if (!discard()) return;
    setBusy(true);
    setError("");
    try {
      await save({
        id: row.id,
        revision: row.revision,
        action,
        ownerId,
        branchId,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to assign.");
      setBusy(false);
    }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await save({
        id: row.id,
        revision: row.revision,
        vehicleId:
          confirming && (!historical || reconfirm)
            ? row.vehicleId || vehicleId
            : undefined,
        comment,
        channel,
        outcome,
        changes,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save.");
      setBusy(false);
    }
  }
  const phone = row.phone.startsWith("+") ? row.phone : "+91" + row.phone;
  return (
    <dialog
      className={styles.salesPanel}
      ref={ref}
      aria-labelledby="sales-title"
      onCancel={(e) => {
        e.preventDefault();
        if (discard()) close();
      }}
    >
      <form onSubmit={submit}>
        <div className={styles.panelHead}>
          <div>
            <small>
              {row.kind}
              {row.amount ? " · " + money(row.amount) : ""}
              {!row.verified ? " · Unverified" : ""}
            </small>
            <h2 id="sales-title">{row.name || row.phone}</h2>
            {row.vehicleTitle && (
              <span>
                {row.vehicleTitle} · {row.vehicleId}
              </span>
            )}
            <div className={styles.contactLinks}>
              <a href={"tel:" + phone}>
                <Phone size={15} /> {phone}
              </a>
              <a
                href={"https://wa.me/" + phone.slice(1)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close sales panel"
            onClick={() => {
              if (discard()) close();
            }}
          >
            <X size={20} />
          </button>
        </div>
        <div className={styles.panelBody}>
          <div className={styles.summary}>
            <div>
              <small>First response</small>
              {row.response && <strong>{row.response.actor} · </strong>}
              {responseTime(row)}
            </div>
            <div>
              <small>Last contact attempt</small>
              {last ? last.outcome + " · " + dateTime(last.at) : "None logged"}
            </div>
          </div>
          <datalist id="sales-staff">
            {Array.from(staff).map((s) => (
              <option value={s} key={s} />
            ))}
          </datalist>
          <div className={styles.ownership}>
            <small>
              Signed in as {data.user.name} ·{" "}
              {data.user.branches.find((b) => b.id === row.branchId)?.name ||
                "Central pool"}
            </small>
            <strong>
              {row.ownerId ? "Assigned to " + row.details.owner : "Unassigned"}
            </strong>
            {can("assign") && (
              <>
                {(!row.branchId ||
                  (isLead && data.user.admin && !reserved)) && (
                  <label>
                    Assign at branch
                    <select
                      value={branchId}
                      onChange={(e) => {
                        chooseBranch(e.target.value);
                        chooseOwner("");
                      }}
                    >
                      {data.user.branches
                        .filter((b) => b.active)
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                <label>
                  Sales owner
                  <select
                    value={ownerId}
                    onChange={(e) => chooseOwner(e.target.value)}
                  >
                    <option value="">Choose staff member</option>
                    {data.staff
                      .filter(
                        (s) =>
                          s.branches.includes(branchId) &&
                          s.permissions.includes(
                            isLead
                              ? "leads"
                              : row.kind === "Bid"
                                ? "bids"
                                : "enquiries",
                          ),
                      )
                      .map((s) => (
                        <option value={s.id} key={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={
                    !ownerId ||
                    (ownerId === row.ownerId && branchId === row.branchId) ||
                    busy
                  }
                  onClick={() => ownership("assign")}
                >
                  Assign
                </button>
              </>
            )}
            {row.ownerId && (can("assign") || (row.mine && can("release"))) && (
              <button
                type="button"
                disabled={busy}
                onClick={() => ownership("release")}
              >
                Release lead
              </button>
            )}
          </div>
          <div className={styles.fieldGrid}>
            {["stage", "priority"].map(field)}
          </div>
          {row.details.bookingId && (
            <p className={styles.bookingNote}>
              {row.details.bookingState} · {row.details.stockId}
              <small>Booking {row.details.bookingId}</small>
            </p>
          )}
          {confirming && can("book") && editable && (
            <div className={styles.bookingNote}>
              {historical && (
                <label>
                  <input
                    type="checkbox"
                    checked={reconfirm}
                    onChange={(e) => confirmLegacy(e.target.checked)}
                  />
                  Reserve stock for this historical confirmation
                </label>
              )}
              {isLead && (!historical || reconfirm) && (
                <label>
                  Vehicle to book
                  <select
                    value={vehicleId}
                    required
                    onChange={(e) => chooseVehicle(e.target.value)}
                  >
                    <option value="">Select available stock</option>
                    {data.stock
                      .filter(
                        (car) => !row.branchId || row.branchId === car.branchId,
                      )
                      .map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.title} · {car.id} ·{" "}
                          {
                            data.user.branches.find(
                              (b) => b.id === car.branchId,
                            )?.name
                          }
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {(!historical || reconfirm) && (
                <small>
                  Saving this confirmation reserves{" "}
                  {row.vehicleId || vehicleId || "the selected car"} in
                  inventory.
                </small>
              )}
            </div>
          )}
          {reserved &&
            draft.stage !== row.details.stage &&
            ["Booking cancelled", "Cancelled", "Won", "Delivered"].includes(
              draft.stage,
            ) && (
              <p className={styles.bookingNote}>
                Saving will mark the vehicle{" "}
                {["Won", "Delivered"].includes(draft.stage)
                  ? "Sold"
                  : "In stock"}
                .
              </p>
            )}
          {editable && can("contact") && (
            <details open>
              <summary>Log activity</summary>
              <div className={styles.fieldGrid}>
                <label>
                  Contact method
                  <select
                    value={channel}
                    onChange={(e) => {
                      setChannel(e.target.value);
                      if (!e.target.value) setOutcome("");
                    }}
                  >
                    <option value="">Comment only</option>
                    {data.channels.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Outcome
                  <select
                    disabled={!channel}
                    required={!!channel}
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                  >
                    <option value="">Choose outcome</option>
                    {data.outcomes.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Internal comment
                <textarea
                  maxLength={1500}
                  placeholder="What did you discuss?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
            </details>
          )}
          {editable && can("follow") && (
            <details>
              <summary>
                Follow-up{" "}
                {draft.followStatus && (
                  <small>
                    {draft.followStatus} · {dateTime(draft.followAt)}
                  </small>
                )}
              </summary>
              <div className={styles.fieldGrid}>
                {["followAt", "followStatus", "nextAction"].map(field)}
              </div>
            </details>
          )}
          {editable && can("drive") && (
            <details open={row.kind === "Test drive"}>
              <summary>
                Test drive{" "}
                {draft.driveStatus && (
                  <small>
                    {draft.driveStatus}
                    {draft.driveAt ? " · " + dateTime(draft.driveAt) : ""}
                  </small>
                )}
              </summary>
              <div className={styles.fieldGrid}>
                {[
                  "driveAt",
                  "driveStatus",
                  "location",
                  "driveOwner",
                  "feedback",
                ].map(field)}
              </div>
            </details>
          )}
          {editable && (can("editSales") || can("approve")) && (
            <details>
              <summary>
                {row.kind === "Bid"
                  ? "Negotiation"
                  : row.kind === "Lead"
                    ? "Buyer preferences"
                    : row.kind + " details"}
              </summary>
              <div className={styles.fieldGrid}>
                {[
                  "temperature",
                  ...Object.keys(data.fields[row.kind]).filter(
                    (k) => k !== "stage",
                  ),
                  "lostReason",
                ].map(field)}
              </div>
            </details>
          )}
          <details open>
            <summary>Activity history ({row.history.length})</summary>
            {row.history.map((h) => (
              <div className={styles.activity} key={h.revision}>
                <strong>{h.actor}</strong> · {dateTime(h.at)}
                {h.channel && (
                  <div>
                    {h.channel} · {h.outcome}
                  </div>
                )}
                {h.comment && <p>{h.comment}</p>}
                {Object.entries(h.changes)
                  .filter(([key]) => labels[key])
                  .map(([key, value]) => (
                    <small key={key}>
                      {labels[key]} · {display(key, value)}
                    </small>
                  ))}
              </div>
            ))}
            <small>
              {row.createdAt
                ? "Request submitted " + dateTime(row.createdAt)
                : "First verified " + dateTime(row.firstVerifiedAt)}
            </small>
          </details>
          {related.length > 0 && (
            <details>
              <summary>Related records ({related.length})</summary>
              {related.map((other) => (
                <button
                  type="button"
                  className={styles.related}
                  key={other.id}
                  onClick={() => {
                    if (discard()) open(other);
                  }}
                >
                  {other.kind}
                  {other.amount ? " · " + money(other.amount) : ""} ·{" "}
                  {other.details.stage}
                  <small>{other.vehicleTitle || other.phone}</small>
                </button>
              ))}
            </details>
          )}
        </div>
        <div className={styles.panelFoot}>
          {error && <span role="alert">{error}</span>}
          <button className={styles.primary} disabled={!dirty || busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
