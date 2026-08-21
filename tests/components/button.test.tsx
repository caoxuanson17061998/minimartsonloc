// @vitest-environment jsdom
import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button component", () => {
  it("renders a standard button by default", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: /click me/i });
    expect(button).toBeDefined();
    expect(button.tagName.toLowerCase()).toBe("button");
  });

  it("renders child component without passing asChild attribute to DOM when asChild is true", () => {
    render(
      <Button asChild>
        <a href="/login">Go to Login</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: /go to login/i });
    expect(link).toBeDefined();
    expect(link.tagName.toLowerCase()).toBe("a");
    expect(link.getAttribute("href")).toBe("/login");
    expect(link.getAttribute("aschild")).toBeNull();
    expect(link.getAttribute("asChild")).toBeNull();
  });

  it("renders with custom variants and sizes", () => {
    const { container: c1 } = render(<Button variant="accent" size="lg">Accent Button</Button>);
    expect(c1.firstChild).toHaveProperty("className");
    expect((c1.firstChild as HTMLElement).className).toContain("bg-accent");

    const { container: c2 } = render(<Button variant="primary-surface" size="icon-sm">Icon</Button>);
    expect((c2.firstChild as HTMLElement).className).toContain("bg-primary-surface");
    expect((c2.firstChild as HTMLElement).className).toContain("h-8");
  });
});
