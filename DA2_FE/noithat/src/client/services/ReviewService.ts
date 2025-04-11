import axios from 'axios';
import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class ReviewService {
    getReviewList = async (prdId: any, params: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/review/product/${prdId}`, {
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
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/review/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createReview = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/review/store/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateReview = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/review/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/review/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getReviewByProduct = async (id: number | string, params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/review/product/${id}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getUnrated = async (id: number | string) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/review/user/${id}/order/unrated`);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new ReviewService();
