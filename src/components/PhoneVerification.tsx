import { FormEvent, useEffect, useRef, useState } from "react";
import { api } from "../catalogue/api";

export type CustomerSession = { phone: string; name: string | null };
type VerifiedSession = CustomerSession & { token: string };

type Props = {
  purpose?: string;
  onVerified: (session: VerifiedSession) => Promise<void> | void;
  onCancel: () => void;
};

export function PhoneVerification({ purpose, onVerified, onCancel }: Props) {
  const signingIn = purpose === "wishlist" || purpose === "account";
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (!sent) {
        await api("/auth/otp/request", { method: "POST", body: JSON.stringify({ phone }) });
        setSent(true);
      } else {
        const session = await api<VerifiedSession>("/auth/otp/verify", {
          method: "POST", body: JSON.stringify({ phone, code }),
        });
        await onVerified(session);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const title = signingIn ? `Sign in to view your ${purpose}`
    : purpose ? "Verify your mobile number" : "Save your favourite car";
  const description = purpose === "account" ? "Enter your mobile number to see your bookings and shortlisted cars."
    : purpose === "wishlist" ? "Enter your mobile number to see your saved cars."
    : purpose ? `We’ll send you a code to continue with your ${purpose} request.`
    : "Verify your mobile number to save cars and keep your shortlist in sync.";

  return (
    <dialog className="authDialog otpDialog" ref={dialog} aria-labelledby="otp-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}>
      <img className="otpIllustration" src="/assets/images/otp-verification.webp" width="1536" height="1024" alt="" />
      <form className="otpForm" onSubmit={submit}>
        <span className="otpEyebrow">NU BY NIPPON · SECURE SIGN IN</span>
        <h2 id="otp-title">{sent ? "Verify your number" : title}</h2>
        <p className="otpDescription">{sent ? "Enter the 6-digit code sent to your mobile number." : description}</p>
        {!sent ? (
          <label key="phone">Mobile number
            <input id="otp-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)}
              autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" required />
          </label>
        ) : (
          <label key="code">Verification code
            <input id="otp-code" autoFocus value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="••••••" required />
          </label>
        )}
        {message && <p className="otpMessage" role="alert">{message}</p>}
        <button className="otpPrimary" disabled={busy}>
          {busy ? "Please wait…" : !sent ? "Send verification code" : purpose ? "Verify and continue" : "Verify and save"}
        </button>
        {sent && <button className="otpResend" type="button" disabled={busy}
          onClick={() => { setSent(false); setCode(""); setMessage(""); }}>Change number or resend code</button>}
        <button className="otpCancel" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
        <small className="otpPrivacy">{purpose && !signingIn ? "Our team will call this number about your request." : "Your number is used to secure your account."}</small>
      </form>
    </dialog>
  );
}
