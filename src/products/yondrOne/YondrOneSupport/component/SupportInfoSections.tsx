import { Box, Button, Link, Typography } from "@mui/material";
import React from "react";
import { useTranslation } from "react-i18next";

interface SupportInfoSectionsProps {
  className?: string;
  style?: React.CSSProperties;
}

interface ContactNumber {
  country: string;
  number: string;
}

interface Priority {
  level: string;
  title: string;
  description: string;
}

const SupportInfoSections: React.FC<SupportInfoSectionsProps> = () => {
  const { t } = useTranslation();

  const contactNumbers: ContactNumber[] = [
    { country: t("India", { ns: ["support"] }), number: "(+91) 00 0800 050 3587" },
    { country: t("Ireland", { ns: ["support"] }), number: "(+353) 1800 849 156" },
    { country: t("Netherlands", { ns: ["support"] }), number: "(+31) 0800 230 0305" },
    { country: t("Singapore", { ns: ["support"] }), number: "(+65) 800 852 8190" },
    { country: t("United States", { ns: ["support"] }), number: "(+1) 1800 310 5287" },
    { country: t("United Kingdom", { ns: ["support"] }), number: "(+44) 203 778 1460" },
  ];

  const priorities: Priority[] = [
    {
      level: "P1",
      title: t("Support_Titles.P1", { ns: ["support"] }),
      description: t("Support_Descriptions.P1", { ns: ["support"] })
    },
    {
      level: "P2",
      title: t("Support_Titles.P2", { ns: ["support"] }),
      description: t("Support_Descriptions.P2", { ns: ["support"] }),
    },
    {
      level: "P3",
      title: t("Support_Titles.P3", { ns: ["support"] }),
      description: t("Support_Descriptions.P3", { ns: ["support"] }),
    },
    {
      level: "P4",
      title: t("Support_Titles.P4", { ns: ["support"] }),
      description: t("Support_Descriptions.P4", { ns: ["support"] }),
    },
  ];

  return (
    <div
      style={{
        padding: "32px 0px",
        width: "calc(100% - 5vw)",
        margin: "0px auto",
        marginBottom: "100px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
        }}
      >
        {/* Left Section - YondrOne Support */}
        <div
          style={{
            padding: "24px",
            height: "100%",
            backgroundColor: "#fff",
            borderRadius: "16px",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.08), 0 -2px 8px rgba(0, 0, 0, 0.05)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#f97316",
                marginRight: "8px",
              }}
            />
            <h2
              style={{
                color: "#f97316",
                fontWeight: 600,
                fontSize: "1.5rem",
                margin: 0,
              }}
            >
              {t("YondrOne Support", { ns: ["support"] })}
            </h2>
          </div>

          {/* Significant Issue Alert */}
          <Box
            style={{
              padding: "20px",
              position: "relative",
              transition: "transform 0.2s ease",
              borderLeft: "4px solid #ff5722",
              borderRadius: "0 8px 8px 0",
              marginBottom: "25px",
              backgroundColor: "#fff8f5",
            }}
          >
            <Typography>
              <strong>
                {t("Significantissuewithwidespreadimpact?", { ns: ["support"] })}
              </strong>{" "}
              {t("Pleasecallthe", { ns: ["support"] })}{" "}
              <strong>{t("YondrServiceDesk", { ns: ["support"] })}</strong> –{" "}
              {t("24hoursadayx7daysaweek", { ns: ["support"] })}
            </Typography>
          </Box>
          {/* Contact Numbers Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "8px",
              marginBottom: "32px",
            }}
          >
            {contactNumbers.map((contact, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "left",
                  padding: "8px 6px",
                  borderRadius: "6px",
                  transition: "all 0.2s ease",
                  backgroundColor: "#fbfbfb",
                  border: "1px solid #f0f0f0",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <div
                  style={{
                    color: "#374151",
                    fontSize: "0.75rem",
                    marginBottom: "4px",
                  }}
                >
                  {contact.country}
                </div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "1.1rem",
                  }}
                >
                  <a
                    href={`tel:${contact.number}`}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "inherit";
                    }}
                  >
                    {contact.number}
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Instructions */}
          <div style={{ marginBottom: "24px" }}>
            <p
              style={{
                color: "#6b7280",
                marginBottom: "8px",
                fontSize: "0.875rem",
              }}
            >
              {t(
                "Support_Instructions.I1",
                { ns: ["support"] }
              )}{" "}
              <Link
                href="mailto:support@yondrgroup.com?subject=Support Request – YondrOne"
                title={`${t("EmailSupportTooltip", { ns: ["support"] })} support@yondrgroup.com`}
              >
                {t("Yondr Help", { ns: ["support"] })}
              </Link>{" "}
              {t("directly", { ns: ["support"] })}
            </p>
            <p
              style={{
                color: "#6b7280",
                fontSize: "0.875rem"
              }}
            >
              {t("Support_Instructions.I2",
                { ns: ["support"] }
              )}
            </p>
          </div>

          {/* Create Ticket Button */}
          <Button
            style={{
              backgroundColor: "#f97316",
              color: "white",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: "8px",
              padding: "12px 24px",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem",
              transition: "background-color 0.2s",
            }}
            component={Link}
            href="https://yondrgroup.freshservice.com/a/catalog/request-items/143"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("CreateSupportTicket", { ns: ["support"] })}
          </Button>
        </div>

        {/* Right Section - Ticket Priorities with Enhanced Animations */}
        <div
          style={{
            padding: "24px",
            height: "100%",
            backgroundColor: "#fff",
            borderRadius: "16px",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.08), 0 -2px 8px rgba(0, 0, 0, 0.05)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#f97316",
                marginRight: "8px",
                animation: "pulse 2s infinite",
              }}
            />
            <h2
              style={{
                color: "#f97316",
                fontWeight: 600,
                fontSize: "1.5rem",
                margin: 0,
              }}
            >
              {t("YondrOneTicketPriorities", { ns: ["support"] })}
            </h2>
          </div>

          {/* Priority Items */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            {priorities.map((priority, index) => (
              <div
                key={index}
                style={{
                  padding: "10px",
                  borderColor: "red",
                  border: "2px solid red !important",
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                  boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 4px 16px rgba(0, 0, 0, 0.12)";
                  e.currentTarget.style.backgroundColor = "#f9f9f9";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 2px 6px rgba(0, 0, 0, 0.05)";
                  e.currentTarget.style.backgroundColor = "#fff";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      backgroundColor: "#f97316",
                      color: "white",
                      fontWeight: 600,
                      minWidth: "40px",
                      marginRight: "16px",
                      marginTop: "2px",
                      padding: "4px 8px",
                      borderRadius: "16px",
                      fontSize: "0.75rem",
                      textAlign: "center",
                    }}
                  >
                    {priority.level}
                  </div>
                  <h3
                    style={{
                      fontWeight: 600,
                      color: "#374151",
                      lineHeight: 1.4,
                      margin: 0,
                      fontSize: "1rem",
                    }}
                  >
                    {priority.title}
                  </h3>
                </div>
                <p
                  style={{
                    color: "#6b7280",
                    lineHeight: 1.5,
                    marginLeft: "56px",
                    margin: 0,
                    fontSize: "0.875rem",
                  }}
                >
                  {priority.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportInfoSections;