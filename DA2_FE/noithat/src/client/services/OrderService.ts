import { axiosJWT } from '~/services/AuthService';

class OrderService {
    getOrderList = async (idUser: number, params: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/order/${idUser}`, {
                params: {
                    ...params,
                },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    getOrder = async (id: any, orderId: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/order/show/${id}/${orderId}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createOrder = async (id: number | Number, data: any) => {
        try {
            const res = await axiosJWT.post(`${import.meta.env.VITE_API_URL_BACKEND}/order/store/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateOrder = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/order/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateStatus = async (id: any, orderId: any, data: any) => {
        try {
            const res = await axiosJWT.put(
                `${import.meta.env.VITE_API_URL_BACKEND}/order/update_status/${id}/${orderId}`,
                data,
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteMulty = async (ids: any) => {
        try {
            const res = await axiosJWT.delete(`${import.meta.env.VITE_API_URL_BACKEND}/order/destroy-multy`, {
                data: { ids },
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new OrderService();
