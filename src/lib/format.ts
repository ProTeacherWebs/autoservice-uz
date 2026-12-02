import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUzs(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const formatted = new Intl.NumberFormat("ru-RU").format(safeAmount);
  return `${formatted} сум`;
}

export function extractUzDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("998")) {
    return digits.slice(0, 12);
  }
  if (digits.startsWith("8") && digits.length >= 10) {
    return ("998" + digits.slice(1)).slice(0, 12);
  }
  return ("998" + digits).slice(0, 12);
}

export function formatUzPhone(raw: string): string {
  const digits = extractUzDigits(raw);
  const local = digits.slice(3);

  if (local.length === 0) return "+998 (";
  if (local.length <= 2) return `+998 (${local}`;
  if (local.length <= 5) return `+998 (${local.slice(0, 2)}) ${local.slice(2)}`;
  if (local.length <= 7) {
    return `+998 (${local.slice(0, 2)}) ${local.slice(2, 5)}-${local.slice(5)}`;
  }
  return `+998 (${local.slice(0, 2)}) ${local.slice(2, 5)}-${local.slice(5, 7)}-${local.slice(7, 9)}`;
}

export function isValidUzPhone(phone: string): boolean {
  return /^\+998 \(\d{2}\) \d{3}-\d{2}-\d{2}$/.test(phone.trim());
}

export function formatDurationMin(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours} ч` : `${hours} ч ${rem} мин`;
}
