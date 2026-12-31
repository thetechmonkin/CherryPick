import { useSelector } from "react-redux"
import { Link } from "react-router";


const Navbar = () => {
    const user = useSelector((store) => store.user);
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
                            <li><Link>Logout</Link></li>
                        </ul>
                    </div>
                </div>
            }
        </div>
    )
}

export default Navbar