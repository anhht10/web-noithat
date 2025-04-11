import axios from 'axios';
// thêm try catch

class ProductService {
    getProductList = async (params: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/product`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getProduct = async (slug: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/product/show/${slug}`, {});
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new ProductService();
