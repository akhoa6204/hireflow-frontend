import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HiredBar, PipelineBar } from "../src/components/erp";
import { downloadCsv } from "../src/lib/csv";

afterEach(cleanup);

describe("positions screen helpers", () => {
  it("summarises the active pipeline stages", () => {
    render(<PipelineBar counts={{ SCREENING: 5, INTERVIEW: 3, OFFER: 1 }} total={11} />);
    expect(screen.getByText("5 · 3 · 0 · 1 · 11 hồ sơ")).toBeTruthy();
    render(<HiredBar hired={1} quota={3} />);
    expect(screen.getByText("1/3")).toBeTruthy();
  });

  it("exports CSV with a BOM, quoting and formula protection", async () => {
    let blob: Blob | undefined;
    const create = vi.fn((value: Blob) => {
      blob = value;
      return "blob:x";
    });
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    downloadCsv("x.csv", ["Mã", "Vị trí"], [["=HYPERLINK(1)", 'Dev, "Senior"']]);
    expect(click).toHaveBeenCalled();
    const bytes = new Uint8Array(await blob!.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain(`'=HYPERLINK(1),"Dev, ""Senior"""`);
  });
});
