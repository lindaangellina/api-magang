import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sukses, dibuat } from "../utils/response";
import { authService } from "../services";
import { API_PREFIX } from "../config/constants";
import { ambilDto } from "../middlewares/validasi.middleware";
import { RegisterDto, LoginDto } from "../dto/auth.dto";
import { serialisasi } from "../utils/serialisasi";
import { PesertaResponseDto } from "../dto/response/peserta.response";
import { UnauthorizedError } from "../utils/AppError";
import { NAMA_COOKIE_REFRESH, hapusCookieRefresh, setCookieRefresh } from "../utils/cookie";

// req.cookies bertipe any: tampung ke unknown lalu periksa, seperti input tak tepercaya lainnya
function bacaCookieRefresh(req: Request): string | null {
  const token: unknown = req.cookies?.[NAMA_COOKIE_REFRESH];
  return typeof token === "string" && token !== "" ? token : null;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const dto = ambilDto<RegisterDto>(req);
  // konfirmasiPassword hanya untuk validasi: sengaja TIDAK diteruskan ke service
  const hasil = await authService.register({
    nama: dto.nama,
    sekolah: dto.sekolah,
    email: dto.email,
    password: dto.password,
  });
  dibuat(
    res,
    serialisasi(PesertaResponseDto, hasil),
    "Registrasi berhasil",
    `${API_PREFIX}/peserta/${hasil.id}`
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = ambilDto<LoginDto>(req);
  const { accessToken, refreshToken, peserta } = await authService.login(data);

  setCookieRefresh(res, refreshToken); // refresh token HANYA lewat cookie httpOnly
  sukses(
    res,
    { accessToken, peserta: serialisasi(PesertaResponseDto, peserta) }, // tidak ada lagi refreshToken di body
    "Login berhasil"
  );
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = bacaCookieRefresh(req);
  if (token === null) throw new UnauthorizedError("Sesi tidak ditemukan, silakan login");

  const hasil = await authService.refresh(token); // { accessToken }
  sukses(res, hasil, "Access token berhasil diperbarui");
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = bacaCookieRefresh(req);
  if (token !== null) await authService.logout(token); // cabut dari database

  hapusCookieRefresh(res); // hapus cookie di browser (idempoten: tanpa cookie pun tetap 204)
  res.status(204).send();
});
