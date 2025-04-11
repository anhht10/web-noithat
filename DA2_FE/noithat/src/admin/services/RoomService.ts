import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class RoomService {
    getRoomList = async (params: any = {}) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/room`, {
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
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/room/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createRoom = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/admin/room/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateRoom = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/admin/room/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/admin/room/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new RoomService();
