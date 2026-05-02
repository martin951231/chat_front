import { render, screen } from "@testing-library/react";

import { Container } from "@/shared/ui/container";

describe("Container", () => {
  it("renders children with default wrapper", () => {
    render(
      <Container>
        <span>Chat content</span>
      </Container>,
    );

    expect(screen.getByText("Chat content")).toBeInTheDocument();
  });

  it("supports custom semantic element", () => {
    render(
      <Container as="section" aria-label="chat section">
        <span>Section content</span>
      </Container>,
    );

    const section = screen.getByLabelText("chat section");
    expect(section.tagName.toLowerCase()).toBe("section");
    expect(section).toHaveClass("mx-auto", "w-full", "max-w-[960px]");
  });
});
