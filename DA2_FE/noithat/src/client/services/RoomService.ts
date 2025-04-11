// thêm try catch

import axios from 'axios';

class RoomService {
    getRoomList = async (params: any = {}) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/room`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getRoom = async (slug: any) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/room/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createRoom = async (data: any) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL_BACKEND}/room/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateRoom = async (id: any, data: any) => {
        try {
            const res = await axios.put(`${import.meta.env.VITE_API_URL_BACKEND}/room/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axios.delete(`${import.meta.env.VITE_API_URL_BACKEND}/room/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getProductsRoom = async (slug: string, params: any = {}) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL_BACKEND}/room/${slug}/products`, {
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

export default new RoomService();
