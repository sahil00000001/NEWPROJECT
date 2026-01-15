import { renderHook, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, beforeEach, vi, expect, it, Mock } from "vitest";
import configureStore from "redux-mock-store";

const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    defaultSite: "testSite",
    permissions: {
      help: {
        create: true,
        delete: true,
        edit: true,
      },
    },
  },
});

const mockHelpListResponse = {
  data: [
    {
      id: 101,
      title: "Help Topic 1",
      description: "This is a test help topic.",
      createdBy: "Admin",
    },
  ],
};

const mockEmptyHelpListResponse = { data: [] };

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      changeLanguage: vi.fn(),
    },
  }),
  initReactI18next: {
    type: "backend",
    init: vi.fn(),
  },
}));

vi.mock("../providers/HelpProvider", () => ({
  HelpList: vi.fn(),
}));

import HelpHandler from "../handlers/HelpHandler";
import { HelpList } from "../providers/HelpProvider";
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe("HelpHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (HelpList as Mock).mockResolvedValue(mockHelpListResponse);
  });

  it("should fetch and update Help list on initialization", async () => {
    const { result } = renderHook(() => HelpHandler(), { wrapper });
    await act(async () => {
      await result.current.getHelpList();
    });
    expect(HelpList).toHaveBeenCalled();
    expect(result.current.helpTableInfo.data).toEqual(
      mockHelpListResponse.data
    );
  });

  it("should handle loader visibility correctly", async () => {
    const { result } = renderHook(() => HelpHandler(), { wrapper });
    await act(async () => {
      await result.current.getHelpList();
    });
    expect(result.current.showLoader).toBe(false);
  });

  it("should handle empty Help list response correctly", async () => {
    const { result } = renderHook(() => HelpHandler(), { wrapper });

    (HelpList as Mock).mockResolvedValueOnce(mockEmptyHelpListResponse);
    await act(async () => {
      await result.current.getHelpList();
    });
    expect(result.current.helpTableInfo.data).toEqual([]);
  });
});
