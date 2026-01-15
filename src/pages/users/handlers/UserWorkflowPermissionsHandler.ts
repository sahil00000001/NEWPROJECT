import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const UserWorkflowPermissionHandler = ({
  defaultValue,
  defaultWorkFlowList,
  sites,
  handleWorkflow,
}: any) => {
  const { t } = useTranslation(["users"]);
  const [workflowExpanded, setWorkflowExpanded] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<{ id: string }[]>(
    []
  );
  const [selectedSite, setSelectedSite] = useState("0");
  const [workFlowRoleIds, setWorkFlowRoleIds] = useState<any[]>(
    defaultValue ? defaultValue : []
  );
  const [flag, setFlag] = useState<boolean>(false);
  const [workFlowRoleIdsList, setWorkFlowRoleIdsList] = useState<any[]>([]);

  const selectAllWorkflow = (workFlowRoleList: any) => {
    const allIds = workFlowRoleList.map((item: { id: any }) => item.id);
    if (selectedWorkflow?.length === workFlowRoleList?.length) {
      setSelectedWorkflow([]);
    } else {
      setSelectedWorkflow(allIds);
    }
  };
  useEffect(() => {
    setWorkFlowRoleIdsList(defaultWorkFlowList ? defaultWorkFlowList : []);
  }, [defaultValue, defaultWorkFlowList]);

  const handleWorkflowChange = (item: { id: string }) => (event: any) => {
    if (event.target.checked) {
      setSelectedWorkflow([...selectedWorkflow, item]);
    } else {
      setSelectedWorkflow(
        selectedWorkflow.filter((selectedItem) => selectedItem !== item)
      );
    }
  };

  const handleClick = () => {
    setWorkflowExpanded((prev) => !prev);
  };

  useEffect(() => {
    handleWorkflow(workFlowRoleIds);
  }, [flag]);

  const handleSiteChange = (event: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setSelectedSite(event.target.value);
  };

  function removeDuplicates(arr: any) {
    const seen = new Set();
    return arr.filter((item: { siteId: number; workflowRoleId: number }) => {
      const duplicateKey = `${item.siteId}-${item.workflowRoleId}`;
      if (seen.has(duplicateKey)) {
        return false;
      }
      seen.add(duplicateKey);
      return true;
    });
  }

  const handleAddPermission = (_workFlowRoleList: any, _sites: any) => {
    if (!selectedSite || !selectedWorkflow) {
      alert(t("SelectWorkflowMessage", { ns: ["users"] }));
      return;
    }
    const workFlows = selectedWorkflow.map((workflowRoleId) => ({
      siteId: Number(selectedSite),
      workflowRoleId: workflowRoleId,
    }));

    const unique = removeDuplicates(workFlows);
    setWorkFlowRoleIds((prev) => {
      const prevSet = new Set(
        prev.map((item) => `${item.siteId}-${item.workflowRoleId}`)
      );
      const newUniqueValues = unique.filter(
        (item: { siteId: any; workflowRoleId: any }) =>
          !prevSet.has(`${item.siteId}-${item.workflowRoleId}`)
      );
      return [...prev, ...newUniqueValues];
    });
    setFlag(!flag);
    setSelectedSite("");
    setSelectedWorkflow([]);
  };

  const HandleDeleteWorkFlow = (data: any) => {
    const updatedList = workFlowRoleIdsList.filter((item) => {
      return (
        item.siteId !== data.siteId ||
        item.workflowRoleId !== data.workflowRoleId
      );
    });
    setWorkFlowRoleIdsList(updatedList);

    const list = updatedList.map((site: any) => {
      return {
        siteId: Number(site.siteId),
        workflowRoleId: site.workflowRoleId,
      };
    });

    setWorkFlowRoleIds(list);

    setFlag(!flag);
  };

  const handleClearAllPermissions = () => {
    handleWorkflow([]);
    setWorkFlowRoleIdsList([]);
    setSelectedSite("");
    setSelectedWorkflow([]);
    setWorkFlowRoleIds([]);
  };

  const updateWorkFlowRoleIdsList = () => {
    setWorkFlowRoleIdsList((prevList) =>
      prevList?.filter((item) =>
        sites?.some((site: { id: string }) => site.id === item.siteId)
      )
    );
    const filteredWorkFlowRoleIds = workFlowRoleIds?.filter((item) =>
      sites?.some((site: { id: string }) => site.id == item.siteId)
    );
    handleWorkflow(filteredWorkFlowRoleIds);
  };

  useEffect(() => {
    updateWorkFlowRoleIdsList();
  }, [sites]);

  return {
    workflowExpanded,
    selectedWorkflow,
    selectedSite,
    workFlowRoleIds,
    workFlowRoleIdsList,
    selectAllWorkflow,
    setSelectedWorkflow,
    handleClearAllPermissions,
    HandleDeleteWorkFlow,
    handleAddPermission,
    handleClick,
    handleWorkflowChange,
    handleSiteChange,
  };
};

export default UserWorkflowPermissionHandler;
