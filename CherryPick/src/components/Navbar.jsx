import { useState } from "react"
import axios from "axios"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router"
import { BASE_URL } from "../config"
import { removeUser } from "../store/userSlice"


const Navbar = () => {
    const user = useSelector((store) => store.user);
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [logoutError, setLogoutError] = useState("")

    const onLogout = async () => {
        setLogoutError("")
        try {
            await axios.post(`${BASE_URL}/logout`, {}, { withCredentials: true })
            dispatch(removeUser())
            navigate("/login")
        } catch (error) {
            setLogoutError(error.response?.data?.message || "Could not log out. Please try again.")
        }
    }

    return (
        <div className="navbar bg-base-200 shadow-sm px-8">
            <div className="flex-1">
                <Link to={'/'} className="btn btn-ghost text-xl">CherryPick</Link>
            </div>
            {user &&
                <div className="flex gap-2">
                    <div className="dropdown dropdown-end">
                        <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                            <div className="w-10 rounded-full">
                                <img
                                    alt="Tailwind CSS Navbar component"
                                    src={user.photoUrl} />
                            </div>
                        </div>
                        <ul
                            tabIndex={-1}
                            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
                            <li><h3>Hi, {user.firstName}</h3></li>
                            <li>
                                <Link to={"/profile"} className="justify-between">
                                    Profile
                                </Link>
                            </li>
                            <li>
                                <Link to={"/requests"} className="justify-between">
                                    Requests
                                </Link>
                            </li>
                            <li>
                                <Link to={"/connections"} className="justify-between">
                                    Connections
                                </Link>
                            </li>
                            <li><button type="button" onClick={onLogout}>Logout</button></li>
                        </ul>
                    </div>
                </div>
            }
            {logoutError && <p role="alert" className="text-sm text-error">{logoutError}</p>}
        </div>
    )
}

export default Navbar