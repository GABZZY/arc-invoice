"use client";

import { useEffect, useState } from "react";
import {
  defaultBusinessProfile,
  readBusinessProfile,
  saveBusinessProfile,
  type BusinessProfile
} from "@/lib/utils/profile-storage";

export default function ProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile>(defaultBusinessProfile);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setProfile(readBusinessProfile());
    setIsLoaded(true);
  }, []);

  const updateField = (field: keyof BusinessProfile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setIsSaved(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveBusinessProfile(profile);
    setIsSaved(true);
  };

  return (
    <main className="space-y-8 pb-10">
      <section className="rounded-[20px] border border-[#e5e7eb] bg-white p-8 text-[#1d2027] shadow-[0_14px_32px_rgba(24,27,35,.06)] sm:p-10">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#7478bc]">Business profile</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Keep your invoice identity accurate</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#747984]">
          Save the business, payout, and contact details that should appear automatically whenever you create and send invoices.
        </p>
      </section>

      <form className="grid gap-6 app-surface p-6 lg:grid-cols-2" onSubmit={handleSubmit}>
        <section className="grid gap-4 border border-[#c9d1c8] bg-[#f7f7f2] p-5 lg:col-span-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">1 · Company</p>
            <h2 className="mt-2 text-base font-semibold text-[#163026]">Business identity</h2>
            <p className="text-sm text-[#607168]">Primary details customers use to identify and reach your business.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <label className="app-label">
              Business name
              <input className="app-input" onChange={(event) => updateField("businessName", event.target.value)} placeholder="Gabriel Studio" value={profile.businessName} />
            </label>
            <label className="app-label">
              Business email
              <input className="app-input" onChange={(event) => updateField("businessEmail", event.target.value)} placeholder="hello@studio.com" type="email" value={profile.businessEmail} />
            </label>
            <label className="app-label">
              Support email
              <input className="app-input" onChange={(event) => updateField("supportEmail", event.target.value)} placeholder="support@studio.com" type="email" value={profile.supportEmail} />
            </label>
            <label className="app-label">
              Website
              <input className="app-input" onChange={(event) => updateField("website", event.target.value)} placeholder="https://yourbusiness.com" value={profile.website} />
            </label>
            <label className="app-label md:col-span-2 lg:col-span-3">
              Billing address
              <input className="app-input" onChange={(event) => updateField("billingAddress", event.target.value)} placeholder="12 Admiralty Way, Lekki, Lagos" value={profile.billingAddress} />
            </label>
            <label className="app-label">
              Primary phone number
              <input className="app-input" onChange={(event) => updateField("phoneNumber", event.target.value)} placeholder="+234 800 000 0000" value={profile.phoneNumber} />
            </label>
            <label className="app-label">
              Support phone number
              <input className="app-input" onChange={(event) => updateField("supportPhone", event.target.value)} placeholder="+234 802 222 2222" value={profile.supportPhone} />
            </label>
            <label className="app-label">
              Alternate phone number
              <input className="app-input" onChange={(event) => updateField("alternatePhoneNumber", event.target.value)} placeholder="+234 801 111 1111" value={profile.alternatePhoneNumber} />
            </label>
            <label className="app-label">
              Tax number
              <input className="app-input" onChange={(event) => updateField("taxNumber", event.target.value)} placeholder="TIN-20485" value={profile.taxNumber} />
            </label>
          </div>
        </section>

        <section className="grid gap-4 border border-[#c9d1c8] bg-[#f7f7f2] p-5 lg:col-span-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">2 · Contacts</p>
            <h2 className="mt-2 text-base font-semibold text-[#163026]">Main contact person</h2>
            <p className="text-sm text-[#607168]">Add the key person customers or partners should contact.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="app-label">
              Contact person name
              <input className="app-input" onChange={(event) => updateField("contactPersonName", event.target.value)} placeholder="Gabriel Igwegbe" value={profile.contactPersonName} />
            </label>
            <label className="app-label">
              Contact person role
              <input className="app-input" onChange={(event) => updateField("contactPersonRole", event.target.value)} placeholder="Founder / Finance Lead" value={profile.contactPersonRole} />
            </label>
            <label className="app-label">
              Contact person email
              <input className="app-input" onChange={(event) => updateField("contactPersonEmail", event.target.value)} placeholder="gabriel@studio.com" type="email" value={profile.contactPersonEmail} />
            </label>
            <label className="app-label">
              Contact person phone
              <input className="app-input" onChange={(event) => updateField("contactPersonPhone", event.target.value)} placeholder="+234 803 333 3333" value={profile.contactPersonPhone} />
            </label>
            <label className="app-label md:col-span-2">
              Arc wallet address
              <input className="app-input" onChange={(event) => updateField("arcWalletAddress", event.target.value)} placeholder="0x..." value={profile.arcWalletAddress} />
            </label>
            <label className="app-label md:col-span-2">
              Payout note
              <textarea className="app-input min-h-28" onChange={(event) => updateField("payoutNote", event.target.value)} placeholder="Preferred payout instructions, business hours, or settlement note." value={profile.payoutNote} />
            </label>
          </div>
        </section>

        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#dfe2e7] bg-[#fafafb] p-4 text-sm text-[#747984] lg:col-span-2">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <span>{isLoaded ? "Your profile is stored locally in this browser for quick invoice setup." : "Loading saved profile..."}</span>
            <button className="pi-button px-5 py-3" type="submit">
              Save profile
            </button>
          </div>
          {isSaved ? <p className="text-sm text-[#35674e]">Profile saved successfully.</p> : null}
        </div>
      </form>
    </main>
  );
}
