import { useEffect, useState, useRef } from "react";
import { SubmitHandler } from "react-hook-form";
import {
  checkUserMembership,
  GetUserNameByEmail,
  UserLogin,
  UserSites,
  ValidateSSOUser,
} from "../providers/AppProviders";
import { useNavigate, useLocation } from "react-router-dom";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import { ILoginInput } from "../model/AppInterface";
import { useDispatch, useSelector } from "react-redux";
import {
  setNativeLogin,
  setMenuItems,
  setPermissions,
  setSiteName,
  setUserEmail,
  setCurrencySymbol,
  setAllSites,
  setAppName,
  setdefaultSiteID,
  setCurrentSiteId,
  setAllSitesId,
  setuserName,
  setNotificationList,
  setUserProfilePicture,
  settemperature,
  setunit,
} from "../redux/AppRedux";
import { showToast } from "../../components/toast/Toast";
import { GetMenu } from "../../components/navigation/provider/NavigationProvider";
import { INVALID_MESSAGE } from "../../core/constants/AppConstants";
import { jwtDecode } from "jwt-decode";
import { ADMINISTRATION, SITENAME } from "../constants/AppConstants";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { GetNotification } from "../../components/notification/provider/NotificationProvider";
import { filterMenuByPermissions } from "../../core/utilities/MenuPermissionUtil";

const AppHandlers = () => {
  const [loginError, setLoginError] = useState<string>("");
  const dispatch = useDispatch();
  const Navigate = useNavigate();
  const location = useLocation();
  const nativeUser = useSelector((store: any) => store.appState);
  const [showPassword, setShowPassword] = useState(false);
  const [isDisable, setIsDisable] = useState<boolean>(false);
  const [validateSSO, setValidateSSO] = useState<any>(null);
  const [defaultSite, setDefaultSite] = useState<any>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const validationAttemptRef = useRef<boolean>(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const appName = import.meta.env.VITE_APP_NAME;
  const pathAfterCom = location.pathname.startsWith("/")
    ? location.pathname.substring(1).split("/")[0]
    : "";

  const emailValidation = {
    required: "Email address is required.",
    pattern: {
      value: /^[a-zA-Z._%+-][a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      message: "Please enter a valid email address.",
    },
  };

  const setSiteData = (siteData: any) => {
    if (siteData) {
      dispatch(setSiteName(siteData.name));
      dispatch(settemperature(siteData?.temperature || "C"));
      dispatch(setunit(siteData?.unit || "L"));
    }
  };

  useEffect(() => {
    const token: any = localStorage.getItem("token");
    if (token) {
      try {
        // Check if token is expired
        const decodedToken: any = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp && decodedToken.exp < currentTime) {
          // Token is expired, clear storage and redirect to login
          handleExpiredToken();
          return;
        }

        UserSites()
          .then((res: any) => {
            const sites = res?.data?.map((site: any) => site.name);
            const compareAllSites = sites?.includes(pathAfterCom);

            if (compareAllSites) {
              if (
                pathAfterCom !== null &&
                pathAfterCom !== undefined &&
                pathAfterCom !== ""
              ) {
                const currentSite = res?.data?.find(
                  (site: any) => site.name === pathAfterCom
                );
                if (currentSite) {
                  setSiteData(currentSite);
                  localStorage.setItem(SITENAME, pathAfterCom);
                }
              } else {
                setSiteData(res?.data?.[0]);
              }
            } else if (pathAfterCom === ADMINISTRATION) {
              return;
            } else {
              const defaultSiteName = JSON.parse(decodedToken?.nameid).SiteName;
              const defaultSiteData = res?.data?.find(
                (site: any) => site.name === defaultSiteName
              );

              if (defaultSiteData) {
                setSiteData(defaultSiteData);
                localStorage.setItem(SITENAME, defaultSiteName);
              }
            }
          })
          .catch((error) => {
            console.error("Error fetching user sites:", error);
            if (error?.response?.status === 401) {
              handleExpiredToken();
            }
          });
      } catch (error) {
        console.error("Error decoding token:", error);
        handleExpiredToken();
      }
    }
  }, [pathAfterCom]);

  const passwordValidation = {
    required: "Password is required.",
    minLength: {
      value: 8,
      message: "Password must be at least 8 characters long.",
    },
    maxLength: {
      value: 20,
      message: "Password must not exceed 20 characters.",
    },
    pattern: {
      value:
        /^(?![0-9])(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,20}$/,
      message:
        "Password must start with alphabet, have at least 1 numeric character, 1 special character, 1 capital letter, and 1 small letter.",
    },
  };

  const navigate = useNavigate();
  const { instance, accounts } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const defaultGroups = JSON.parse(import.meta.env.VITE_ROLES_OBJECT_ID);

  useEffect(() => {
    if (localStorage.getItem("nativeUser") === "true") {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const decodedToken: any = jwtDecode(token);
          const currentTime = Date.now() / 1000;

          if (decodedToken.exp && decodedToken.exp < currentTime) {
            handleExpiredToken();
          } else {
            updateLoggedInUser(token, true);
          }
        } catch (error) {
          console.error("Error checking native user token:", error);
          handleExpiredToken();
        }
      }
    }
  }, []);

  const handleExpiredToken = () => {
    dispatch(setPermissions([]));
    dispatch(setSiteName(null));
    dispatch(setdefaultSiteID(0));
    dispatch(setUserEmail(null));
    dispatch(setCurrencySymbol(null));
    dispatch(setNativeLogin(false));
    dispatch(setUserProfilePicture(null));
    dispatch(settemperature("C"));
    dispatch(setunit("L"));
    localStorage.clear();
    sessionStorage.clear();
    setLoginError("Session expired. Please login again.");
    Navigate("/");
  };

  const clearAuthState = () => {
    dispatch(setPermissions([]));
    dispatch(setSiteName(null));
    dispatch(setdefaultSiteID(0));
    dispatch(setUserEmail(null));
    dispatch(setCurrencySymbol(null));
    dispatch(setNativeLogin(false));
    dispatch(setUserProfilePicture(null));
    dispatch(settemperature("C"));
    dispatch(setunit("L"));
    localStorage.clear();
    sessionStorage.clear();
    setLoginError(INVALID_MESSAGE);
    localStorage.setItem("InvalidUser", INVALID_MESSAGE);
  };

  useEffect(() => {
    // Prevent multiple validations
    if (!isAuthenticated || validationAttemptRef.current || isValidating) {
      return;
    }

    if (isAuthenticated && accounts.length > 0) {
      validationAttemptRef.current = true;
      setIsValidating(true);

      const request = {
        scopes: [],
        account: accounts[0],
      };

      instance
        .acquireTokenSilent(request)
        .then((resp: any) => {
          const getGroupIds = extractGroupIds(defaultGroups);

          checkUserMembership(resp.accessToken, getGroupIds?.groupIds)
            .then((groupIds: any) => {
              const validSSO = findMatchingValuesAndSplitKeys(
                defaultGroups,
                groupIds
              );

              if (groupIds?.length > 0) {
                setValidateSSO(validSSO);
                const compareAllSites =
                  validSSO?.allSites.includes(pathAfterCom);

                const payload = {
                  userName: accounts[0]?.username,
                  siteName: compareAllSites ? pathAfterCom : "",
                };

                ValidateSSOUser(payload)
                  .then((res: any) => {
                    if (res?.data?.token) {
                      updateLoggedInUser(res.data.token, false);
                      setIsValidating(false);
                    } else {
                      clearAuthState();
                      setIsValidating(false);
                      Navigate(
                        import.meta.env.VITE_APP_NAME === "YondrOne"
                          ? `${defaultSite?.defaultSite || ""}/home`
                          : "/home"
                      );
                    }
                  })
                  .catch((error: any) => {
                    console.error("ValidateSSO error:", error);
                    clearAuthState();
                    setIsValidating(false);

                    // Check if it's a 401 error (token expired)
                    if (error?.response?.status === 401) {
                      handleExpiredToken();
                    } else {
                      Navigate("/home");
                    }
                  });
              } else {
                clearAuthState();
                setIsValidating(false);
              }
            })
            .catch((error) => {
              console.error("Check membership error:", error);
              clearAuthState();
              setIsValidating(false);
            });
        })
        .catch((error: any) => {
          setIsValidating(false);

          if (error instanceof InteractionRequiredAuthError) {
            try {
              localStorage.removeItem("token");
              instance.loginRedirect(request).catch((redirectError) => {
                console.error("Redirect login error:", redirectError);
              });
            } catch (e) {
              console.error("Error during error recovery:", e);
            }
          } else {
            dispatch(setNativeLogin(false));
            localStorage.removeItem("token");
            navigate("/");
          }
        });
    }
  }, [instance, accounts, isAuthenticated]);

  const extractGroupIds = (defaultGroups: any) => {
    const groupIds = defaultGroups.map((roleObj: any) => {
      return Object.values(roleObj)[0];
    });
    return { groupIds };
  };

  const findMatchingValuesAndSplitKeys = (
    defaultGroups: any,
    groupIds: any
  ) => {
    const sites: any = [];
    const roleNames: any = [];
    const values: any = [];
    const allSites: any = [];

    defaultGroups.forEach((roleObj: any) => {
      const key = Object.keys(roleObj)[0];
      const value = roleObj[key];
      const [region, role] = key.split(/-(.+)/);

      if (groupIds.includes(value)) {
        sites.push(region);
        roleNames.push(role);
        values.push(value);
      }
      allSites.push(region);
    });

    return {
      sites,
      roles: roleNames,
      values,
      allSites,
    };
  };

  const loginUser = async () => {
    localStorage.clear();
    try {
      await instance.loginRedirect();
    } catch (_error) {}
  };

  const logoutUser = () => {
    localStorage.clear();
    sessionStorage.clear();
    Navigate("/");
  };

 const getMenuList = async (userPermissions: Set<string>) => {
  try {
    const response = await GetMenu({ showLoader: false });
    if (response.status === 200) {
      const filteredMenu = filterMenuByPermissions(
        response.data,
        userPermissions
      );
      dispatch(setMenuItems(filteredMenu));
    } else {
      console.error("Error fetching menu list:", response);
    }
  } catch (error) {
    console.error("Error fetching menu list:", error);
  }
};

  const getNotificationsList = (currentSiteId: number) => {
    const payload = {
      siteId: currentSiteId,
      pageNumber: 1,
      pageSize: 10,
      sortOrder: "",
    };

    if (
      localStorage.getItem("token") &&
      import.meta.env.VITE_APP_NAME === "YondrOne"
    ) {
      GetNotification(payload, {
        showLoader: false,
        showToastOn404: false,
        showToastOn500: false,
      })
        .then((res) => {
          if (res?.data) {
            const formattedNotifications: Notification[] = res.data.map(
              (notification: any) => ({
                ...notification,
                createDate: new Date(notification?.createDate),
              })
            );
            dispatch(setNotificationList(formattedNotifications));
          }
        })
        .catch((error) => {
          console.error("Error fetching notifications:", error);
        });
    }
  };

  const onSubmit: SubmitHandler<ILoginInput> = (data: any) => {
    setIsDisable(true);
    localStorage.clear();
    const payload = {
      userName: data?.userName,
      password: data?.password,
      siteName: "",
    };

    UserLogin(payload).then((user: any) => {
      if (user?.status === 200) {
        updateLoggedInUser(user?.data?.token, true);
        setIsDisable(false);
      } else if (user === undefined) {
        setIsDisable(false);
      } else {
        Navigate("/");
        setIsDisable(false);
        const errorMessage = user?.response?.data.errorMessage
          ? user?.response?.data.errorMessage
          : "Internal Server Error";
        showToast(errorMessage, "error");
      }
    });
  };

  const GetUser = (userEmail: any) => {
    GetUserNameByEmail(userEmail)
      .then((res) => {
        const firstName = res.data?.firstName || "";
        const lastName = res.data?.lastName;
        const concatUserName = lastName
          ? `${firstName} ${lastName}`.trim()
          : firstName.trim();
        dispatch(setuserName(concatUserName));
      })
      .catch(() => {});
  };

  const updateLoggedInUser = (token: any, nativeUser: boolean) => {
  try {
    const decodedToken: any = jwtDecode(token);
    const nameidObject = JSON.parse(decodedToken?.nameid);
    const permissionNames: string[] = Array.isArray(nameidObject.PermissionNames) 
      ? nameidObject.PermissionNames 
      : [];
    
    const userPermissions = new Set<string>(permissionNames);
      const roleNames = new Set(
        Array.isArray(nameidObject.RoleName)
          ? nameidObject.RoleName
          : [nameidObject.RoleName]
      );

      const permissions = {
        sites: {
          create: userPermissions.has("CSITE"),
          edit: userPermissions.has("ESITE"),
          read: userPermissions.has("RSITE"),
          delete: userPermissions.has("DSITE"),
          Export: userPermissions.has("EXSITES"),
        },
        buildings: {
          create: userPermissions.has("CBUILD"),
          edit: userPermissions.has("EBUILD"),
          read: userPermissions.has("RBUILD"),
          delete: userPermissions.has("DBUILD"),
        },
        floors: {
          create: userPermissions.has("CFLR"),
          edit: userPermissions.has("EFLR"),
          read: userPermissions.has("RFLR"),
          delete: userPermissions.has("DFLR"),
        },
        rooms: {
          create: userPermissions.has("CROOM"),
          edit: userPermissions.has("EROOM"),
          read: userPermissions.has("RROOM"),
          delete: userPermissions.has("DROOM"),
        },
        locations: {
          create: userPermissions.has("CLOC"),
          edit: userPermissions.has("ELOC"),
          read: userPermissions.has("RLOC"),
          delete: userPermissions.has("DLOC"),
        },
        assets: {
          create: userPermissions.has("C_ASSETS"),
          edit: userPermissions.has("E_ASSETS"),
          read: userPermissions.has("V_ASSETS"),
          delete: userPermissions.has("D_ASSETS"),
          Export: userPermissions.has("EX_ASSETS"),
        },
        assetGroup: {
          create: userPermissions.has("C_AG"),
          edit: userPermissions.has("E_AG"),
          read: userPermissions.has("V_AG"),
          delete: userPermissions.has("D_AG"),
          Export: userPermissions.has("EX_AG"),
        },
        assetTypes: {
          viewAll: userPermissions.has("VW_ALASTYP"),
          read: userPermissions.has("V_AT"),
          create: userPermissions.has("C_AT"),
          delete: userPermissions.has("D_AT"),
          edit: userPermissions.has("E_AT"),
          Export: userPermissions.has("EX_AT"),
        },
        assetRegister: {
          read: userPermissions.has("V_ASSETREG"),
        },
        manufacturer: {
          create: userPermissions.has("CMANF"),
          edit: userPermissions.has("EMANF"),
          read: userPermissions.has("RMANF"),
          delete: userPermissions.has("DMANF"),
        },
        user: {
          create: userPermissions.has("CUSER"),
          edit: userPermissions.has("EUSER"),
          read: userPermissions.has("RUSER"),
          delete: userPermissions.has("DUSER"),
          Export: userPermissions.has("EXUSER"),
        },
        role: {
          create: userPermissions.has("CROLE"),
          edit: userPermissions.has("EROLE"),
          read: userPermissions.has("RROLE"),
          delete: userPermissions.has("DROLE"),
          Export: userPermissions.has("EXROLE"),
        },
        contacts: {
          create: userPermissions.has("CCON"),
          edit: userPermissions.has("ECON"),
          read: userPermissions.has("RCON"),
          delete: userPermissions.has("DCON"),
        },
        glossary: {
          create: userPermissions.has("CGLOS"),
          edit: userPermissions.has("EGLOS"),
          read: userPermissions.has("RGLOS"),
          delete: userPermissions.has("DGLOS"),
        },
        slas: {
          create: userPermissions.has("CSLAS"),
          edit: userPermissions.has("ESLAS"),
          read: userPermissions.has("RSLAS"),
          delete: userPermissions.has("DSLAS"),
        },
        faultCodes: {
          create: userPermissions.has("CFC"),
          edit: userPermissions.has("EFC"),
          read: userPermissions.has("RFC"),
          delete: userPermissions.has("DFC"),
          export: userPermissions.has("EXFC"),
        },
        qualification: {
          create: userPermissions.has("CQUAL"),
          edit: userPermissions.has("EQUAL"),
          read: userPermissions.has("RQUAL"),
          delete: userPermissions.has("DQUAL"),
        },
        freezeDates: {
          create: userPermissions.has("CFRD"),
          edit: userPermissions.has("EFRD"),
          read: userPermissions.has("RFRD"),
          delete: userPermissions.has("DFRD"),
        },
        planner: {
          read: userPermissions.has("V_PLNR"),
          clean: userPermissions.has("C_PLNR"),
          planAhead: userPermissions.has("PA_PLNR"),
          edit: userPermissions.has("E_PLNR"),
          generate: userPermissions.has("G_PLNR"),
          export: userPermissions.has("EX_PLNR"),
        },
        dashboard: {
          create: userPermissions.has("C_DASHB"),
          edit: userPermissions.has("E_DASHB"),
          read: userPermissions.has("V_DASHB"),
          view: userPermissions.has("V_DASHB"),
          delete: userPermissions.has("D_DASHB"),
        },
        workflowRoles: {
          read: userPermissions.has("RWFR"),
        },
        menu: {
          read: userPermissions.has("RMENU"),
        },
        version: {
          read: userPermissions.has("RVER"),
        },
        notification: {
          read: userPermissions.has("NFTREAD"),
          edit: userPermissions.has("EDTNOTIF"),
          mark: userPermissions.has("MARK_NOTIF"),
        },
        workflow: {
          create: userPermissions.has("RWKFL"),
          edit: userPermissions.has("CWKFL"),
          read: userPermissions.has("EWKFL"),
          delete: userPermissions.has("DWKFL"),
        },
        vendors: {
          create: userPermissions.has("C_VM"),
          edit: userPermissions.has("E_VM"),
          read: userPermissions.has("V_VM"),
          delete: userPermissions.has("D_VM"),
        },
        refrigerantLog: {
          create: userPermissions.has("C_RL"),
          edit: userPermissions.has("E_RL"),
          read: userPermissions.has("V_RL"),
          delete: userPermissions.has("D_RL"),
          export: userPermissions.has("EX_RL"),
        },
        endpoints: {
          read: userPermissions.has("REND"),
        },
        endpointRelations: {
          read: userPermissions.has("V_EPR"),
          export: userPermissions.has("EX_EPR"),
        },
        administrator: {
          read: roleNames.has("Administrator"),
        },
        Engineer: {
          read: roleNames.has("Engineer"),
        },
        help: {
          read: userPermissions.has("RHELP"),
        },
        assetDetail: {
          read: userPermissions.has("V_ASDET"),
          readRelations: userPermissions.has("V_ASDETR"),
        },
        generatorRunLog: {
          create: userPermissions.has("C_GL"),
          edit: userPermissions.has("E_GL"),
          read: userPermissions.has("V_GL"),
          delete: userPermissions.has("D_GL"),
          export: userPermissions.has("EX_AG"),
        },
        floorplan: {
          read: userPermissions.has("V_FP"),
          create: userPermissions.has("C_FP"),
          edit: userPermissions.has("E_FP"),
          delete: userPermissions.has("D_FP"),
        },
        faultySensor:{
          read: userPermissions.has("RFS"),
        },
        assetAuditLogs:{
          read: userPermissions.has("V_AAL"),
        },
        userAuditLogs:{
         read: userPermissions.has("V_UAL"),  
        },
         auditLogs:{
          read: userPermissions.has("VIEW_AL"),
        }
      };

      getMenuList(userPermissions);

      dispatch(setPermissions(permissions));
      dispatch(setAppName(appName));
      dispatch(setUserEmail(decodedToken?.unique_name));
      GetUser(decodedToken?.unique_name);

      setDefaultSite(JSON.parse(decodedToken?.nameid).SiteName);
      dispatch(setNativeLogin(nativeUser));
      localStorage.setItem("nativeUser", nativeUser.toString());
      localStorage.removeItem("token");
      localStorage.setItem("token", token);

      // Load profile picture from localStorage after successful login
      const storedProfilePicture = localStorage.getItem("userProfilePicture");
      if (storedProfilePicture) {
        dispatch(setUserProfilePicture(storedProfilePicture));
      }

      UserSites()
        .then((res: any) => {
          const sites = res?.data?.map((site: any) => {
            return site.name;
          });
          dispatch(setAllSites(sites));
          dispatch(setAllSitesId(res?.data));

          const findSymbol = res?.data?.find((site: any) => {
            if (localStorage.getItem("siteName")) {
              return site.name === localStorage.getItem("siteName");
            } else {
              return site.name === JSON.parse(decodedToken?.nameid).SiteName;
            }
          });

          const currentSiteDetails = res?.data?.find(
            (site: any) => site.name === pathAfterCom
          );

          if (currentSiteDetails?.id) {
            getNotificationsList(currentSiteDetails?.id);
            dispatch(setCurrentSiteId(currentSiteDetails?.id));
            dispatch(settemperature(currentSiteDetails?.temperature || "C"));
            dispatch(setunit(currentSiteDetails?.unit || "L"));
          } else if (pathAfterCom === "administration") {
            return;
          } else {
            const compareAllSites = res?.data.includes(pathAfterCom);

            if (!compareAllSites && JSON.parse(decodedToken?.nameid).SiteName) {
              const siteName = JSON.parse(decodedToken?.nameid).SiteName;
              const currentPath = location.pathname;

              // Save site name in localStorage
              localStorage.setItem(SITENAME, siteName);

              // Construct new path — append siteName if not already present
              let newPath;

              if (currentPath === "/" || currentPath === "/home") {
                newPath =
                  import.meta.env.VITE_APP_NAME === "YondrOne"
                    ? `/${siteName}/home`
                    : "/home";
              } else {
                // Avoid duplicating the siteName if it already exists in the path
                newPath = currentPath.includes(`/${siteName}`)
                  ? currentPath
                  : `/${siteName}${currentPath}`;
              }

              navigate(newPath, { replace: true });
            }

            if (findSymbol?.id) {
              getNotificationsList(findSymbol?.id);
              dispatch(setCurrentSiteId(findSymbol?.id));
              dispatch(settemperature(findSymbol?.temperature || "C"));
              dispatch(setunit(findSymbol?.unit || "L"));
            }
          }

          if (findSymbol) {
            dispatch(setCurrencySymbol(findSymbol?.symbol));
            dispatch(setdefaultSiteID(findSymbol?.id));
          }
        })
        .catch((error) => {
          console.error("Error fetching user sites:", error);
          if (error?.response?.status === 401) {
            handleExpiredToken();
          }
        });

      if (location.pathname === "/") {
        Navigate(
          import.meta.env.VITE_APP_NAME === "YondrOne"
            ? `${JSON.parse(decodedToken?.nameid).SiteName}/home`
            : "/home"
        );
      }
    } catch (error) {
      console.error("Error updating logged in user:", error);
      handleExpiredToken();
    }
  };

  return {
    isDisable,
    emailValidation,
    loginError,
    accounts,
    passwordValidation,
    showPassword,
    nativeUser,
    validateSSO,
    defaultSite,
    pathAfterCom,
    setLoginError,
    togglePasswordVisibility,
    loginUser,
    logoutUser,
    onSubmit,
    updateLoggedInUser,
  };
};

export default AppHandlers;
