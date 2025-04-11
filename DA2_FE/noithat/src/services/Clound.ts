import axios from 'axios';
//
class CloundService {
    uploadImage = async (data: any, onProgress?: (progress: number) => void) => {
        try {
            const res = await axios.post(
                `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUNDNAME}/image/upload`,
                data,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    onUploadProgress: (progressEvent) => {
                        if (onProgress) {
                            if (progressEvent.total) {
                                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                                onProgress(percentCompleted);
                            }
                        }
                    },
                },
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };

    deleteImage = async (data: any) => {
        try {
            const res = await axios.post(
                `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUNDNAME}/image/destroy`,
                data,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new CloundService();
