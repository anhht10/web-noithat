import { axiosJWT } from '~/services/AuthService';

class PaymentService {
    getPaymentList = async (idUser: number, params: any) => {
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

    getPayment = async (id: any, orderId: any) => {
        try {
            const res = await axiosJWT.get(`${import.meta.env.VITE_API_URL_BACKEND}/order/show/${id}/${orderId}`, {
                // headers: {},
            });
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    createPayment = async (id: number | Number, orderId: number, data: any) => {
        try {
            const res = await axiosJWT.post(
                `${import.meta.env.VITE_API_URL_BACKEND}/order/payment/create/${id}/${orderId}`,
                data,
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updatePayment = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/order/update/${id}`, data);
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    updateStatus = async (id: any, data: any) => {
        try {
            const res = await axiosJWT.put(`${import.meta.env.VITE_API_URL_BACKEND}/order/update_status/${id}`, data);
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

    returnResult = async (iduser: any, params: any) => {
        try {
            const res = await axiosJWT.get(
                `${import.meta.env.VITE_API_URL_BACKEND}/order/payment/return/user/${iduser}`,
                {
                    params: {
                        ...params,
                    },
                },
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new PaymentService();
