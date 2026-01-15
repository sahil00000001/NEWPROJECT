import ApiEndPoint from "../../core/providers/interceptors/AxiosInterceptor";
export const uploadFiletoApi = async (  
    apiUrl: string, 
    file: File,
    additionalData?: { [key: string]: any}
): Promise <any> => {
    const formData = new FormData()
    formData.append("file", file); 

    if(additionalData){
        Object.keys(additionalData).forEach((key) => {
            formData.append(key, additionalData[key]);
        })
    } try {
        const response = await ApiEndPoint.post(apiUrl, formData, { 
            headers: {
                "Content-Type": "multipart/form-data",
            }
        });
        console.log("Upload successful:", response.data)
        return response.data;
    } catch (error) {
        console.error("Upload failed:", error)
        throw error; 
    }
}