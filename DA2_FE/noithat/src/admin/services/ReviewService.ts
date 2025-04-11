import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class ReviewService {
    getReviewList = async (params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getReview = async (slug: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createReview = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateReview = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getReviewByProduct = async (id: number | string, params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/review/product/${id}`, {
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

export default new ReviewService();
