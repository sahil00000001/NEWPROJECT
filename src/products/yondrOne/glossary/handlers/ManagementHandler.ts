import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  IData,
  IGlossaryInput,
  ManagementTerm,
} from "../modal/GlossaryInterface";
import {
  AddGlossary,
  DeleteGlossary,
  GlossaryColumn,
  UpdateGlossary,
  UpdateGlossaryColumn,
} from "../providers/GlossaryProvider";
import { showToast } from "../../../../components/toast/Toast";
import * as yup from "yup";
import {
  SINGLE_SPACE_BETWEEN_WORDS,
  TERMNAME_PATTERNS,
} from "../../../../core/utilities/Regex";
import { useSelector } from "react-redux";
import React from "react";
import i18n from "../../../../core/i18n/i18n";

const ManagementHandler = (
  glossaryData: IData[],
  fetchTerms: () => Promise<void>
) => {
  const { t } = useTranslation(["common", "glossary"]);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [glossaryValues, setGlossaryValues] = useState<IGlossaryInput>({
    id: 0,
    termName: "",
    definition: "",
  });
  const [initialValues, setInitialValues] = useState({
    id: 0,
    termName: "",
    definition: "",
  });

  useEffect(() => {
    const isFormValid =
      glossaryValues.termName.trim() !== "" &&
      glossaryValues.definition.trim() !== "";

    setIsSubmitDisabled(!isFormValid);
  }, [glossaryValues, setIsSubmitDisabled]);

  const defaultSite = useSelector((store: any) => store.appState);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  useEffect(() => {
    GlossaryColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
  }, [t, i18n]);

  const handleGlossaryColumn = (data: any) => {
    const payload = {
      type: "Glossary",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateGlossaryColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const [disabled, setDisabled] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const columns: GridColDef[] = [
    {
      field: "termName",
      headerName: t("term", { ns: ["common", "glossary"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "definition",
      headerName: t("definition", { ns: ["common", "glossary"] }),
      headerClassName: "super-theme--header",
      flex: 2.5,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "actions",
      headerName: t("actions", { ns: ["common", "glossary"] }),
      headerClassName: "super-theme--header",
      width: 100,
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      flex: 0.5,
    },
  ];

  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };

  const handleDelete = (row: ManagementTerm) => {
    setConfirmationOpen(true);
    setSelectedRow(row);
    setName(row.termName);
    setSelectedRow({ id: row.id, termName: row.termName });
  };

  const schema = yup.object().shape({
    id: yup.number(),
    termName: yup
      .string()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .required(t("nameRequired", { ns: ["common", "glossary"] }))
      .max(100, t("nameMaxLength", { ns: ["common", "glossary"] }))
      .matches(
        TERMNAME_PATTERNS,
        t("nameRegexError", { ns: ["common", "glossary"] })
      )
      .trim(),
    definition: yup
      .string()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .required(t("definitionRequired", { ns: ["common", "glossary"] }))
      .max(4000, t("definitionMaxLength", { ns: ["common", "glossary"] }))
      .matches(/^[^<]*$/, t("descriptionNoHtmlTags", { ns: ["glossary"] }))
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["glossary"] }))
      .trim(),
  });

  const handleAdd = (expand: boolean) => {
    setDrawerOpen(expand);
    if (expand === true) {
      setGlossaryValues({
        id: 0,
        termName: "",
        definition: "",
      });
    }
  };

  const handleEdit = useCallback(
    (row: any) => {
      const glossaryTerm = glossaryData.find(
        (glossary: IData) => glossary.id === row.id
      );
      if (glossaryTerm) {
        setGlossaryValues({
          id: glossaryTerm.id,
          termName: glossaryTerm.termName,
          definition: glossaryTerm.definition,
        });
        setInitialValues({
          id: glossaryTerm.id,
          termName: glossaryTerm.termName,
          definition: glossaryTerm.definition,
        });
      }
      setDrawerOpen(true);
    },
    [glossaryData, setGlossaryValues, setInitialValues, setDrawerOpen]
  );

  const handleCancel = () => {
    setDrawerOpen(false);
  };

  const onSubmit = (data: IGlossaryInput) => {
    schema.validate(data, { abortEarly: false }).then(() => {
      setIsSubmitting(true);
      const payload = {
        id: data.id,
        termName: data.termName,
        definition: data.definition,
      };
      const apiCall =
        data.id === 0 ? AddGlossary(payload) : UpdateGlossary(payload);

      apiCall
        .then((res) => {
          console.log(res);
          if (res.status === 201 || res.status === 200) {
            setDrawerOpen(false);
            showToast(
              t(data.id === 0 ? "glossaryCreated" : "glossaryUpdated", {
                ns: ["common", "glossary"],
              }),
              "success"
            );
            fetchTerms();
          }
        })
        .finally(() => {
          setIsSubmitting(false);
          setGlossaryValues(payload);
        });
    });
  };

  const handleDialogDelete = () => {
    if (disabled) return;

    setDisabled(true);
    setConfirmationOpen(false);

    DeleteGlossary(selectedRow?.id).then((res: any) => {
      if (res.status === 200 || res.status === 204) {
        fetchTerms();
        showToast(
          t("glossaryDeleted", { ns: ["common", "glossary"] }),
          "success"
        );
        setDisabled(false);
      } else {
        showToast(t("wrong", { ns: ["common", "glossary"] }), "error");
      }
    });
  };

  const dialogContent = {
    title: t("deleteTitle", { ns: ["glossary"] }),
    content: t("deleteContent", { ns: ["glossary"] }),
    cancel: t("deleteCancel", { ns: ["glossary"] }),
    ok: t("deleteOk", { ns: ["glossary"] }),
    name: name,
  };

  const handleDialogCancel = () => {
    setConfirmationOpen(false);
  };

  const managementTableInfo = {
    data: glossaryData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 20,
    },
    checkBox: false,
    actions: true,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleGlossaryColumn,
    },
    exportName: "Glossary",
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasGlossaryPermission = React.useMemo(() => {
    return {
      Delete: permissions.glossary?.delete,
      Edit: permissions.glossary?.edit,
    };
  }, [permissions]);
  return {
    managementTableInfo,
    drawerOpen,
    confirmationOpen,
    handleDelete,
    handleDialogDelete,
    handleDialogCancel,
    dialogContent,
    handleEdit,
    onSubmit,
    setGlossaryValues,
    handleAdd,
    glossaryValues,
    schema,
    handleCancel,
    isSubmitDisabled,
    initialValues,
    glossaryData,
    disabled,
    selectedRow,
    name,
    fetchTerms,
    isSubmitting,
    hasGlossaryPermission,
  };
};

export default ManagementHandler;
