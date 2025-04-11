import { BrowserRouter as Router, Routes, Route, Outlet, useNavigate, Link } from 'react-router-dom';

import { Routes as RouterAdmin } from './admin/routes';
import { Routes as RouterClient } from './client/routes';

import AdminLayout from './admin/layouts/DefaultLayout';

import { Fragment } from 'react/jsx-runtime';
import AuthService, { axiosJWT } from './services/AuthService';

import { useEffect, useMemo } from 'react';
import { isJsonString } from './utils/function';
import { jwtDecode } from 'jwt-decode';
import { updateUser } from './redux/slides/userSlide';
import { useAppDispatch } from './redux/hooks';
import { useSelector } from 'react-redux';
import { RootState } from './redux/store';
import AdminService from './admin/services/UserService';
import ClientService from './client/services/UserService';
import NotFound from './pages/Error/404';
import { updateCart } from './redux/slides/cartSlide';
import { CartData } from './client/pages/CartPage/Cart';
import config from './config';
import Redirect from './pages/Redirect ';

type DecodedType = {
    [key: string]: any;
};

function App() {
    const dispatch = useAppDispatch();
    const user = useSelector((state: RootState) => state.user);

    useEffect(() => {
        const { decoded } = handleDecoded();

        if (decoded?.sub) {
            handleGetUser(decoded?.sub);
        }
    }, []);

    useEffect(() => {
        if (user.id) {
            const carts: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];
            dispatch(updateCart({ user_id: user.id, quantity: carts.length }));
        }
    }, [user.id]);

    const handleDecoded = () => {
        let storageData = localStorage.getItem('access_token');

        let decoded: DecodedType = {};
        if (storageData && isJsonString(storageData)) {
            storageData = JSON.parse(storageData);
            decoded = jwtDecode(storageData!);
        }

        return { decoded, storageData };
    };

    useMemo(
        () =>
            axiosJWT.interceptors.request.use(
                async (config) => {
                    const accessToken = localStorage.getItem('access_token');

                    if (accessToken) {
                        config.headers['Authorization'] = `Bearer ${JSON.parse(accessToken)}`;
                    }
                    const currentTime = new Date();
                    const { decoded } = handleDecoded();
                    if (decoded?.exp < currentTime.getTime() / 1000) {
                        const data = await AuthService.refreshToken();
                        config.headers['Authorization'] = `Bearer ${data?.data.access_token}`;

                        localStorage.setItem('access_token', JSON.stringify(data?.data.access_token));
                    }
                    return config;
                },
                (error) => {
                    return Promise.reject(error);
                },
            ),
        [],
    );

    const handleGetUser = async (id: any) => {
        let role = localStorage.getItem('role');
        let res;

        if (role === 'admin') {
            res = await AdminService.getUser(id);
        } else {
            // Client service
            res = await ClientService.getUser(id);
        }

        dispatch(updateUser({ ...res?.data, authZ: role }));
        // if (user.id) {
        // }
    };

    return (
        <Router>
            <Routes>
                {RouterClient.map((route) => {
                    const Layout = route.layout === null ? Fragment : route.layout ? route.layout : Outlet;
                    const Page = route.component;
                    const children = route.children;
                    return (
                        <Route key={route.path} path="/" element={<Layout />}>
                            <Route path={route.path} element={<Page />}>
                                {!!children &&
                                    children.map((routeChild) => {
                                        const ChildPage = routeChild.component;
                                        return (
                                            <Route
                                                key={route.path + routeChild.path}
                                                path={routeChild.path}
                                                element={<ChildPage />}
                                            ></Route>
                                        );
                                    })}
                            </Route>
                        </Route>
                    );
                })}
                {/* Admin */}
                {RouterAdmin.map((route) => {
                    const Layout = route.layout === null ? Fragment : route.layout ? route.layout : AdminLayout;
                    const Page = route.component!;
                    const children = route.children;
                    const role = user.authZ === 'admin';
                    const isLogin = route.path === config.routes.admin.login;
                    // console.log(localStorage.getItem('role'), role);

                    if (user?.isAdmin) {
                        return (
                            <Route key={route.path} path={'/admin'} element={<Layout />}>
                                <Route
                                    path={route.path}
                                    element={
                                        Page &&
                                        (role || isLogin ? (
                                            <Page />
                                        ) : (
                                            <Redirect to={config.routes.admin.login}></Redirect>
                                        ))
                                    }
                                >
                                    {!!children &&
                                        children.map((routeChild) => {
                                            const ChildPage = routeChild.component!;
                                            return (
                                                <Route
                                                    key={route.path + routeChild.path}
                                                    path={routeChild.path}
                                                    element={<ChildPage />}
                                                ></Route>
                                            );
                                        })}
                                </Route>
                            </Route>
                        );
                    } else {
                        return <Route key={route.path} path={route.path} element={<NotFound />} />;
                    }
                })}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Router>
    );
    // return (
    //     <Router>
    //         <Routes>
    //             {RouterClient.map((route) => {
    //                 const Layout = route.layout === null ? Fragment : route.layout ? route.layout : Outlet;
    //                 const Page = route.component;
    //                 const children = route.children;
    //                 return (
    //                     <Route key={route.path} path="/" element={<Layout />}>
    //                         <Route path={route.path} element={<Page />}>
    //                             {!!children &&
    //                                 children.map((routeChild) => {
    //                                     const ChildPage = routeChild.component;
    //                                     return (
    //                                         <Route
    //                                             key={route.path + routeChild.path}
    //                                             path={routeChild.path}
    //                                             element={<ChildPage />}
    //                                         ></Route>
    //                                     );
    //                                 })}
    //                         </Route>
    //                     </Route>
    //                 );
    //             })}
    //             {/* Admin */}
    //             {RouterAdmin.map((route) => {
    //                 const Layout = route.layout === null ? Fragment : route.layout ? route.layout : AdminLayout;
    //                 const Page = route.component!;
    //                 const children = route.children;
    //                 const role = user.authZ === 'admin';
    //                 const isLogin = route.path === config.routes.admin.login;
    //                 // console.log(localStorage.getItem('role'), role);

    //                 if (user?.isAdmin) {
    //                     return (
    //                         <Route key={route.path} path={'/admin'} element={<Layout />}>
    //                             <Route
    //                                 path={route.path}
    //                                 element={
    //                                     Page &&
    //                                     (role || isLogin ? (
    //                                         <Page />
    //                                     ) : (
    //                                         <Redirect to={config.routes.admin.login}></Redirect>
    //                                     ))
    //                                 }
    //                             >
    //                                 {!!children &&
    //                                     children.map((routeChild) => {
    //                                         const ChildPage = routeChild.component!;
    //                                         return (
    //                                             <Route
    //                                                 key={route.path + routeChild.path}
    //                                                 path={routeChild.path}
    //                                                 element={<ChildPage />}
    //                                             ></Route>
    //                                         );
    //                                     })}
    //                             </Route>
    //                         </Route>
    //                     );
    //                 } else {
    //                     return <Route key={route.path} path={route.path} element={<NotFound />} />;
    //                 }
    //             })}
    //             <Route path="*" element={<NotFound />} />
    //         </Routes>
    //     </Router>
    // );
}

export default App;
