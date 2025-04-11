import axios from 'axios';

export const axiosJWT = axios.create();

// thêm try catch

class AuthService {
    signup = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/register`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    signin = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/login`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    signingoogleC1 = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/login/google/c1`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    signingoogleC2 = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/login/google/c2`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    signout = async () => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/logout`);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    refreshToken = async () => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/refresh`, {
                withCredentials: true,
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    sendOtp = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/sendotp`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    verifyotp = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/auth/verifyotp`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new AuthService();
