import Welcome from "../../../pages/welcome/Welcome";

const ClientPortalHome: React.FC<any> = () => {
  const application: any = "Client Portal";
  return <Welcome application={application} />;
};
export default ClientPortalHome;
