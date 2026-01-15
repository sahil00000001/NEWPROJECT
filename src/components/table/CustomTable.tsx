import ClientTable from "./components/clientTable/ClientTable";
import ServerTable from "./components/serverTable/ServerTable";

const CustomTable: React.FC<any> = ({
  tableInfo,
  handleAdd,
  handleTableChanges,
}: any) => {
  return (
    <>
      {tableInfo?.tableType === "client" ? (
        <ClientTable tableInfo={tableInfo} handleAdd={handleAdd} />
      ) : (
        <ServerTable
          tableInfo={tableInfo}
          handleTableChanges={handleTableChanges}
        />
      )}
    </>
  );
};

export default CustomTable;
