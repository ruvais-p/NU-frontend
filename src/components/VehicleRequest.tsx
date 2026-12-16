import { createContext, FormEvent, ReactNode, useContext, useEffect, useRef, useState } from "react";
import { api, ApiError, Car, money } from "../catalogue/api";
import { useWishlist } from "./Wishlist";
import { PhoneVerification, type CustomerSession } from "./PhoneVerification";

type Offer = { id: string; title: string } & (
  | { kind: "Bidding"; amount: number }
  | { kind: "Booking" | "Test drive" }
);
type Pending = Offer & { trigger: HTMLButtonElement };
const RequestContext = createContext<(request: Pending) => void>(() => {});

export function VehicleRequestProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  function close() {
    setPending(null);
    requestAnimationFrame(() => pending?.trigger.focus({ preventScroll: true }));
  }

  return (
    <RequestContext.Provider value={setPending}>
      {children}
      {pending && <RequestDialog {...pending} close={close} />}
    </RequestContext.Provider>
  );
}

export const useVehicleRequest = () => useContext(RequestContext);

type BidVehicle = Pick<Car, "id" | "year" | "make" | "model" | "variant" | "biddingAmount"> & {status?:string};

export function BidButton({ car }: { car: BidVehicle }) {
  const open = useVehicleRequest();
  const amount = car.biddingAmount;
  if ((car.status && car.status !== "In stock") || !amount || amount < 0) return null;
  const title = [car.year, car.make, car.model, car.variant].join(" ").trim();

  return (
    <button type="button" className="bidButton" aria-haspopup="dialog"
      aria-label={`Bidding ${money(amount)} for ${title}`}
      onClick={event => open({ kind: "Bidding", id: car.id, title, amount, trigger: event.currentTarget })}>
      <span>Opening Prize</span>
      <span className="bidAmount">{money(amount)}</span>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16m-7-7 7 7-7 7" />
      </svg>
    </button>
  );
}

function RequestDialog(request: Offer & { close: () => void }) {
  const { id, title, kind, close } = request;
  const purpose = kind.toLowerCase();
  const { refresh } = useWishlist();
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<"checking" | "verify" | "confirm" | "done">("checking");
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function confirmRequest({ phone, name }: CustomerSession) {
    setCustomer({ phone, name });
    setName(name ?? "");
    setStep("confirm");
  }

  useEffect(() => {
    const controller = new AbortController();
    api<CustomerSession>("/me/session", { signal: controller.signal })
      .then(confirmRequest)
      .catch(err => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) setStep("verify");
        else setError("Couldn’t check your session. Close and try again.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.querySelector<HTMLElement>("input, button")?.focus();
  }, [step]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const path = kind === "Bidding" ? "/me/bids/" + id : "/vehicles/" + id + "/enquiries";
      const details = request.kind === "Bidding" ? { amount: request.amount } : { kind };
      await api(path, {
        method: "POST", body: JSON.stringify(customer?.name ? details : { ...details, name: name.trim() }),
      });
      setStep("done");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setStep("verify");
      else setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "verify") return (
    <PhoneVerification purpose={purpose} onCancel={close}
      onVerified={session => { void refresh(); confirmRequest(session); }} />
  );

  return (
    <dialog ref={dialog} className="authDialog otpDialog" aria-labelledby="request-title"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <form className="otpForm" onSubmit={submit}>
        <span className="otpEyebrow">NU BY NIPPON · {kind.toUpperCase()}</span>
        <h2 id="request-title">{title}</h2>
        {request.kind === "Bidding" && (
          <div className="bidSummary">Opening Prize <span className="bidAmount">{money(request.amount)}</span></div>
        )}
        {step === "checking" && !error && <p role="status">Checking your session…</p>}
        {step === "confirm" && customer && <>
          <p className="otpDescription">Our team will call you on {customer.phone} about this car.</p>
          {!customer.name && <label>Your name
            <input autoComplete="name" value={name} onChange={e => setName(e.target.value)}
              placeholder="Full name" maxLength={100} required disabled={busy} />
          </label>}
          <button className="otpPrimary" disabled={busy || !name.trim()}>
            {busy ? "Submitting…" : `Submit ${purpose} request`}
          </button>
        </>}
        {step === "done" && <p role="status">Thanks, {name.trim()}. We’ve received your {purpose} request and will contact you soon.</p>}
        {error && <p role="alert" className="otpMessage">{error}</p>}
        <button type="button" className={step === "done" ? "otpPrimary" : "otpCancel"}
          onClick={close} disabled={busy}>{step === "done" ? "Done" : "Cancel"}</button>
      </form>
    </dialog>
  );
}
