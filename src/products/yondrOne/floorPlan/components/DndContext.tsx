import { createContext, useContext, useState } from "react";

const DnDContext = createContext<any>([null, (_: any) => {}]);

export const DnDProvider = ({ children }: any) => {
  const [type, setType] = useState<any>(null);

  return (
    <DnDContext.Provider value={[type, setType]}>
      {children}
    </DnDContext.Provider>
  );
};

export default DnDContext;

export const useDnD = () => {
  return useContext(DnDContext);
};
