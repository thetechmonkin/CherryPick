import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";


const appStore = configureStore({
    reducer: {
        user: userReducer
    }
});

export default appStore;







// Redux tutorial
// 1. Install redux-toolkit and react-redux
// Configure store -> 