import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class ProductService {
    getProductList = async (params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/product`, {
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
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/product/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createProduct = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/admin/product/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateProduct = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/admin/product/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateP_category = async (data: any) => {
        try {
            const res = await axiosJWT.patch(
                `${import.meta.env.VITE_API_URL_BACKEND}/admin/product/update_category`,
                data,
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateP_multy_quantity = async (data: any) => {
        try {
            const res = await axiosJWT.patch(
                `${import.meta.env.VITE_API_URL_BACKEND}/admin/product/update-mulity-quantity`,
                data,
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/admin/product/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new ProductService();
