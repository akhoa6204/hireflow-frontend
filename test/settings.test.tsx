import { describe, expect, it } from "vitest";
import { readiness } from "../src/pages/system-config/settings-model";

describe("system settings", () => {
  it("labels integration readiness", () => {
    expect(readiness(undefined)).toEqual(["gray", "Đang kiểm tra"]);
    expect(readiness({ enabled: false, configured: true })).toEqual(["gray", "Đã tắt"]);
    expect(readiness({ enabled: true, configured: false })).toEqual(["amber", "Thiếu cấu hình"]);
    expect(readiness({ enabled: true, configured: true })).toEqual(["green", "Sẵn sàng"]);
  });
});
