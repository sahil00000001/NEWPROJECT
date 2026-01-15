import { useState, useCallback } from "react";
import * as Yup from "yup";
import {
  Tabs,
  Tab,
  TextField,
  Button,
  Typography,
  Box,
  Container,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Checkbox,
  FormControlLabel,
  Badge,
} from "@mui/material";

interface FormVariable {
  formVariableName: string;
  variableType: string; // "text" | "String" | "object" | "Boolean" | "date"
  variableValue: string;
  variableValueInfo: string;
  formVariableLabel: string;
}

interface WorkFlowTask {
  workFlowFormVariables?: FormVariable[];
  // other task properties
}

interface TaskSection {
  workFlowTasks?: WorkFlowTask[];
  workFlowFormVariables?: FormVariable[];
}

interface FormData {
  pendingTask?: TaskSection;
  resolvedTask?: TaskSection;
  logs?: any;
  relations?: any;
  costs?: any;
}

interface SectionModified {
  pendingTask: boolean;
  resolvedTask: boolean;
  logs: boolean;
  relations: boolean;
  costs: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`form-tabpanel-${index}`}
      aria-labelledby={`form-tab-${index}`}
      {...other}
      style={{ display: value === index ? "block" : "none" }}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `form-tab-${index}`,
    "aria-controls": `form-tabpanel-${index}`,
  };
}

const DynamicNestedForm = ({ defaultValues }: any) => {
  const initialFormData: FormData = defaultValues;
  const [formValues, setFormValues] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  // Track which sections have been modified
  const [sectionModified, setSectionModified] = useState<SectionModified>({
    pendingTask: false,
    resolvedTask: false,
    logs: false,
    relations: false,
    costs: false,
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleChange = useCallback((path: string, value: string) => {
    setFormValues((prevValues) => {
      const newValues = { ...prevValues };
      const keys = path.split(".");
      let current: any = newValues;

      // Extract section name from path (first part before any dots or brackets)
      const sectionMatch = path.match(/^([^.\[]+)/);
      if (sectionMatch && sectionMatch[1]) {
        const sectionName = sectionMatch[1] as keyof SectionModified;
        // Mark section as modified
        setSectionModified((prev) => ({
          ...prev,
          [sectionName]: true,
        }));
      }

      // Navigate to the parent object
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        const arrayMatch = key.match(/\[(\d+)\]/);
        if (arrayMatch) {
          const arrayIndex = parseInt(arrayMatch[1]);
          const arrayKey = key.split("[")[0];
          current = current[arrayKey][arrayIndex];
        } else {
          current = current[key];
        }
      }

      // Set the value
      const lastKey = keys[keys.length - 1];
      current[lastKey] = value;

      return newValues;
    });
  }, []);

  const parseVariableInfo = (infoString: string) => {
    try {
      return JSON.parse(infoString);
    } catch {
      return { IsRequired: false, MaxLength: 0 };
    }
  };

  // Parse HTML options from string to array of options
  const parseHtmlOptions = (optionsHtml: string) => {
    const options: Array<{ value: string; label: string }> = [];
    const optionRegex = /<option value=['"]([^'"]+)['"]>([^<]+)<\/option>/g;
    let match;

    while ((match = optionRegex.exec(optionsHtml)) !== null) {
      options.push({
        value: match[1],
        label: match[2],
      });
    }

    return options;
  };

  const buildValidationSchema = () => {
    const formVariableSchema = Yup.object().shape({
      variableValue: Yup.string().test(
        "required-check",
        "This field is required",
        function (value) {
          const variableInfo = parseVariableInfo(this.parent.variableValueInfo);
          if (variableInfo.IsRequired) {
            return Boolean(value);
          }
          return true;
        }
      ),
    });

    const taskSchema = Yup.object().shape({
      workFlowTasks: Yup.array()
        .of(
          Yup.object().shape({
            workFlowFormVariables: Yup.array()
              .of(formVariableSchema)
              .optional(),
          })
        )
        .optional(),
      workFlowFormVariables: Yup.array().of(formVariableSchema).optional(),
    });

    return Yup.object().shape({
      pendingTask: taskSchema,
      resolvedTask: taskSchema,
    });
  };

  const validateForm = async () => {
    try {
      const validationSchema = buildValidationSchema();
      await validationSchema.validate(formValues, { abortEarly: false });
      setErrors({});
      return true;
    } catch (yupError: any) {
      const newErrors: Record<string, string> = {};
      if (yupError.inner) {
        yupError.inner.forEach((error: any) => {
          newErrors[error.path] = error.message;
        });
      }
      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const isValid = await validateForm();
    if (isValid) {
      // Here you would typically send the data to your backend

      // Reset modified flags after successful submission
      setSectionModified({
        pendingTask: false,
        resolvedTask: false,
        logs: false,
        relations: false,
        costs: false,
      });
    }
    setIsSubmitting(false);
  };

  const renderFormField = (variable: FormVariable, fieldPath: string) => {
    const variableInfo = parseVariableInfo(variable.variableValueInfo);
    const isRequired = variableInfo.IsRequired;
    const hasError = Boolean(errors[fieldPath]);
    const errorText = errors[fieldPath] || " ";

    switch (variable.variableType) {
      case "object": {
        // Handle dropdown with HTML options
        const options = parseHtmlOptions(variable.variableValue);
        const selectedValue = variable.variableValueInfo || "";

        return (
          <FormControl
            fullWidth
            margin="normal"
            error={hasError}
            required={isRequired}
            size="small"
          >
            <InputLabel id={`${fieldPath}-label`}>
              {variable.formVariableLabel}
            </InputLabel>
            <Select
              labelId={`${fieldPath}-label`}
              name={fieldPath}
              value={selectedValue}
              onChange={(e) => {
                // Update the variableValueInfo field which stores the selected value
                const infoPath = fieldPath.replace(
                  "variableValue",
                  "variableValueInfo"
                );
                handleChange(infoPath, e.target.value);
              }}
              label={variable.formVariableLabel}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>{errorText}</FormHelperText>
          </FormControl>
        );
      }

      case "Boolean": {
        // Handle boolean checkbox
        const isChecked = variable.variableValue.toLowerCase() === "true";

        return (
          <FormControl
            component="fieldset"
            margin="normal"
            error={hasError}
            required={isRequired}
            fullWidth
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={isChecked}
                  onChange={(e) => {
                    // Convert boolean to string "true"/"false" for consistency
                    handleChange(
                      fieldPath,
                      e.target.checked ? "true" : "false"
                    );
                  }}
                  name={fieldPath}
                />
              }
              label={variable.formVariableLabel}
            />
            <FormHelperText>{errorText}</FormHelperText>
          </FormControl>
        );
      }

      case "date": {
        // Handle date input
        return (
          <TextField
            type="date"
            name={fieldPath}
            label={variable.formVariableLabel}
            value={variable.variableValue || ""}
            onChange={(e) => handleChange(fieldPath, e.target.value)}
            error={hasError}
            helperText={errorText}
            fullWidth
            margin="normal"
            variant="outlined"
            size="small"
            required={isRequired}
            InputLabelProps={{
              shrink: true,
            }}
          />
        );
      }

      case "String": {
        // Handle String input type
        return (
          <TextField
            name={fieldPath}
            label={variable.formVariableLabel}
            value={variable.variableValue || ""}
            onChange={(e) => handleChange(fieldPath, e.target.value)}
            error={hasError}
            helperText={errorText}
            fullWidth
            margin="normal"
            variant="outlined"
            size="small"
            required={isRequired}
          />
        );
      }

      case "text":
      default: {
        // Default text input
        return (
          <TextField
            name={fieldPath}
            label={variable.formVariableLabel}
            value={variable.variableValue || ""}
            onChange={(e) => handleChange(fieldPath, e.target.value)}
            error={hasError}
            helperText={errorText}
            fullWidth
            margin="normal"
            variant="outlined"
            size="small"
            required={isRequired}
          />
        );
      }
    }
  };

  const renderFormVariables = (variables: FormVariable[], path: string) => {
    return variables.map((variable, index) => {
      const fieldPath = `${path}[${index}].variableValue`;

      return <Box key={fieldPath}>{renderFormField(variable, fieldPath)}</Box>;
    });
  };

  const renderTaskSection = (taskType: keyof FormData) => {
    const section = formValues[taskType];

    if (!section) {
      return null;
    }

    return (
      <>
        {/* Render direct workFlowFormVariables if they exist */}
        {section.workFlowFormVariables &&
          section.workFlowFormVariables.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Form Variables
              </Typography>
              <Box>
                {renderFormVariables(
                  section.workFlowFormVariables,
                  `${taskType}.workFlowFormVariables`
                )}
              </Box>
            </Box>
          )}

        {/* Render workFlowTasks if they exist */}
        {section.workFlowTasks &&
          section.workFlowTasks.length > 0 &&
          section.workFlowTasks.map((task: any, taskIndex: any) => (
            <Box key={taskIndex} sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Task {taskIndex + 1}
              </Typography>
              <Box>
                {task.workFlowFormVariables &&
                  renderFormVariables(
                    task.workFlowFormVariables,
                    `${taskType}.workFlowTasks[${taskIndex}].workFlowFormVariables`
                  )}
              </Box>
            </Box>
          ))}
      </>
    );
  };

  // Count available tabs
  const getTabCount = () => {
    let count = 2; // Always have Pending and Resolved
    if (formValues.logs !== undefined) count++;
    if (formValues.relations !== undefined) count++;
    if (formValues.costs !== undefined) count++;
    count++; // Plus the ALL tab
    return count;
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Task Management Form
        </Typography>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="form tabs"
              variant="fullWidth"
            >
              <Tab
                label={
                  <Badge
                    color="primary"
                    variant="dot"
                    invisible={!sectionModified.pendingTask}
                    sx={{ padding: "0 8px" }}
                  >
                    PENDING
                  </Badge>
                }
                {...a11yProps(0)}
                sx={{ textTransform: "uppercase" }}
              />
              <Tab
                label={
                  <Badge
                    color="primary"
                    variant="dot"
                    invisible={!sectionModified.resolvedTask}
                    sx={{ padding: "0 8px" }}
                  >
                    RESOLVED
                  </Badge>
                }
                {...a11yProps(1)}
                sx={{ textTransform: "uppercase" }}
              />
              {formValues.logs !== undefined && (
                <Tab
                  label={
                    <Badge
                      color="primary"
                      variant="dot"
                      invisible={!sectionModified.logs}
                      sx={{ padding: "0 8px" }}
                    >
                      LOGS
                    </Badge>
                  }
                  {...a11yProps(2)}
                  sx={{ textTransform: "uppercase" }}
                />
              )}
              {formValues.relations !== undefined && (
                <Tab
                  label={
                    <Badge
                      color="primary"
                      variant="dot"
                      invisible={!sectionModified.relations}
                      sx={{ padding: "0 8px" }}
                    >
                      RELATIONS
                    </Badge>
                  }
                  {...a11yProps(3)}
                  sx={{ textTransform: "uppercase" }}
                />
              )}
              {formValues.costs !== undefined && (
                <Tab
                  label={
                    <Badge
                      color="primary"
                      variant="dot"
                      invisible={!sectionModified.costs}
                      sx={{ padding: "0 8px" }}
                    >
                      COSTS
                    </Badge>
                  }
                  {...a11yProps(4)}
                  sx={{ textTransform: "uppercase" }}
                />
              )}
              <Tab
                label="ALL"
                {...a11yProps(getTabCount() - 1)}
                sx={{ textTransform: "uppercase" }}
              />
            </Tabs>
          </Box>

          {/* Pending Tab */}
          <TabPanel value={activeTab} index={0}>
            {renderTaskSection("pendingTask")}
          </TabPanel>

          {/* Resolved Tab */}
          <TabPanel value={activeTab} index={1}>
            {renderTaskSection("resolvedTask")}
          </TabPanel>

          {/* Dynamic Tabs */}
          {formValues.logs !== undefined && (
            <TabPanel value={activeTab} index={2}>
              <Typography>Logs content will be displayed here</Typography>
            </TabPanel>
          )}

          {formValues.relations !== undefined && (
            <TabPanel value={activeTab} index={3}>
              <Typography>Relations content will be displayed here</Typography>
            </TabPanel>
          )}

          {formValues.costs !== undefined && (
            <TabPanel value={activeTab} index={4}>
              <Typography>Costs content will be displayed here</Typography>
            </TabPanel>
          )}

          {/* ALL Tab */}
          <TabPanel value={activeTab} index={getTabCount() - 1}>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Pending Tasks
              </Typography>
              {renderTaskSection("pendingTask")}
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Resolved Tasks
              </Typography>
              {renderTaskSection("resolvedTask")}
            </Box>

            {formValues.logs !== undefined && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Logs
                </Typography>
                <Typography>Logs content will be displayed here</Typography>
              </Box>
            )}

            {formValues.relations !== undefined && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Relations
                </Typography>
                <Typography>
                  Relations content will be displayed here
                </Typography>
              </Box>
            )}

            {formValues.costs !== undefined && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Costs
                </Typography>
                <Typography>Costs content will be displayed here</Typography>
              </Box>
            )}
          </TabPanel>

          <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSubmitting}
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: "4px",
                width: "180px",
                textTransform: "uppercase",
              }}
            >
              {isSubmitting ? "Submitting..." : "SUBMIT"}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default DynamicNestedForm;
