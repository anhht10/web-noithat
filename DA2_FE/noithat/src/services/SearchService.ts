import axios from 'axios';

// thêm try catch

class SearchService {
    search = async (params: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/search`, {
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

export default new SearchService();
