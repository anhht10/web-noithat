import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class MessageService {
    getMessageList = async (params: any = {}) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/chat`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getMessage = async (id: any, params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/chat/show/${id}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createMessage = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/admin/chat/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateMessage = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/admin/chat/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/admin/chat/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new MessageService();
