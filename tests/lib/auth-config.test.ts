import { describe, it, expect } from "vitest";
import { authConfig } from "@/lib/auth.config";

describe("authConfig.authorized redirect logic", () => {
  const authorized = authConfig.callbacks?.authorized;
  if (!authorized) {
    throw new Error("authConfig.callbacks.authorized is not defined");
  }

  const createRequest = (pathname: string) => ({
    nextUrl: new URL(`http://localhost:3000${pathname}`),
  });

  it("should redirect OWNER or STAFF to /admin when accessing /tai-khoan/dang-nhap", async () => {
    const auth = { user: { id: "1", role: "OWNER", status: "ACTIVE" } } as any;
    const request = createRequest("/tai-khoan/dang-nhap") as any;

    const res = await (authorized as any)({ auth, request });
    expect(res).toBeInstanceOf(Response);
    if (res instanceof Response) {
      expect(res.headers.get("location")).toBe("http://localhost:3000/admin");
    }
  });

  it("should redirect OWNER or STAFF to /admin when accessing /tai-khoan", async () => {
    const auth = { user: { id: "2", role: "STAFF", status: "ACTIVE" } } as any;
    const request = createRequest("/tai-khoan") as any;

    const res = await (authorized as any)({ auth, request });
    expect(res).toBeInstanceOf(Response);
    if (res instanceof Response) {
      expect(res.headers.get("location")).toBe("http://localhost:3000/admin");
    }
  });

  it("should redirect logged-in CUSTOMER to /tai-khoan when visiting /tai-khoan/dang-nhap", async () => {
    const auth = { user: { id: "3", role: "CUSTOMER", status: "ACTIVE" } } as any;
    const request = createRequest("/tai-khoan/dang-nhap") as any;

    const res = await (authorized as any)({ auth, request });
    expect(res).toBeInstanceOf(Response);
    if (res instanceof Response) {
      expect(res.headers.get("location")).toBe("http://localhost:3000/tai-khoan");
    }
  });

  it("should allow logged-in CUSTOMER to access /tai-khoan", async () => {
    const auth = { user: { id: "3", role: "CUSTOMER", status: "ACTIVE" } } as any;
    const request = createRequest("/tai-khoan") as any;

    const res = await (authorized as any)({ auth, request });
    expect(res).toBe(true);
  });

  it("should redirect unauthenticated user to /tai-khoan/dang-nhap when visiting /tai-khoan", async () => {
    const auth = null;
    const request = createRequest("/tai-khoan") as any;

    const res = await (authorized as any)({ auth, request });
    expect(res).toBeInstanceOf(Response);
    if (res instanceof Response) {
      expect(res.headers.get("location")).toBe("http://localhost:3000/tai-khoan/dang-nhap");
    }
  });
});
