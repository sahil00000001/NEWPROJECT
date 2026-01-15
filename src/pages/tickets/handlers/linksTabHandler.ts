import { useEffect, useState } from "react";
import { GetLinks } from "../providers/TicketsProvider";
import { LinkDataItem, LinkItem } from "../model/TicketsInterface";
import { useDispatch, useSelector } from "react-redux";
import { setRefreshLink } from "../redux/TicketsRedux";
import { RootState } from "../../../store/Store";
import { t } from "i18next";

const linksTabHandler = ({
  id,
  initialFormData,
}: {
  id: string;
  initialFormData: FormData;
}) => {
  const [LinkData, setLinkData] = useState<LinkDataItem[]>();

  const refreshLink = useSelector(
    (store: RootState) => store.TicketsState.RefreshLink
  );
  const dispatch = useDispatch();

  const fetchLinks = () => {
    const payload = {
      id: id,
      field: "ticketId",
    };

    GetLinks(payload)
      .then((res) => {
        setLinkData(
          res?.data.sort((a: LinkItem, b: LinkItem) => {
            return (
              new Date(b.createdDate).getTime() -
              new Date(a.createdDate).getTime()
            );
          })
        );
        dispatch(setRefreshLink(false));
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const columns = [
    {
      id: "linkDisplay",
      label: t("Links", { ns: ["AllTickets"] }),
      width: "30%",
    },
    {
      id: "descriptionDisplay",
      label: t("Description", { ns: ["AllTickets"] }),
      width: "30%",
    },
    {
      id: "createdBy",
      label: t("Created By", { ns: ["AllTickets"] }),
      width: "20%",
    },
    {
      id: "createdDate",
      label: t("Created On", { ns: ["AllTickets"] }),
      width: "20%",
    },
  ];

  const transformedData =
    LinkData?.map((link: any, index: number) => {
      const createdOnValue = link.createdOn || link.createdDate || "";
      return {
        id: (link.Id || link.id || index).toString(),
        linkRaw: link.Link || link.link || link.detail || "",
        descriptionRaw: link.Description || link.description || "",
        createdByRaw: link.CreatedBy || link.createdBy || "",
        createdOnRaw: createdOnValue,
        linkDisplay: link.Link || link.link || link.detail || "",
        descriptionDisplay:
          link.Description || link.description || link.createdBy || "",
      };
    }) || [];

  const tableConfig = {
    data: transformedData,
    columns: columns,
    showFooter: false,
    currencySymbol: "",
    actions: false,
  };

  const tableInfo: any = {
    data: LinkData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: false,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  useEffect(() => {
    fetchLinks();
  }, [initialFormData]);

  useEffect(() => {
    if (refreshLink) {
      fetchLinks();
    }
  }, [refreshLink]);

  return {
    fetchLinks,
    LinkData: transformedData,
    tableInfo,
    tableConfig,
    columns,
    rawLinkData: LinkData,
  };
};

export default linksTabHandler;
