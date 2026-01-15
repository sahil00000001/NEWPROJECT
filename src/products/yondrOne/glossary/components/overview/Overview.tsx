// Overview.tsx
import React from "react";
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { palette } from "../../../../../theme/palette";
import "./Overview.scss";
import "../../../../../index.css";
import useOverviewHandler from "../../handlers/OverviewHandler";
import { IData } from "../../modal/GlossaryInterface";
import { useTranslation } from "react-i18next";

const Overview: React.FC<{ glossaryData: IData[] }> = ({ glossaryData }) => {
  const {
    groupedTerms,
    selectedLetter,
    containerRef,
    scrollToLetter,
    alphabetTabs,
    hasData,
    availableLetters,
  } = useOverviewHandler(glossaryData);

  const colors = palette();
  const { t } = useTranslation(["common", "glossary"]);

  return (
    <div className="break-word">
      <Card
        className="table-container"
        sx={{ width: "100%", backgroundColor: colors.grey[100], padding: 0 }}
      >
        <Box
          className="combined-container"
          display="flex"
          flexDirection="column"
          alignItems="left"
          mb={2}
          p={0}
          sx={{ width: "100%" }}
        >
          <Box
            className="alphabet-navigation-container"
            mb={2}
            sx={{
              width: "100%",
              height: "auto",
              minHeight: "70px",
              backgroundColor: "#DDE6ED",
              borderRadius: "8px",
              padding: "8px",
              overflow: "hidden",
            }}
          >
            <Box
              className="alphabet-navigation"
              display="flex"
              justifyContent="left"
              flexWrap="wrap"
              sx={{ width: "100%" }}
            >
              {alphabetTabs.map((letter) => (
                <Button
                  key={letter}
                  onClick={() => scrollToLetter(letter)}
                  disabled={!availableLetters.includes(letter)}
                  sx={{
                    backgroundColor:
                      selectedLetter === letter
                        ? colors.common.red
                        : colors.common.white,
                    color:
                      selectedLetter === letter
                        ? colors.common.white
                        : colors.common.black,
                    fontWeight: "bold",
                    margin: "4px",
                    minWidth: "30px",
                    padding: "6px 8px",
                    fontSize: "14px",
                    "&:hover": {
                      backgroundColor:
                        selectedLetter === letter
                          ? colors.common.red
                          : colors.grey[200],
                    },
                    "&:focus": { outline: "none" },
                    opacity: availableLetters.includes(letter) ? 1 : 0.5,
                  }}
                >
                  {letter}
                </Button>
              ))}
            </Box>
          </Box>
        </Box>
        <Box
          className="card-container"
          ref={containerRef}
          sx={{
            maxHeight: "calc(100vh - 300px)",
            overflowY: "auto",
            paddingLeft: "30px",
            borderRadius: "20px",
          }}
        >
          {hasData ? (
            availableLetters.map((letter) => (
              <Card
                key={letter}
                id={`term-${letter}`}
                className="term-card"
                sx={{
                  borderRadius: "10px",
                  marginBottom: "15px",
                  boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
                }}
              >
                <CardContent>
                  <Typography
                    variant="h4"
                    className="letter-header"
                    gutterBottom
                    sx={{
                      fontWeight: 450,
                      fontSize: "6.125rem",
                      marginBottom: "0px",
                    }}
                  >
                    {letter.toUpperCase()}
                    {letter.toLowerCase()}
                  </Typography>
                  <hr />
                  {groupedTerms[letter].map((term) => (
                    <Box key={term.termName} className="term-item">
                      <Typography variant="body1" className="term-name">
                        {term.termName}
                      </Typography>
                      <Typography variant="body2" className="term-definition">
                        {term.definition}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            ))
          ) : (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
              }}
            >
              <div className="no-data">
                <img src={"/image/generic/no-data.svg"} alt="No Data" />
                <Typography variant="h6" color="textSecondary">
                  {t("noRecordsMessage", { ns: ["common", "glossary"] })}
                </Typography>
              </div>
            </Box>
          )}
        </Box>
      </Card>
    </div>
  );
};

export default Overview;
