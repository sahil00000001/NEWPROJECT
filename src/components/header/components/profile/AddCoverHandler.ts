import { useState, useEffect } from "react";
import { GetAllUsers, CreateCover, GetMyCovers } from "../../providers/ProfileProvider";

interface UserOption {
  id: string;
  name: string;
  email: string;
  userName?: string;
  firstName?: string;
  lastName?: string;
}

interface CoverData {
  id?: string;
  startDate: Date | null;
  endDate: Date | null;
  delegatedUserEmail: string;
  reason: string;
  status: boolean;
}

interface AddCoverHandlerProps {
  onSuccess?: (coverData: CoverData) => void;
}

const AddCoverHandler = ({ onSuccess }: AddCoverHandlerProps) => {
  const [userOptions, setUserOptions] = useState<UserOption[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [coverRecords, setCoverRecords] = useState<CoverData[]>([]);
  const [isLoadingCovers, setIsLoadingCovers] = useState<boolean>(false);

  const fetchUsers = async (): Promise<void> => {
    setIsLoadingUsers(true);
    setUsersError(null);
    
    try {
      const response = await GetAllUsers();
      
      
      let userData: any[] | null = null;
      
      if (response?.data && Array.isArray(response.data)) {
        userData = response.data;
      } else if (response?.data?.users && Array.isArray(response.data.users)) {
        userData = response.data.users;
      } else if (response?.data?.data && Array.isArray(response.data.data)) {
        userData = response.data.data;
      }
      
      if (userData && Array.isArray(userData)) {
        const transformedUsers: UserOption[] = userData.map((user: any, index: number) => {
          const firstName = user.firstName || user.FirstName || '';
          const lastName = user.lastName || user.LastName || '';
          const email = user.email || user.Email || '';
          const userName = user.userName || user.UserName || email;
          const id = user.id || user.Id || userName || email;
          const fullName = `${firstName} ${lastName}`.trim() || userName || email;
          
          return {
            id: id?.toString() || `user-${index}`,
            name: fullName,
            email: email,
            userName: userName,
            firstName: firstName,
            lastName: lastName,
          };
        });
        
        const uniqueUsers = transformedUsers.filter((user, index, self) =>
          index === self.findIndex(u => u.email === user.email)
        );
        
        setUserOptions(uniqueUsers);
      } else {
        const mockUsers: UserOption[] = [
          { id: "1", name: "John Doe", email: "john.doe@example.com", userName: "john.doe" },
          { id: "2", name: "Jane Smith", email: "jane.smith@example.com", userName: "jane.smith" },
          { id: "3", name: "Mike Johnson", email: "mike.johnson@example.com", userName: "mike.johnson" },
        ];
        setUserOptions(mockUsers);
      }
    } catch (error: any) {
 
      setUsersError("Failed to load users");
      
      const mockUsers: UserOption[] = [
        { id: "1", name: "John Doe", email: "john.doe@example.com", userName: "john.doe" },
        { id: "2", name: "Jane Smith", email: "jane.smith@example.com", userName: "jane.smith" },
        { id: "3", name: "Mike Johnson", email: "mike.johnson@example.com", userName: "mike.johnson" },
      ];
      setUserOptions(mockUsers);
    } finally {
      setIsLoadingUsers(false);
    }
  };
const fetchCovers = async (): Promise<void> => {

  setIsLoadingCovers(true);
  try {
    const response = await GetMyCovers();
   
    
    // Add more flexible data handling
    let coversData = [];
    
    if (response?.data) {
      if (Array.isArray(response.data)) {
        coversData = response.data;
      } else if (response.data.covers && Array.isArray(response.data.covers)) {
        coversData = response.data.covers;
      } else if (response.data.data && Array.isArray(response.data.data)) {
        coversData = response.data.data;
      }
    }
    

    
    if (coversData.length > 0) {
      const transformedCovers: CoverData[] = coversData.map((cover: any, index: number) => ({
        id: cover.id?.toString() || cover.coverId?.toString() || `cover-${index}`,
        startDate: new Date(cover.startDt || cover.startDate),
        endDate: new Date(cover.endDt || cover.endDate),
        delegatedUserEmail: cover.delegateUserId || cover.delegatedUserEmail || '',
        reason: cover.reason || '',
        status: cover.status === 'Active' || cover.status === 2
      }));
      
     
      setCoverRecords(transformedCovers);
    } else {
      setCoverRecords([]);
    }
  } catch (error: any) {

    setCoverRecords([]);
  } finally {
    setIsLoadingCovers(false);
  }
};
 const createCover = async (data: CoverData): Promise<boolean> => {
  try {
    const offset = -1 * (data.startDate?.getTimezoneOffset() ?? 0);
    const coverPayload = {
      delegateUserId: data.delegatedUserEmail,
      startDate: new Date(data.startDate!.getTime() + offset * 60 * 1000),
      endDate: new Date(data.endDate!.getTime() + offset * 60 * 1000),
      reason: data.reason || "",
    };

   
    const response = await CreateCover(coverPayload);
   
    // Check if the response indicates success (adjust based on your API)
    if (response?.status === 200 || response?.status === 201) {
      // Refresh covers and show success
      await fetchCovers();
      onSuccess?.(data);
      return true;
    } else {
   
      return false;
    }
  } catch (error: any) {

    return false;
  }
};
  const getUserNameByEmail = (email: string): string => {
    const user = userOptions.find(u => u.email === email);
    return user ? user.name : email;
  };

  useEffect(() => {
    fetchUsers();
    fetchCovers();
  }, []);

  return {
    userOptions,
    isLoadingUsers,
    usersError,
    coverRecords,
    isLoadingCovers,
    createCover,
    getUserNameByEmail,
    refreshCovers: fetchCovers,
    refreshUsers: fetchUsers,
  };
};

export default AddCoverHandler;