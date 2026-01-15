import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "../../../../assets/Icons";
import SupportIllustration from "./SupportIllustration";

const SupportCenterHeader: React.FC = ({}) => {
  const { t } = useTranslation("support");

  return (
    <div
      style={{  
        borderRadius: "20px",
        width: "calc(100% - 5vw)",
        padding: "0 32px",
        boxShadow: "rgba(0, 0, 0, 0.08) 0px 8px 24px",
        margin: "0px auto",
        height: "auto",
        marginTop: "25px",
        overflow: "visible",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          maxWidth: "1200px",
          margin: "0 auto",
          flexWrap: "wrap",
          gap: "20px",
          padding: "20px 0",
        }}
      >
        {/* Left Content */}
        <div
          style={{
            flex: "1 1 300px",
            maxWidth: "600px",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(2rem, 4vw, 2.5rem)",
              fontWeight: 300,
              marginBottom: "16px",
              lineHeight: 1.2,
              margin: 0,
              textAlign: "left",
            }}
          >
            <span
              style={{
                color: "#f97316",
                fontWeight: 500,
              }}
            >
              <img
                src={ICONS.LOGO}
                alt="Logo"
                style={{
                  width: "10rem",
                  maxWidth: "100%",
                }}
              />
            </span>
            <span
              style={{
                color: "#6b7280",
                fontWeight: 300,
                paddingLeft: "10px",
              }}
            >
              {t("Support" , {ns: ["support"]})}
            </span>
          </h1>
        </div>

        {/* Right Illustration */}
        <div
          style={{
            flex: "1 1 300px",
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        >
          <SupportIllustration />
        </div>
      </div>
    </div>
  );
};

export default SupportCenterHeader;