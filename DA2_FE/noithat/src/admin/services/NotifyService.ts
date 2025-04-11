import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class NofityService {
    getNotifyList = async (params: any = {}) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/notification`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    // getNotify = async (id: any, params: any) => {
    //     try {
    //         const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/notification/user/${id}/show/${slug}`, {
    //             params: {
    //                 ...params,
    //             },
    //         });
    //         return res.data;
    //     } catch (error: any) {
    //         return error.response?.data;
    //     }
    // };

    createNotify = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/notification/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new NofityService();
