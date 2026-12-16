import { ENCRYPTION_STATUSES } from "./constants";

export interface GeoInfo {
  success?: boolean;
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  country_code?: string;
  latitude?: number;
  longitude?: number;
  timezone?: { id: string };
  connection?: { isp: string };
}

export type IpInfo = Partial<GeoInfo> & { ip: string };

export type EncryptionStatus = (typeof ENCRYPTION_STATUSES)[number];

export interface CheckEncryptionResponse {
  ip: string | null;
  encrypted: boolean;
  encryptionStatus?: EncryptionStatus;
}

export type Pair = { phone: string; imei: string };

export type StatusType =
  | "pending_payment"
  | "payment_verified"
  | "processing"
  | "completed"
  | "expired"
  | "cancelled"
  | "not_started"
  | "failed";

export type PaymentMethod = "cards" | "credit";

export type UploadItem = {
  id: number;
  preview: string;
  serial: string;
  amount: string;
};

export interface IpWhoResponse {
  success: boolean;
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  connection?: {
    isp?: string;
  };
}

export type IdentifiedDevice = {
  phone: string;
  tac: string;
  imei: string;
  manufacturer: string;
  model: string;
  price: number;
  currency: string;
};
