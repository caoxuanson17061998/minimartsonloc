// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Pagination, generatePaginationPages } from "@/components/ui/pagination";

describe("Pagination and generatePaginationPages helper", () => {
  it("should generate all pages when totalPages <= 7", () => {
    expect(generatePaginationPages(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(generatePaginationPages(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("should generate starting ellipsis when page is at the beginning", () => {
    expect(generatePaginationPages(2, 10)).toEqual([1, 2, 3, 4, 5, "...", 10]);
  });

  it("should generate ending ellipsis when page is at the end", () => {
    expect(generatePaginationPages(9, 10)).toEqual([1, "...", 6, 7, 8, 9, 10]);
  });

  it("should generate middle ellipsis when page is in the middle", () => {
    expect(generatePaginationPages(5, 10)).toEqual([1, "...", 4, 5, 6, "...", 10]);
  });

  it("should return null if totalPages <= 1 and items <= pageSize", () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        totalPages={1}
        totalItems={5}
        pageSize={10}
        onPageChange={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("should render pagination info and buttons properly", () => {
    const handlePageChange = vi.fn();
    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        itemLabel="sản phẩm"
        onPageChange={handlePageChange}
      />
    );

    // Verify info text
    expect(screen.getByText(/Hiển thị/i)).toBeDefined();
    expect(screen.getByText("11")).toBeDefined();
    expect(screen.getByText("20")).toBeDefined();
    expect(screen.getByText("50")).toBeDefined();
    expect(screen.getByText(/sản phẩm/i)).toBeDefined();

    // Verify previous and next buttons
    const prevBtn = screen.getByLabelText("Trang trước") as HTMLButtonElement;
    const nextBtn = screen.getByLabelText("Trang sau") as HTMLButtonElement;
    expect(prevBtn.disabled).toBe(false);
    expect(nextBtn.disabled).toBe(false);

    // Click next page
    fireEvent.click(nextBtn);
    expect(handlePageChange).toHaveBeenCalledWith(3);

    // Click prev page
    fireEvent.click(prevBtn);
    expect(handlePageChange).toHaveBeenCalledWith(1);

    // Click direct page number 4
    const page4Btn = screen.getByRole("button", { name: "4" });
    fireEvent.click(page4Btn);
    expect(handlePageChange).toHaveBeenCalledWith(4);
  });

  it("should disable Previous on first page and Next on last page", () => {
    const { rerender } = render(
      <Pagination
        currentPage={1}
        totalPages={3}
        onPageChange={vi.fn()}
      />
    );

    const prevBtn = screen.getByLabelText("Trang trước") as HTMLButtonElement;
    const nextBtn = screen.getByLabelText("Trang sau") as HTMLButtonElement;
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);

    rerender(
      <Pagination
        currentPage={3}
        totalPages={3}
        onPageChange={vi.fn()}
      />
    );

    expect((screen.getByLabelText("Trang trước") as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByLabelText("Trang sau") as HTMLButtonElement).disabled).toBe(true);
  });
});
