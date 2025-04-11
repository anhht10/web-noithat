import axios from 'axios';
//
class SvgService {
    build = async (url: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_URL_CLOUNDNAME}/${url}`);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new SvgService();
