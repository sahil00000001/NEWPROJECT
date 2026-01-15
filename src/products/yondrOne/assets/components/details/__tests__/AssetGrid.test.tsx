import { render, screen } from "@testing-library/react";
import AssetManagementUI from "../AssetGrid";
import * as ConfigProvider from "../../../../../../config/ConfigProvider";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: any) => {
      if (k === "assetLiveView") return "Asset Live View";
      return typeof k === "string" ? k : "";
    },
  }),
}));

const mockRedirect = vi.fn();
vi.mock("../../../../../core/utilities/urlConfig", () => ({
  default: () => ({ redirectToAssetLiveView: mockRedirect }),
}));

// Mock BreadCrumbs to avoid needing the redux provider in tests
vi.mock("../../../../../../components/BreadCrumbs/Breadcrumbs", () => ({
  __esModule: true,
  default: () => <div data-testid="breadcrumbs" />,
}));

describe("AssetManagementUI", () => {
  const minimalProps = {
    breadcrumbs: [],
    items: { assetName: "My Asset", siteName: "mysite" },
    currencySymbol: "$",
    formatDate: (_d: any) => "-",
  } as any;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows Asset Live View button when config.assetLiveViewUrlV2 is present", () => {
    vi.spyOn(ConfigProvider, "useConfig").mockReturnValue({
      config: { assetLiveViewUrlV2: "https://example.com/{defaultsite}/" },
    } as any);

    render(<AssetManagementUI {...minimalProps} />);

    expect(
      screen.getByRole("button", { name: /Asset Live View/i })
    ).toBeInTheDocument();
  });

  it("does not show Asset Live View button when config.assetLiveViewUrlV2 is missing", () => {
    vi.spyOn(ConfigProvider, "useConfig").mockReturnValue({
      config: {},
    } as any);

    render(<AssetManagementUI {...minimalProps} />);

    expect(
      screen.queryByRole("button", { name: /Asset Live View/i })
    ).toBeNull();
  });
});
