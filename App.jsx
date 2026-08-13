import React, { useState, useMemo } from "react";
import {
  LayoutGrid, ShieldCheck, History, FileStack, Users, FileEdit,
  Mail, MessageSquare, ReceiptText, FileWarning, Search, ChevronDown,
  Stamp, ArrowUpRight, CircleDot, Lock, LogOut, Send,
} from "lucide-react";

/* ---------------------------------------------------------------
   DESIGN TOKENS
   bg canvas   #F6F3EC  (warm paper)
   ink         #1C2024
   sidebar     #10151F  (near-black navy)
   ledger line #D8CFBE
   teal (pri)  #1F5F52
   rust (warn) #B4552C
   steel (info)#3E5C76
   Display face: "Fraunces" — body/UI: "Inter" — data/mono: "IBM Plex Mono"
----------------------------------------------------------------*/

const FONT_LINK =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "eligibility", label: "Eligibility Check", icon: ShieldCheck },
  { key: "eligibility-history", label: "Eligibility History", icon: History },
  { key: "claims", label: "Claims Processing", icon: FileStack },
  { key: "non-eligible", label: "Non-Eligible Claims", icon: FileWarning },
  { key: "staff", label: "Staff Management", icon: Users },
  { key: "templates", label: "Edit Templates", icon: FileEdit },
  { key: "email-history", label: "Email History", icon: Mail },
  { key: "message-history", label: "Message History", icon: MessageSquare },
  { key: "manual-era", label: "Manual ERA", icon: ReceiptText },
  { key: "cms1500", label: "CMS-1500 Claim Form", icon: FileStack },
];

/* ---------------------------------------------------------------
   MOCK DATA (placeholder — swap for Supabase / clearinghouse later)
----------------------------------------------------------------*/
const PATIENTS = [
  { name: "R. Alvarez", dob: "04/11/1988", policy: "MHP-88213", payer: "Meridian Health Plan", status: "Eligible" },
  { name: "T. Osei", dob: "09/02/1991", policy: "XOG-55219", payer: "Blue Cross Community", status: "Eligible" },
  { name: "J. Park", dob: "01/17/2003", policy: "IL-30218", payer: "Illinois Medicaid", status: "Not Eligible" },
  { name: "M. Duval", dob: "06/29/1975", policy: "CC-88120", payer: "CountyCare", status: "Eligible" },
  { name: "S. Whitfield", dob: "11/05/1969", policy: "MED-90211", payer: "Medicare", status: "Eligible" },
];

const CLAIMS = [
  { id: "C-1042", dos: "08/12/2026", client: "R. Alvarez", payer: "Meridian Health Plan", cpt: "99213", amount: 150, status: "Ready" },
  { id: "C-1041", dos: "08/12/2026", client: "T. Osei", payer: "Blue Cross Community", cpt: "99232", amount: 120, status: "Submitted" },
  { id: "C-1039", dos: "08/11/2026", client: "M. Duval", payer: "CountyCare", cpt: "90791", amount: 260, status: "Acknowledged" },
  { id: "C-1035", dos: "08/09/2026", client: "S. Whitfield", payer: "Medicare", cpt: "99396", amount: 210, status: "Settled" },
];

const STAFF = [
  { name: "Neha Asif", email: "neha@nehanielrcm.com", role: "Super Admin", access: "Full access", active: true },
  { name: "J. Reed", email: "jreed@nehanielrcm.com", role: "Eligibility Editor", access: "Eligibility + claims", active: true },
  { name: "R. Provider", email: "rprovider@nehanielrcm.com", role: "Provider", access: "Read only", active: false },
];

const EMAIL_HIST = [
  { subject: "OTP For Login", to: "neha@nehanielrcm.com", status: "Sent", when: "08/14/2026 09:12 AM" },
  { subject: "Eligibility Notification", to: "j.park@example.com", status: "Sent", when: "08/13/2026 04:03 PM" },
  { subject: "Password Reset Request", to: "rprovider@nehanielrcm.com", status: "Sent", when: "08/12/2026 11:40 AM" },
];

const MESSAGE_HIST = [
  { to: "+1 (773) 555-0110", body: "Dear R. Alvarez, your visit is confirmed.", status: "Delivered", when: "08/14/2026 08:02 AM" },
  { to: "+1 (872) 555-0199", body: "Dear J. Park, your claim requires payment.", status: "Failed", when: "08/13/2026 03:14 PM" },
];

const TEMPLATES = [
  { name: "OTP Email Template", subject: "OTP For Login" },
  { name: "Claims Management Notification", subject: "Eligibility Notification" },
  { name: "Non-Eligible Claim Submission", subject: "Service Details and Payment Link" },
];

const NON_ELIGIBLE = [
  { id: 402, dos: "08/09/2026", client: "J. Park", payer: "Illinois Medicaid", amount: 250, status: "Unpaid" },
  { id: 398, dos: "08/05/2026", client: "D. Marsh", payer: "Aetna Better Health", amount: 1000, status: "Unpaid" },
];

const STAT_TONE = {
  Eligible: "bg-emerald-800/10 text-emerald-800",
  "Not Eligible": "bg-orange-800/10 text-orange-800",
  Ready: "bg-slate-600/10 text-slate-600",
  Submitted: "bg-amber-800/10 text-amber-800",
  Acknowledged: "bg-emerald-800/10 text-emerald-800",
  Settled: "bg-slate-900/8 text-slate-900/70",
  Unpaid: "bg-orange-800/10 text-orange-800",
  Sent: "bg-emerald-800/10 text-emerald-800",
  Delivered: "bg-emerald-800/10 text-emerald-800",
  Failed: "bg-orange-800/10 text-orange-800",
};

function Pill({ children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${STAT_TONE[children] || "bg-black/5 text-black/60"}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white border border-stone-300 rounded-lg ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between mb-5">
      <div>
        <div className="text-[11px] uppercase tracking-[0.16em] text-emerald-800 font-semibold mb-1" style={{ fontFamily: "Inter" }}>
          {eyebrow}
        </div>
        <h1 className="text-[26px] text-slate-900" style={{ fontFamily: "Fraunces", fontWeight: 600 }}>
          {title}
        </h1>
      </div>
      {action}
    </div>
  );
}

function Toolbar({ children }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">{children}</div>
  );
}

function TInput({ placeholder, icon: Icon = Search, className = "", value, onChange }) {
  return (
    <div className={`relative ${className}`}>
      <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35" />
      <input
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="pl-8 pr-3 py-2 text-sm rounded-md border border-stone-300 bg-stone-50 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 w-full"
      />
    </div>
  );
}

function TSelect({ placeholder }) {
  return (
    <div className="relative">
      <select className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-stone-300 bg-stone-50 outline-none focus:border-emerald-800 text-black/60">
        <option>{placeholder}</option>
      </select>
      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-black/35 pointer-events-none" />
    </div>
  );
}

function Table({ head, rows }) {
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-300">
              {head.map((h) => (
                <th key={h} className="text-left font-semibold text-black/50 uppercase tracking-wide text-[10.5px] px-4 py-3 whitespace-nowrap" style={{ fontFamily: "Inter" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------
   SIGNATURE ELEMENT: the Ledger Strip
   A running stamped-ledger ribbon across the dashboard header —
   evokes a physical remittance ledger, tying the visual identity
   to what an RCM app actually does: reconcile money.
----------------------------------------------------------------*/
function LedgerStrip() {
  const entries = [
    { label: "Billed", value: "$603,070.00" },
    { label: "Collected", value: "$340,658.36" },
    { label: "Outstanding", value: "$28,764.61" },
    { label: "Eligible patients", value: "1,534" },
    { label: "Claims settled", value: "7,441" },
  ];
  return (
    <div className="relative overflow-hidden rounded-lg bg-slate-950 text-stone-100 px-5 py-3 mb-6">
      <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-stone-100/45 mb-2" style={{ fontFamily: "Inter" }}>
        <Stamp size={12} /> Ledger — live as of today
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        {entries.map((e) => (
          <div key={e.label} className="flex items-baseline gap-2">
            <span className="text-[11px] text-stone-100/50" style={{ fontFamily: "Inter" }}>{e.label}</span>
            <span className="text-[15px]" style={{ fontFamily: "IBM Plex Mono", fontWeight: 600 }}>{e.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, tone = "teal" }) {
  const toneMap = {
    teal: "text-emerald-800",
    rust: "text-orange-800",
    steel: "text-slate-600",
  };
  return (
    <Card className="px-5 py-4">
      <div className="text-[11px] uppercase tracking-wide text-black/45 mb-1" style={{ fontFamily: "Inter" }}>{label}</div>
      <div className={`text-2xl ${toneMap[tone]}`} style={{ fontFamily: "IBM Plex Mono", fontWeight: 600 }}>{value}</div>
    </Card>
  );
}

/* ---------------------------------------------------------------
   LOGIN SCREEN
   Demo-only auth (no backend yet) — any email/password combo works
   so you can click through the app. Real auth plugs in with Supabase.
----------------------------------------------------------------*/
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!email.trim() || !password.trim()) {
      setError("Enter an email and password to continue.");
      return;
    }
    setError("");
    onLogin(email);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-start justify-center px-4 py-10 overflow-y-auto" style={{ fontFamily: "Inter" }}>
      <link rel="stylesheet" href={FONT_LINK} />
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/40 mb-1">nehanielrcm.com</div>
          <div className="text-2xl text-white" style={{ fontFamily: "Fraunces", fontWeight: 600 }}>Nehaniel RCM</div>
        </div>
        <div className="bg-stone-100 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold uppercase tracking-wide mb-1">
            <Lock size={13} /> Staff sign in
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              type="email"
              className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-white outline-none focus:border-emerald-800"
              placeholder="you@nehanielrcm.com"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              type="password"
              className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-white outline-none focus:border-emerald-800"
              placeholder="••••••••"
            />
          </div>
          {error && <div className="text-orange-800 text-xs">{error}</div>}
          <button
            type="button"
            onClick={submit}
            className="w-full bg-emerald-800 text-white text-sm font-semibold py-3 rounded-md active:bg-emerald-900 transition cursor-pointer"
          >
            Sign in
          </button>
          <div className="text-center text-[11px] text-black/35 pt-1 pb-1">
            Demo mode — any email + password gets you in. Real auth connects later.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   CMS-1500 CLAIM FORM
   The standard health insurance claim form. Fully editable, held
   in local state. "Submit" pushes it into Claims Processing as a
   new Ready-to-bill claim (mock — no clearinghouse wired up yet).
----------------------------------------------------------------*/
function FormField({ label, value, onChange, placeholder, half }) {
  return (
    <div className={half ? "" : "col-span-2"}>
      <label className="text-[10.5px] font-semibold text-black/45 uppercase tracking-wide">{label}</label>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50 outline-none focus:border-emerald-800 focus:bg-white"
      />
    </div>
  );
}

function CMS1500Form() {
  const blankLine = () => ({ dos: "", pos: "", cpt: "", modifier: "", diagPointer: "", charges: "", units: "1" });

  const [patient, setPatient] = useState({ name: "", dob: "", sex: "", address: "", phone: "" });
  const [insured, setInsured] = useState({ name: "", policyId: "", payer: "", planName: "", relationship: "Self" });
  const [diagnoses, setDiagnoses] = useState({ A: "", B: "", C: "", D: "" });
  const [lines, setLines] = useState([blankLine()]);
  const [provider, setProvider] = useState({ billingName: "", npi: "", taxId: "", address: "" });
  const [submitted, setSubmitted] = useState(false);

  const setPatientField = (k) => (e) => setPatient((p) => ({ ...p, [k]: e.target.value }));
  const setInsuredField = (k) => (e) => setInsured((p) => ({ ...p, [k]: e.target.value }));
  const setDiagField = (k) => (e) => setDiagnoses((p) => ({ ...p, [k]: e.target.value }));
  const setProviderField = (k) => (e) => setProvider((p) => ({ ...p, [k]: e.target.value }));

  const setLineField = (i, k) => (e) => {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, [k]: e.target.value } : l)));
  };
  const addLine = () => setLines((prev) => [...prev, blankLine()]);
  const removeLine = (i) => setLines((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));

  const totalCharges = lines.reduce((sum, l) => sum + (parseFloat(l.charges) || 0), 0);

  const submit = () => {
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3500);
  };

  const reset = () => {
    setPatient({ name: "", dob: "", sex: "", address: "", phone: "" });
    setInsured({ name: "", policyId: "", payer: "", planName: "", relationship: "Self" });
    setDiagnoses({ A: "", B: "", C: "", D: "" });
    setLines([blankLine()]);
    setProvider({ billingName: "", npi: "", taxId: "", address: "" });
  };

  return (
    <div>
      <SectionHeader eyebrow="Claim submission" title="CMS-1500 Claim Form" />

      {submitted && (
        <div className="mb-5 bg-emerald-800/10 border border-emerald-800/30 text-emerald-800 text-sm font-medium rounded-md px-4 py-3 flex items-center gap-2">
          <Send size={14} /> Claim captured — ready to route to a clearinghouse once one is connected.
        </div>
      )}

      <div className="space-y-5 max-w-4xl">
        {/* Patient */}
        <Card className="p-5">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-3">1 · Patient information</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FormField label="Patient name" value={patient.name} onChange={setPatientField("name")} placeholder="Last, First" half />
            <FormField label="Date of birth" value={patient.dob} onChange={setPatientField("dob")} placeholder="MM/DD/YYYY" half />
            <FormField label="Sex" value={patient.sex} onChange={setPatientField("sex")} placeholder="M / F" half />
            <FormField label="Phone" value={patient.phone} onChange={setPatientField("phone")} placeholder="(xxx) xxx-xxxx" half />
            <div className="col-span-2 md:col-span-4">
              <FormField label="Patient address" value={patient.address} onChange={setPatientField("address")} placeholder="Street, City, State, ZIP" />
            </div>
          </div>
        </Card>

        {/* Insured */}
        <Card className="p-5">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-3">1a-11 · Insured / payer information</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FormField label="Insured name" value={insured.name} onChange={setInsuredField("name")} placeholder="Last, First" half />
            <FormField label="Policy / ID #" value={insured.policyId} onChange={setInsuredField("policyId")} placeholder="Policy number" half />
            <FormField label="Payer" value={insured.payer} onChange={setInsuredField("payer")} placeholder="Insurance company" half />
            <FormField label="Plan name" value={insured.planName} onChange={setInsuredField("planName")} placeholder="Plan / program name" half />
            <div>
              <label className="text-[10.5px] font-semibold text-black/45 uppercase tracking-wide">Relationship to insured</label>
              <select
                value={insured.relationship}
                onChange={setInsuredField("relationship")}
                className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50 outline-none focus:border-emerald-800"
              >
                <option>Self</option>
                <option>Spouse</option>
                <option>Child</option>
                <option>Other</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Diagnosis */}
        <Card className="p-5">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-3">21 · Diagnosis / ICD-10 codes</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FormField label="A" value={diagnoses.A} onChange={setDiagField("A")} placeholder="e.g. J45.909" half />
            <FormField label="B" value={diagnoses.B} onChange={setDiagField("B")} placeholder="ICD-10 code" half />
            <FormField label="C" value={diagnoses.C} onChange={setDiagField("C")} placeholder="ICD-10 code" half />
            <FormField label="D" value={diagnoses.D} onChange={setDiagField("D")} placeholder="ICD-10 code" half />
          </div>
        </Card>

        {/* Service lines */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">24 · Service lines</div>
            <button onClick={addLine} className="text-xs text-emerald-800 font-semibold border border-emerald-800/30 rounded px-2.5 py-1 hover:bg-emerald-800/5">
              + Add line
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-black/40">
                  <th className="pb-2 pr-2">DOS</th>
                  <th className="pb-2 pr-2">POS</th>
                  <th className="pb-2 pr-2">CPT/HCPCS</th>
                  <th className="pb-2 pr-2">Modifier</th>
                  <th className="pb-2 pr-2">Diag. ptr</th>
                  <th className="pb-2 pr-2">Charges ($)</th>
                  <th className="pb-2 pr-2">Units</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="pr-2 pb-2"><input value={l.dos} onChange={setLineField(i, "dos")} placeholder="MM/DD/YYYY" className="w-28 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.pos} onChange={setLineField(i, "pos")} placeholder="11" className="w-14 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.cpt} onChange={setLineField(i, "cpt")} placeholder="99213" className="w-20 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.modifier} onChange={setLineField(i, "modifier")} placeholder="—" className="w-16 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.diagPointer} onChange={setLineField(i, "diagPointer")} placeholder="A" className="w-14 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.charges} onChange={setLineField(i, "charges")} placeholder="0.00" className="w-24 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pr-2 pb-2"><input value={l.units} onChange={setLineField(i, "units")} className="w-14 border border-stone-300 rounded px-2 py-1.5 text-xs bg-stone-50 outline-none focus:border-emerald-800" /></td>
                    <td className="pb-2">
                      <button onClick={() => removeLine(i)} className="text-xs text-orange-800/70 hover:text-orange-800">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-right text-sm mt-3 pt-3 border-t border-stone-200">
            <span className="text-black/50 mr-2">Total charges</span>
            <span className="font-semibold" style={{ fontFamily: "IBM Plex Mono" }}>${totalCharges.toFixed(2)}</span>
          </div>
        </Card>

        {/* Billing provider */}
        <Card className="p-5">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-3">33 · Billing provider</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FormField label="Billing provider name" value={provider.billingName} onChange={setProviderField("billingName")} placeholder="Practice / provider name" half />
            <FormField label="NPI" value={provider.npi} onChange={setProviderField("npi")} placeholder="10-digit NPI" half />
            <FormField label="Tax ID" value={provider.taxId} onChange={setProviderField("taxId")} placeholder="EIN / SSN" half />
            <FormField label="Address" value={provider.address} onChange={setProviderField("address")} placeholder="Billing address" half />
          </div>
        </Card>

        <div className="flex items-center gap-3 pb-6">
          <button onClick={submit} className="bg-emerald-800 text-white text-sm font-semibold px-6 py-3 rounded-md active:bg-emerald-900 transition">
            Submit claim
          </button>
          <button onClick={reset} className="text-sm text-black/50 font-medium px-4 py-3">
            Clear form
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   SCREENS
----------------------------------------------------------------*/
function Dashboard() {
  return (
    <div>
      <SectionHeader eyebrow="Overview" title="Dashboard" />
      <LedgerStrip />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Eligible patients" value="1,534" tone="teal" />
        <StatCard label="Non-eligible" value="558" tone="rust" />
        <StatCard label="Outstanding claims" value="1,403" tone="steel" />
        <StatCard label="Rejected claims" value="670" tone="rust" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="text-sm font-semibold mb-3" style={{ fontFamily: "Inter" }}>Recent eligibility checks</div>
          <div className="space-y-2.5">
            {PATIENTS.slice(0, 4).map((p) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <span>{p.name}</span>
                <Pill>{p.status}</Pill>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold mb-3" style={{ fontFamily: "Inter" }}>Recent claims</div>
          <div className="space-y-2.5">
            {CLAIMS.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span className="text-black/70" style={{ fontFamily: "IBM Plex Mono" }}>{c.id}</span>
                <span className="text-black/50 truncate mx-2 flex-1">{c.client}</span>
                <Pill>{c.status}</Pill>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function EligibilityCheck() {
  return (
    <div>
      <SectionHeader
        eyebrow="Verification"
        title="Eligibility Check Portal"
        action={<button className="text-sm bg-emerald-800 text-white px-4 py-2 rounded-md font-medium hover:bg-emerald-900 transition">Run batch check</button>}
      />
      <Toolbar>
        <TInput placeholder="Search patient" className="w-64" />
        <TSelect placeholder="Status" />
        <TSelect placeholder="Insurance provider" />
        <button className="text-sm border border-stone-300 px-3 py-2 rounded-md text-black/60">Clear</button>
      </Toolbar>
      <Table
        head={["Client", "DOB", "Policy #", "Insurance provider", "Status", "Check"]}
        rows={PATIENTS.map((p) => (
          <tr key={p.name} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium">{p.name}</td>
            <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{p.dob}</td>
            <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{p.policy}</td>
            <td className="px-4 py-3 text-black/70">{p.payer}</td>
            <td className="px-4 py-3"><Pill>{p.status}</Pill></td>
            <td className="px-4 py-3">
              <button className="text-xs text-emerald-800 font-semibold border border-emerald-800/30 rounded px-2.5 py-1 hover:bg-emerald-800/5">Check</button>
            </td>
          </tr>
        ))}
      />
    </div>
  );
}

function EligibilityHistory() {
  return (
    <div>
      <SectionHeader eyebrow="Record" title="Eligibility History Portal" />
      <Toolbar>
        <TInput placeholder="Search by name or insurance provider" className="w-80" />
        <TSelect placeholder="Billing provider" />
        <TSelect placeholder="Rendering provider" />
      </Toolbar>
      <Table
        head={["Client", "DOB", "Insurance provider", "Status", "Last checked"]}
        rows={PATIENTS.map((p) => (
          <tr key={p.name} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium">{p.name}</td>
            <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{p.dob}</td>
            <td className="px-4 py-3 text-black/70">{p.payer}</td>
            <td className="px-4 py-3"><Pill>{p.status}</Pill></td>
            <td className="px-4 py-3 text-black/50">08/14/2026</td>
          </tr>
        ))}
      />
    </div>
  );
}

const NEXT_STATUS = { Ready: "Submitted", Submitted: "Acknowledged", Acknowledged: "Settled", Settled: null };
const ACTION_LABEL = { Ready: "Submit claim", Submitted: "Mark acknowledged", Acknowledged: "Mark settled", Settled: null };

function ClaimsProcessing() {
  const [claims, setClaims] = useState(CLAIMS);
  const [tab, setTab] = useState("Ready");
  const [query, setQuery] = useState("");
  const tabs = ["Ready", "Submitted", "Acknowledged", "Settled"];

  const advance = (id) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === id && NEXT_STATUS[c.status] ? { ...c, status: NEXT_STATUS[c.status] } : c))
    );
  };

  const filtered = claims.filter(
    (c) => c.status === tab && (c.client.toLowerCase().includes(query.toLowerCase()) || c.id.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div>
      <SectionHeader eyebrow="Revenue cycle" title="Claims Processing" />
      <div className="flex gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-sm px-3.5 py-1.5 rounded-md font-medium transition ${
              tab === t ? "bg-emerald-800 text-white" : "bg-white border border-stone-300 text-black/60 hover:border-emerald-800/40"
            }`}
          >
            {t} <span className="opacity-60">({claims.filter((c) => c.status === t).length})</span>
          </button>
        ))}
      </div>
      <Toolbar>
        <TInput placeholder="Search claim or client" className="w-64" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="text-sm border border-stone-300 px-3 py-2 rounded-md text-black/60">Sync from EHR</button>
      </Toolbar>
      <Table
        head={["Claim ID", "DOS", "Client", "Payer", "CPT", "Billed amount", "Status", "Action"]}
        rows={
          filtered.length
            ? filtered.map((c) => (
                <tr key={c.id} className="border-b border-stone-200 last:border-0">
                  <td className="px-4 py-3 font-medium" style={{ fontFamily: "IBM Plex Mono" }}>{c.id}</td>
                  <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{c.dos}</td>
                  <td className="px-4 py-3">{c.client}</td>
                  <td className="px-4 py-3 text-black/70">{c.payer}</td>
                  <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{c.cpt}</td>
                  <td className="px-4 py-3" style={{ fontFamily: "IBM Plex Mono" }}>${c.amount.toFixed(2)}</td>
                  <td className="px-4 py-3"><Pill>{c.status}</Pill></td>
                  <td className="px-4 py-3">
                    {NEXT_STATUS[c.status] ? (
                      <button
                        onClick={() => advance(c.id)}
                        className="text-xs text-white bg-emerald-800 font-semibold px-2.5 py-1.5 rounded-md hover:bg-emerald-900 transition"
                      >
                        {ACTION_LABEL[c.status]}
                      </button>
                    ) : (
                      <span className="text-xs text-black/35">Complete</span>
                    )}
                  </td>
                </tr>
              ))
            : [
                <tr key="empty">
                  <td colSpan={8} className="px-4 py-10 text-center text-black/40 text-sm">
                    No claims in this stage yet.
                  </td>
                </tr>,
              ]
        }
      />
    </div>
  );
}

function NonEligible() {
  const [sent, setSent] = useState({});
  return (
    <div>
      <SectionHeader eyebrow="Follow-up" title="Non-Eligible Claims" />
      <Toolbar>
        <TInput placeholder="Search claim or client" className="w-64" />
      </Toolbar>
      <Table
        head={["Claim ID", "DOS", "Client", "Payer", "Billed amount", "Status", "Action"]}
        rows={NON_ELIGIBLE.map((c) => (
          <tr key={c.id} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium" style={{ fontFamily: "IBM Plex Mono" }}>{c.id}</td>
            <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{c.dos}</td>
            <td className="px-4 py-3">{c.client}</td>
            <td className="px-4 py-3 text-black/70">{c.payer}</td>
            <td className="px-4 py-3" style={{ fontFamily: "IBM Plex Mono" }}>${c.amount.toFixed(2)}</td>
            <td className="px-4 py-3"><Pill>{c.status}</Pill></td>
            <td className="px-4 py-3">
              {sent[c.id] ? (
                <span className="text-xs text-emerald-800 font-medium flex items-center gap-1"><Send size={11} /> Sent</span>
              ) : (
                <button
                  onClick={() => setSent((prev) => ({ ...prev, [c.id]: true }))}
                  className="text-xs text-emerald-800 font-semibold border border-emerald-800/30 rounded px-2.5 py-1 hover:bg-emerald-800/5"
                >
                  Text patient
                </button>
              )}
            </td>
          </tr>
        ))}
      />
      <div className="mt-3 text-xs text-black/40">
        "Text patient" is a mock action for now — real SMS sends once Twilio is connected.
      </div>
    </div>
  );
}

let staffCounter = 0;

function StaffManagement() {
  const [staff, setStaff] = useState(STAFF);
  const [query, setQuery] = useState("");

  const addStaff = () => {
    staffCounter += 1;
    setStaff((prev) => [
      ...prev,
      {
        name: `New Staff ${staffCounter}`,
        email: `staff${staffCounter}@nehanielrcm.com`,
        role: "Eligibility Editor",
        access: "Eligibility + claims",
        active: true,
      },
    ]);
  };

  const toggleActive = (email) => {
    setStaff((prev) => prev.map((s) => (s.email === email ? { ...s, active: !s.active } : s)));
  };

  const filtered = staff.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <SectionHeader
        eyebrow="Access"
        title="Staff Management"
        action={
          <button onClick={addStaff} className="text-sm bg-emerald-800 text-white px-4 py-2 rounded-md font-medium hover:bg-emerald-900 transition">
            Add staff member
          </button>
        }
      />
      <Toolbar>
        <TInput placeholder="Search staff" className="w-64" value={query} onChange={(e) => setQuery(e.target.value)} />
      </Toolbar>
      <Table
        head={["Username", "Email", "Active", "Permissions", "Role"]}
        rows={filtered.map((s) => (
          <tr key={s.email} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium">{s.name}</td>
            <td className="px-4 py-3 text-black/60">{s.email}</td>
            <td className="px-4 py-3">
              <button
                onClick={() => toggleActive(s.email)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${s.active ? "text-emerald-800" : "text-black/35"}`}
              >
                <CircleDot size={11} /> {s.active ? "Active" : "Inactive"}
              </button>
            </td>
            <td className="px-4 py-3 text-black/60">{s.access}</td>
            <td className="px-4 py-3 text-xs text-black/60">{s.role}</td>
          </tr>
        ))}
      />
    </div>
  );
}

function EditTemplates() {
  return (
    <div>
      <SectionHeader
        eyebrow="Automation"
        title="Edit Templates"
        action={<button className="text-sm bg-emerald-800 text-white px-4 py-2 rounded-md font-medium">Add template</button>}
      />
      <Table
        head={["Template name", "Subject", "Action"]}
        rows={TEMPLATES.map((t) => (
          <tr key={t.name} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium">{t.name}</td>
            <td className="px-4 py-3 text-black/60">{t.subject}</td>
            <td className="px-4 py-3">
              <button className="text-xs text-slate-600 font-semibold flex items-center gap-1">Edit <ArrowUpRight size={12} /></button>
            </td>
          </tr>
        ))}
      />
    </div>
  );
}

function EmailHistory() {
  return (
    <div>
      <SectionHeader eyebrow="Delivery log" title="Email History" />
      <Toolbar>
        <TInput placeholder="Search by email" className="w-72" />
      </Toolbar>
      <Table
        head={["Subject", "To", "Status", "Sent"]}
        rows={EMAIL_HIST.map((e, i) => (
          <tr key={i} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 font-medium">{e.subject}</td>
            <td className="px-4 py-3 text-black/60">{e.to}</td>
            <td className="px-4 py-3"><Pill>{e.status}</Pill></td>
            <td className="px-4 py-3 text-black/50" style={{ fontFamily: "IBM Plex Mono" }}>{e.when}</td>
          </tr>
        ))}
      />
    </div>
  );
}

function MessageHistory() {
  return (
    <div>
      <SectionHeader eyebrow="Delivery log" title="Message History" />
      <Toolbar>
        <TInput placeholder="Search by phone number" className="w-72" />
      </Toolbar>
      <Table
        head={["Message", "Phone", "Status", "Sent"]}
        rows={MESSAGE_HIST.map((m, i) => (
          <tr key={i} className="border-b border-stone-200 last:border-0">
            <td className="px-4 py-3 text-black/70 max-w-xs truncate">{m.body}</td>
            <td className="px-4 py-3 text-black/60" style={{ fontFamily: "IBM Plex Mono" }}>{m.to}</td>
            <td className="px-4 py-3"><Pill>{m.status}</Pill></td>
            <td className="px-4 py-3 text-black/50" style={{ fontFamily: "IBM Plex Mono" }}>{m.when}</td>
          </tr>
        ))}
      />
    </div>
  );
}

function ManualERA() {
  return (
    <div>
      <SectionHeader eyebrow="Remittance" title="Manual ERA Entry" />
      <Card className="p-6 max-w-3xl">
        <div className="grid md:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Check number</label>
            <input className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50" placeholder="Enter check number" />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Check amount ($)</label>
            <input className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50" placeholder="0.00" />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Check date</label>
            <input type="date" className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50" />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Insurance provider</label>
            <input className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50" placeholder="Select or type provider" />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Payer code</label>
            <input className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50" placeholder="Enter payer code" />
          </div>
        </div>
        <div className="mb-5">
          <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">Notes</label>
          <textarea className="mt-1 w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-stone-50 h-20" placeholder="Enter notes" />
        </div>
        <button className="bg-emerald-800 text-white text-sm font-medium px-5 py-2.5 rounded-md hover:bg-emerald-900 transition">Save remittance</button>
      </Card>
    </div>
  );
}

const SCREENS = {
  dashboard: Dashboard,
  eligibility: EligibilityCheck,
  "eligibility-history": EligibilityHistory,
  claims: ClaimsProcessing,
  "non-eligible": NonEligible,
  staff: StaffManagement,
  templates: EditTemplates,
  "email-history": EmailHistory,
  "message-history": MessageHistory,
  "manual-era": ManualERA,
  cms1500: CMS1500Form,
};

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");

  if (!user) {
    return <LoginScreen onLogin={(email) => setUser(email)} />;
  }

  const Screen = SCREENS[active];
  const initials = user
    .split("@")[0]
    .split(/[.\s]/)
    .map((p) => p[0]?.toUpperCase())
    .slice(0, 2)
    .join("") || "NA";

  return (
    <div className="min-h-screen bg-stone-100 text-slate-900" style={{ fontFamily: "Inter" }}>
      <link rel="stylesheet" href={FONT_LINK} />
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 bg-slate-950 text-stone-100 min-h-screen flex flex-col">
          <div className="px-5 py-6 border-b border-white/10">
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-1">nehanielrcm.com</div>
            <div className="text-lg" style={{ fontFamily: "Fraunces", fontWeight: 600 }}>Nehaniel RCM</div>
          </div>
          <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
            {NAV.map((n) => {
              const Icon = n.icon;
              const isActive = active === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => setActive(n.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[13.5px] transition ${
                    isActive ? "bg-emerald-800 text-white font-medium" : "text-white/60 hover:bg-white/5 hover:text-white/90"
                  }`}
                >
                  <Icon size={15} />
                  {n.label}
                </button>
              );
            })}
          </nav>
          <div className="px-5 py-4 border-t border-white/10 text-[11px] text-white/35">
            Mock data — clearinghouse not yet connected
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-h-screen">
          <header className="flex items-center justify-between px-8 py-4 border-b border-stone-300 bg-white/60">
            <div className="text-sm text-black/40">Staff workspace</div>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs font-semibold">
                  {initials}
                </div>
                <span className="font-medium">{user}</span>
              </div>
              <button
                onClick={() => setUser(null)}
                className="flex items-center gap-1 text-xs text-black/40 hover:text-orange-800 transition"
              >
                <LogOut size={13} /> Sign out
              </button>
            </div>
          </header>
          <div className="px-8 py-7 max-w-6xl">
            <Screen />
          </div>
        </main>
      </div>
    </div>
  );
}
