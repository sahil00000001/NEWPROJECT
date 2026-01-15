import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import { useThemeContext } from "../../../theme/ThemeProvider";
import CInput from "../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../components/formComponents/Button";
import WorkflowFormHandler from "../handlers/WorkflowFormHandler";
import CDropzone from "../../../components/formComponents/Dropzone";
import InfoIcon from "@mui/icons-material/Info";
import BpmnFileView from "./BpmnFileView";
import { useRolesStyles } from "../../role/RolesStyles";

const WorkFlowForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "workflow"]);
  const colors = palette();
  const { mode } = useThemeContext();
  const classes = useRolesStyles();
  const currentTheme = colors.Formheader[mode] || colors.Formheader.default;

  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    setUploadedFile,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    uploadedFile,
    bpmnContent,
    hasFileError,
  } = WorkflowFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });

  const shouldShowBpmnViewer = () => {
    return !!bpmnContent;
  };
  const shouldShowFileFormatNote = hasFileError && uploadedFile;
  return (
    <Box className={classes.roleformcontainer}>
      <Box
        sx={{
          backgroundColor: currentTheme.background,
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        <Typography
          className="roleformtypography"
          sx={{ color: currentTheme.text }}
        >
          {defaultValues.id === 0
            ? t("addNewWorkflow", { ns: ["workflow"] })
            : t("editworkflow", { ns: ["workflow"] })}
        </Typography>
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="workflowForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="workflowName"
              placeholder={t("workflowPlaceholder", { ns: ["workflow"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("workflowName", { ns: ["workflow"] })}`}
              isRequired={true}
              maxLength={100}
              disabled={false}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="normalisedName"
              placeholder={t("normalisedNamePlaceholder", { ns: ["workflow"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("normalisedName", { ns: ["workflow"] })}`}
              isRequired={true}
              maxLength={100}
              disabled={false}
            />
          </Box>
          <Box component="div" sx={{ mt: 2 }}>
            <Typography sx={{ color: colors.grey[800], mb: 1.1 }}>
              {t("uploadBPMN", { ns: ["workflow"] })}
              {defaultValues.id === 0 && (
                <span
                  style={{
                    color: "#d32f2f",
                    fontWeight: "bold",
                    marginLeft: "2px",
                  }}
                >
                  *
                </span>
              )}
            </Typography>
            <CDropzone
              accept={{ "application/bpmn+xml": [".bpmn"] }}
              onDrop={async (acceptedFiles) => {
                if (acceptedFiles.length > 0) {
                  await setUploadedFile(acceptedFiles[0]);
                }
              }}
              onDelete={() => {
                setUploadedFile(null as unknown as File);
              }}
              variant="default"
              currentFile={uploadedFile}
              fileType="bpmn"
            />
          </Box>
          {shouldShowFileFormatNote && (
            <Box
              sx={{
                padding: 2,
                backgroundColor: `${colors.error.lighter}`,
                borderRadius: 1,
                mt: -0.5,
                display: "flex",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              <InfoIcon
                sx={{
                  color: currentTheme.background,
                  fontSize: 20,
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{ fontSize: 12, color: colors.grey[800] }}
                variant="body2"
              >
                <span
                  style={{ color: currentTheme.background, fontWeight: "bold" }}
                >
                  {t("note", { ns: ["workflow"] })}
                </span>{" "}
                <strong>{t("fileNameLabel", { ns: ["workflow"] })} </strong>
                FileName_VersionNumber |{" "}
                <em>{t("example", { ns: ["workflow"] })} Camunda_01</em>
              </Typography>
            </Box>
          )}
          {shouldShowBpmnViewer() && !shouldShowFileFormatNote && (
            <Box sx={{ mt: 3, height: "500px" }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t("workflowDiagram", { ns: ["workflow"] })}
              </Typography>
              <BpmnFileView bpmnXML={bpmnContent} height="350px" />
            </Box>
          )}
        </form>
      </Box>
      <Box className={classes.roleformactionButtons}>
        <Button
          variant="outlined"
          type="button"
          customStyle={{ marginRight: "8px" }}
          onClick={() => {
            isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
          }}
          label={t("cancel", { ns: ["common"] })}
        />
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          type="submit"
          form="workflowForm"
          label={t("save", { ns: ["common"] })}
          disabled={!isValid || !isDirty}
        />
      </Box>
      <DeleteConfirmationPopup
        open={warningDialogOpen}
        dialogCancelContent={dialogCancelContent}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={handleDrawerClose}
        warning={true}
      />
    </Box>
  );
};

export default WorkFlowForm;
