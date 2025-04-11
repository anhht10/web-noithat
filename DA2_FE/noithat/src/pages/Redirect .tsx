import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Redirect({ to = '' }) {
    const navigate = useNavigate();

    console.log(to);
    if (to !== '') {
        console.log('1-https:/', to);
    }
    useEffect(() => {
        navigate(to);
    });
    return <>Redirecting....</>;
}

export default Redirect;
