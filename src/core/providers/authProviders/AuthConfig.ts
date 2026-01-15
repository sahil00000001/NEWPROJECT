import { Configuration } from "@azure/msal-browser";

export const MsalConfig: Configuration = {
    auth: {
        clientId: import.meta.env.VITE_AZURE_CLIENT_ID,
        authority: import.meta.env.VITE_AZURE_TENENT_ID,
        redirectUri: import.meta.env.VITE_AZURE_REDIRECT,
        postLogoutRedirectUri: "/",
        navigateToLoginRequestUrl: false,
    },
    cache: {
        cacheLocation: "localStorage", // "sessionStorage" or"localStorage"
        storeAuthStateInCookie: false,
    },
}