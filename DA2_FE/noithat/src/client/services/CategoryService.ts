import axios from 'axios';
// thêm try catch

class CategoryService {
    getCategoryList = async (params: any = {}) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/category`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getCategory = async (slug: any, params: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/category/show/${slug}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new CategoryService();
