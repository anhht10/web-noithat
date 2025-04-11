import axios from 'axios';
import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class UserService {
    getUserList = async (params: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/user`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getUser = async (id: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/user/${id}`, {});
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateUser = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/user/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    recoverRepass = async (data: any) => {
        try {
            const res = await axios.patch(`${import.meta.env.VITE_API_URL_BACKEND}/user/recover/repass`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new UserService();
