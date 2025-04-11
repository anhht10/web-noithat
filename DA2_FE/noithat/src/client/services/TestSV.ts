import axios from 'axios';
import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class TestSV {
    signin = async (email: string, password: string) => {
        try {
            const res = await axios.post(
                `http://localhost:8080/api/auth/login`,
                // `${import.meta.env.VITE_API_URL_BACKEND}/auth/login`,
                {
                    email,
                    password,
                },
                {
                    withCredentials: true,
                },
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
    rt = async () => {
        try {
            const res = await axios.post(
                `http://localhost:8080/api/auth/refresh`,
                {},
                {
                    withCredentials: true,
                },
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new TestSV();
