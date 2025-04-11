import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import 'leaflet-control-geocoder';
import { images } from '~/assets/images';
import { useQuery } from '@tanstack/react-query';
import LocationService from '~/services/LocationService';
import { Spin } from '~/components/Icons';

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
    // getAddress,
}: {
    setPosition: (position: Position) => void;
    setLastMarkerPosition: (position: Position) => void;
    // getAddress: (position: Position) => void;
}) => {
    const map = useMap();

    useEffect(() => {
        const geocoder = L.Control.geocoder({
            position: 'topright',
            placeholder: 'Tìm kiếm địa chỉ...',
        })
            .on('markgeocode', (e: any) => {
                const { lat, lng } = e.geocode.center;
                setPosition([lat, lng]);
                setLastMarkerPosition([lat, lng]);
                // getAddress([e.latlng.lat, e.latlng.lng]);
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
    // getAddress,
}: {
    setPosition: (position: Position) => void;
    setLastMarkerPosition: (position: Position) => void;
    // getAddress: (position: Position) => void;
}) => {
    useMapEvents({
        click(e: any) {
            setPosition([e.latlng.lat, e.latlng.lng]);
            setLastMarkerPosition([e.latlng.lat, e.latlng.lng]);
            // getAddress([e.latlng.lat, e.latlng.lng]);
        },
    });
    return null;
};

type Position = [number, number];
interface Props {
    coordinate?: Position;
    getData?: (coordinate: Position, address: string) => void;
}

function Map({ coordinate = [15, 108], getData = () => {} }: Props) {
    const [position, setPosition] = useState<Position>(coordinate);
    const [lastMarkerPosition, setLastMarkerPosition] = useState<Position | null>(null);
    const [loadLocation, setLoadLocation] = useState(true);
    const [address, setAddress] = useState<string>('');

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setPosition([latitude, longitude]);
                },
                (error) => {
                    console.error(error);
                    alert('Không thể lấy vị trí hiện tại');
                },
            );
        } else {
            alert('Trình duyệt không hỗ trợ lấy vị trí người dùng');
        }
    }, []);

    const handleDragEnd = (e: any) => {
        const { lat, lng } = e.target.getLatLng();
        setPosition([lat, lng]);
        setLastMarkerPosition([lat, lng]);
    };

    function SetMapView() {
        const map = useMap();
        const zoom = map.getZoom();
        map.setView(position, zoom);
        return null;
    }

    const getMarkerColor = (pos: Position) => {
        if (lastMarkerPosition && pos[0] === lastMarkerPosition[0] && pos[1] === lastMarkerPosition[1]) {
            return 'red';
        }
        return 'blue';
    };

    const getAddress = async (position: Position) => {
        setLoadLocation(true);
        const [lat, lng] = position;
        const data = await LocationService.getAddress(lat, lng);
        setAddress(data.display_name || 'Không tìm thấy địa chỉ');
        setLoadLocation(false);
    };

    useEffect(() => {
        getAddress(position);
    }, [position]);

    return (
        <div className="relative w-[650px]">
            {loadLocation && (
                <div className="absolute right-1 top-1 z-[1000] flex items-center rounded-full bg-[#e5e7eb] p-1">
                    <Spin className="mr-2 size-[13px] animate-spin-fast text-blue-600" />{' '}
                    <span className="font-[12px] text-blue-800">Đang tìm kiếm vị trí...</span>
                </div>
            )}
            <div className="border">
                <MapContainer style={{ height: '500px', width: '100%' }} center={position} zoom={13}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                    <Marker
                        eventHandlers={{
                            dragend: handleDragEnd,
                        }}
                        position={position}
                        draggable
                        icon={createCustomIcon(getMarkerColor(position))}
                    >
                        <Popup>
                            Vị trí hiện tại: {address} <br />
                            Latitude: {position[0]} <br />
                            Longitude: {position[1]}
                        </Popup>
                    </Marker>
                    <SetMapView />
                    <MapEvents
                        setPosition={setPosition}
                        setLastMarkerPosition={setLastMarkerPosition}
                        // getAddress={getAddress}
                    />
                    <AddSearchControl
                        setPosition={setPosition}
                        setLastMarkerPosition={setLastMarkerPosition}
                        // getAddress={getAddress}
                    />
                </MapContainer>
            </div>
            <div className="text-right">
                <button
                    onClick={() => {
                        getData(position, address);
                    }}
                    className="mt-2 rounded-[6px] bg-[#6D9BFF] p-2 text-white"
                >
                    Xác nhận
                </button>
            </div>
        </div>
    );
}

export default Map;
