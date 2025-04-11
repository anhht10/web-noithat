import axios from 'axios';
//
class LocationService {
    getAddress = async (lat: any, lng: any) => {
        try {
            const res = await axios.get(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
            );
            return res.data;
        } catch (error: any) {
            return error.response?.data;
        }
    };
}

export default new LocationService();
