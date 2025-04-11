import axios from 'axios';
import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class CommentService {
    getCommentList = async (postId: any, params: any = {}) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/comment/post/${postId}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getComment = async (id: any, params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/comment/show/${id}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createComment = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/comment/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateComment = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/comment/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/comment/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new CommentService();
