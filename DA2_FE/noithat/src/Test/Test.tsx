import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import 'leaflet-control-geocoder';
import { images } from '~/assets/images';
import DoubleRange from '~/client/components/Range/DoubleRange';
import useMutationHook from '~/hooks/useMutationHook';
import TestSV from '~/client/services/TestSV';

type Position = [number, number];

// Tạo icon tùy chỉnh
const createCustomIcon = (color: string) => {
    return L.icon({
        iconUrl: images.location,
        iconSize: [24, 36],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30],
        className: 'custom-icon',
    });
};

const AddSearchControl = ({
    setPosition,
    setLastMarkerPosition,
}: {
    setPosition: (position: Position) => void;
    setLastMarkerPosition: (position: Position) => void;
}) => {
    const map = useMap();

    useEffect(() => {
        const geocoder = L.Control.geocoder({
            position: 'topright',
            placeholder: 'Tìm kiếm địa chỉ...',
        })
            .on('markgeocode', (e: any) => {
                const { lat, lng } = e.geocode.center;
                setPosition([lat, lng]); // Cập nhật vị trí khi tìm kiếm
                setLastMarkerPosition([lat, lng]); // Đánh dấu pin tìm kiếm là pin cuối cùng
            })
            .addTo(map);

        return () => {
            map.removeControl(geocoder);
        };
    }, [map, setPosition, setLastMarkerPosition]);

    return null;
};

const MapEvents = ({
    setPosition,
    setLastMarkerPosition,
    getAddress,
}: {
    setPosition: (position: Position) => void;
    setLastMarkerPosition: (position: Position) => void;
    getAddress: (position: Position) => void;
}) => {
    useMapEvents({
        click(e: any) {
            setPosition([e.latlng.lat, e.latlng.lng]);
            setLastMarkerPosition([e.latlng.lat, e.latlng.lng]);
            getAddress([e.latlng.lat, e.latlng.lng]);
        },
    });
    return null;
};

function Test() {
    useEffect(() => {
        console.log(import.meta.env.VITE_URL_CLOUNDNAME);
    }, []);

    console.log();

    const [a, setA] = useState('');
    const [a1, setA1] = useState('');

    const mutation = useMutationHook((data: any) => TestSV.signin(data.email, data.password), {});
    const m = useMutationHook((data: any) => TestSV.rt(), {});

    useEffect(() => {});

    return (
        <>
            <input
                className="border"
                type="text"
                value={a}
                onChange={(e) => {
                    setA(e.target.value);
                }}
            />
            <input
                className="border"
                type="text"
                value={a1}
                onChange={(e) => {
                    setA1(e.target.value);
                }}
            />
            <button
                className="border"
                onClick={() => {
                    mutation.mutate({
                        email: a,
                        password: a1,
                    });
                }}
            >
                cl
            </button>
            <button
                className="ml-2 border"
                onClick={() => {
                    m.mutate({});
                }}
            >
                cl
            </button>
        </>
    );
}

export default Test;
