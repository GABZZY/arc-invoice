export type BusinessProfile = {
  businessName: string;
  businessEmail: string;
  supportEmail: string;
  billingAddress: string;
  phoneNumber: string;
  supportPhone: string;
  alternatePhoneNumber: string;
  contactPersonName: string;
  contactPersonRole: string;
  contactPersonEmail: string;
  contactPersonPhone: string;
  website: string;
  taxNumber: string;
  arcWalletAddress: string;
  payoutNote: string;
};

export const defaultBusinessProfile: BusinessProfile = {
  businessName: "",
  businessEmail: "",
  supportEmail: "",
  billingAddress: "",
  phoneNumber: "",
  supportPhone: "",
  alternatePhoneNumber: "",
  contactPersonName: "",
  contactPersonRole: "",
  contactPersonEmail: "",
  contactPersonPhone: "",
  website: "",
  taxNumber: "",
  arcWalletAddress: "",
  payoutNote: ""
};

export const BUSINESS_PROFILE_STORAGE_KEY = "arcinvoice.business-profile";

export function readBusinessProfile(): BusinessProfile {
  if (typeof window === "undefined") {
    return defaultBusinessProfile;
  }

  const rawProfile = window.localStorage.getItem(BUSINESS_PROFILE_STORAGE_KEY);

  if (!rawProfile) {
    return defaultBusinessProfile;
  }

  try {
    const parsedProfile = JSON.parse(rawProfile) as Partial<BusinessProfile>;

    return {
      ...defaultBusinessProfile,
      ...parsedProfile
    };
  } catch {
    return defaultBusinessProfile;
  }
}

export function saveBusinessProfile(profile: BusinessProfile) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(BUSINESS_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}