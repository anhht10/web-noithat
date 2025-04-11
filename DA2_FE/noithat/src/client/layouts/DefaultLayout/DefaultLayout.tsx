import { memo, useEffect } from 'react';
import Header from '../components/Header';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';

function DefaultLayout() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return (
        <div className="bg-white">
            <Header />
            <main className="">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

export default memo(DefaultLayout);
