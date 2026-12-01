import dotenv from "dotenv";
dotenv.config();

function wajibAda(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai) {
    throw new Error(`Environment variable ${nama} wajib diisi di file .env`);
  }
  return nilai;
}

function opsional(nama: string, bawaan: string): string {
  return process.env[nama] ?? bawaan;
}

export const config = {
  app: {
    name: opsional("APP_NAME", "API Magang Batch 4"),
    port: Number(opsional("PORT", "3000")),
    env: opsional("NODE_ENV", "development"),
  },
  db: {
    host: opsional("DB_HOST", "localhost"),
    port: Number(opsional("DB_PORT", "5432")),
    name: wajibAda("DB_NAME"),
    user: wajibAda("DB_USER"),
    password: wajibAda("DB_PASSWORD"),
  },
  jwt: {
    secret: wajibAda("JWT_SECRET"),
    expiresIn: opsional("JWT_EXPIRES_IN", "15m"),
    // Umur access token bisa diatur sendiri (mis. 10s saat menguji penyegaran otomatis).
    // Bila tidak diisi, memakai JWT_EXPIRES_IN yang sudah ada.
    accessExpiresIn: opsional("JWT_ACCESS_EXPIRES_IN", opsional("JWT_EXPIRES_IN", "15m")),
    refreshSecret: wajibAda("JWT_REFRESH_SECRET"),
    refreshExpiresIn: opsional("JWT_REFRESH_EXPIRES_IN", "7d"),
  },
  cookie: {
    // Produksi: wajib secure (HTTPS). Jika kelak menjalankan mode production di http://localhost
    // (Minggu 24), atur COOKIE_SECURE=false agar cookie tetap diterima browser.
    // isProd belum terdefinisi di titik ini, jadi NODE_ENV dibaca langsung.
    secure: opsional("COOKIE_SECURE", process.env.NODE_ENV === "production" ? "true" : "false") === "true",
  },
  cors: {
    origins: opsional("CORS_ORIGINS", "http://localhost:5173")
      .split(",")
      .map((o) => o.trim()),
  },
  docs: {
    // Dokumentasi aktif di development, MATI di production kecuali sengaja dinyalakan
    enabled:
      opsional("DOCS_ENABLED", process.env.NODE_ENV === "production" ? "false" : "true") === "true",
  },
} as const;

export const isDev = config.app.env === "development";
export const isProd = config.app.env === "production";