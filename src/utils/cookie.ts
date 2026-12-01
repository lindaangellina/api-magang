import type { CookieOptions, Response } from "express";
import { config } from "../config/env.config";
import { API_PREFIX } from "../config/constants";

export const NAMA_COOKIE_REFRESH = "refreshToken";
const TUJUH_HARI_MS = 7 * 24 * 60 * 60 * 1000;

// SATU objek opsi dipakai untuk membuat DAN menghapus cookie:
// clearCookie gagal menghapus bila atribut (terutama path) berbeda dari saat cookie dibuat.
const opsiDasar: CookieOptions = {
  httpOnly: true, // tidak terbaca JavaScript (document.cookie)
  secure: config.cookie.secure, // produksi: hanya lewat HTTPS
  sameSite: "strict", // tidak ikut terkirim pada permintaan lintas situs (mitigasi CSRF)
  path: `${API_PREFIX}/auth`, // hanya dikirim ke endpoint auth, bukan ke semua endpoint
};

export function setCookieRefresh(res: Response, token: string): void {
  res.cookie(NAMA_COOKIE_REFRESH, token, { ...opsiDasar, maxAge: TUJUH_HARI_MS });
}

export function hapusCookieRefresh(res: Response): void {
  res.clearCookie(NAMA_COOKIE_REFRESH, opsiDasar);
}
