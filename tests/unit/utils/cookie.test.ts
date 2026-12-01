import type { Response } from "express";
import { hapusCookieRefresh, NAMA_COOKIE_REFRESH, setCookieRefresh } from "../../../src/utils/cookie";

function resPalsu() {
  const res = { cookie: jest.fn(), clearCookie: jest.fn() };
  return { res, asRes: res as unknown as Response };
}

describe("utils/cookie (refresh token di cookie httpOnly)", () => {
  it("setCookieRefresh: httpOnly, sameSite strict, path /api/v1/auth, umur 7 hari", () => {
    const { res, asRes } = resPalsu();

    setCookieRefresh(asRes, "TOKEN");

    expect(res.cookie).toHaveBeenCalledTimes(1);
    const [nama, nilai, opsi] = res.cookie.mock.calls[0];
    expect(nama).toBe(NAMA_COOKIE_REFRESH);
    expect(nilai).toBe("TOKEN");
    expect(opsi).toMatchObject({
      httpOnly: true,
      sameSite: "strict",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    expect(typeof opsi.secure).toBe("boolean");
  });

  it("hapusCookieRefresh: memakai atribut yang sama (terutama path) agar browser benar-benar menghapus", () => {
    const { res, asRes } = resPalsu();
    setCookieRefresh(asRes, "TOKEN");
    hapusCookieRefresh(asRes);

    const opsiSet = res.cookie.mock.calls[0][2];
    const [nama, opsiHapus] = res.clearCookie.mock.calls[0];
    expect(nama).toBe(NAMA_COOKIE_REFRESH);
    expect(opsiHapus).toMatchObject({ httpOnly: true, sameSite: "strict", path: "/api/v1/auth" });
    expect(opsiHapus.path).toBe(opsiSet.path);
    expect(opsiHapus).not.toHaveProperty("maxAge");
  });
});
