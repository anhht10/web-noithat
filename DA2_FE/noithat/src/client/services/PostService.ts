import axios from 'axios';
import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class PostService {
    getPostList = async (params: any = {}) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/post`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getOwnPostList = async (id: any, params: any = {}) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/post/mypost/${id}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getPost = async (slug: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/post/show/${slug}`, {});
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createPost = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/post/store/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updatePost = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/post/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    incrementViews = async (id: any) => {
        try {
            const res = await axiosJWT.patch(`${import.meta.env.VITE_API_URL_BACKEND}/post/${id}/increment-views`);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/post/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new PostService();
