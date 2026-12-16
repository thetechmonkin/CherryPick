import { Outlet, useNavigate } from "react-router"
import Navbar from "./Navbar"
import Footer from "./Footer"
import { useDispatch, useSelector } from "react-redux"
import axios from "axios"
import { BASE_URL } from "../config"
import { addUser } from "../store/userSlice"
import { useEffect } from "react"


const Body = () => {
    const user = useSelector(store => store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const getUserData = async () => {
        try {
            const res = await axios.get(BASE_URL + "/profile", {withCredentials: true});
            dispatch(addUser(res.data.data));
        } catch (err) {
            if(err.status === 401) {
                navigate('/login');
            }
        }
    }

    useEffect(() => {
        if(!user) {
            getUserData();
        }
    }, [])

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

export default Body