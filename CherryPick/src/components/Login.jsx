import { useState } from "react";
import axios from 'axios';
import { BASE_URL } from "../config";
import { useDispatch } from "react-redux";
import { addUser } from "../store/userSlice";
import { Link, useNavigate } from "react-router";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const onLogin = async (event) => {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        try {
            await axios.post(BASE_URL + "/login", {
                email,
                password
            }, { withCredentials: true });
            const profileResponse = await axios.get(`${BASE_URL}/profile`, { withCredentials: true });
            dispatch(addUser(profileResponse.data.data));
            navigate('/');
        } catch (error) {
            setError(error.response?.data?.message || "Could not log in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }

    }

    return (
        <section className="relative isolate grid min-h-[calc(100vh-4rem)] place-items-center overflow-hidden bg-gradient-to-br from-primary/10 via-base-200 to-secondary/10 px-4 py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

            <div className="card w-full max-w-5xl overflow-hidden border border-base-300/60 bg-base-100 shadow-2xl lg:grid lg:grid-cols-2">
                <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary to-secondary p-10 text-primary-content lg:flex lg:flex-col lg:justify-between">
                    <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[32px] border-white/10" />
                    <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[40px] border-white/10" />

                    <div className="relative flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 text-lg font-bold shadow-inner">
                            C
                        </div>
                        <span className="text-xl font-semibold tracking-wide">CherryPick</span>
                    </div>

                    <div className="relative max-w-sm">
                        <div className="badge badge-outline mb-5 border-white/40 py-3 text-white">
                            YOUR SPACE, YOUR PACE
                        </div>
                        <h2 className="text-4xl font-bold leading-tight">
                            Good things start with a hello.
                        </h2>
                        <p className="mt-4 leading-relaxed text-primary-content/80">
                            Sign in and pick up right where you left off.
                        </p>
                    </div>

                    <p className="relative text-sm text-primary-content/70">
                        A little more you, every day.
                    </p>
                </aside>

                <div className="card-body justify-center gap-7 p-7 sm:p-10">
                    <div>
                        <div className="badge badge-primary badge-outline mb-4 lg:hidden">CherryPick</div>
                        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
                        <p className="mt-2 text-base-content/60">Enter your details to sign in.</p>
                    </div>

                    <form onSubmit={onLogin} className="space-y-5">
                        {error && <p role="alert" className="alert alert-error">{error}</p>}
                        <div className="form-control w-full">
                            <label htmlFor="login-email" className="label pb-2">
                                <span className="label-text font-medium">Email address</span>
                            </label>
                            <label className="input input-bordered flex w-full items-center gap-3 focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-base-content/40">
                                    <path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5Z" />
                                </svg>
                                <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="grow" />
                            </label>
                        </div>

                        <div className="form-control w-full">
                            <label htmlFor="login-password" className="label pb-2">
                                <span className="label-text font-medium">Password</span>
                                <span className="label-text-alt text-primary">Forgot password?</span>
                            </label>
                            <label className="input input-bordered flex w-full items-center gap-3 focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-base-content/40">
                                    <path fill="currentColor" d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2ZM9 6a3 3 0 0 1 6 0v2H9Zm3 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
                                </svg>
                                <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="grow" />
                            </label>
                        </div>

                        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full shadow-lg shadow-primary/20">
                            {isSubmitting ? "Logging in…" : "Log in"}
                            <span aria-hidden="true" className="text-lg">→</span>
                        </button>
                    </form>

                    <p className="text-center text-sm text-base-content/60">
                        New to CherryPick? <Link to="/signup" className="font-semibold text-primary">Create an account</Link>
                    </p>
                </div>
            </div>
        </section>
    )
}

export default Login