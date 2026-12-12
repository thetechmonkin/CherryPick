import { Outlet } from "react-router"
import Navbar from "./Navbar"


const Body = () => {
    return (
        <>
            <Navbar />
            <Outlet />  {/*To render children routes*/}
        </>
    )
}

export default Body