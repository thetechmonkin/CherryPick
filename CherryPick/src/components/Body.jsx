import { Outlet, useLocation, useNavigate } from "react-router"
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
    const location = useLocation();

    useEffect(() => {
        if (user) return

        let isActive = true
        axios.get(BASE_URL + "/profile", { withCredentials: true })
            .then((response) => {
                if (isActive) dispatch(addUser(response.data.data))
            })
            .catch((error) => {
                if (
                    isActive &&
                    error.response?.status === 401 &&
                    location.pathname !== "/login" &&
                    location.pathname !== "/signup"
                ) {
                    navigate("/login")
                }
            })

        return () => {
            isActive = false
        }
    }, [user, dispatch, navigate, location.pathname])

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