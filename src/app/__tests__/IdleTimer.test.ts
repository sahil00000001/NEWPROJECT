import { render } from "@testing-library/react";
import IdleTimer from "../components/IdleTimer";
import React from "react";
import IdleTimerHandler from "../handlers/IdleTimerHandler";

// Mock the IdleTimerHandler module
vi.mock("../handlers/IdleTimerHandler", () => ({
  default: vi.fn().mockImplementation(() => ({
    showWarning: false,
  })),
}));

describe("IdleTimer Component", () => {
  it("does not render warning message when showWarning is false", () => {
    const { queryByText } = render(React.createElement(IdleTimer));
    const warningElement = queryByText((content: any) =>
      content.includes("logged out")
    );
    expect(warningElement).toBeNull();
  });

  it("renders warning message when showWarning is true", () => {
    (IdleTimerHandler as any).mockReturnValue({ showWarning: true });
    const { getByText } = render(React.createElement(IdleTimer));
    const warningElement = getByText((content: any) =>
      content.includes("logged out")
    );
    expect(warningElement).toBeTruthy();
  });
});
