import { axiosJWT } from '~/services/AuthService';
// thêm try catch

class ColorService {
    getColorList = async (params: any = {}) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/color`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getColor = async (slug: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/admin/color/show/${slug}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createColor = async (data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/admin/color/store`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateColor = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/admin/color/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/admin/color/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new ColorService();
