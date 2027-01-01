import { useState } from "react"
import axios from "axios"
import { Link, useNavigate } from "react-router"
import { useDispatch } from "react-redux"
import { BASE_URL } from "../config"
import { addUser } from "../store/userSlice"

const Signup = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    age: "",
    gender: "",
    photoUrl: "",
    about: "",
    skills: "",
  })
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const onSignup = async (event) => {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    const { age, gender, photoUrl, skills, ...requiredFields } = form
    const signupData = {
      ...requiredFields,
      ...(age && { age: Number(age) }),
      ...(gender && { gender }),
      ...(photoUrl.trim() && { photoUrl: photoUrl.trim() }),
      ...(form.about.trim() && { about: form.about.trim() }),
      skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
    }

    try {
      await axios.post(`${BASE_URL}/signup`, signupData, { withCredentials: true })
      const profileResponse = await axios.get(`${BASE_URL}/profile`, { withCredentials: true })
      dispatch(addUser(profileResponse.data.data))
      navigate("/")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create your account. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-base-200 px-4 py-10">
      <div className="card mx-auto w-full max-w-2xl border border-base-300 bg-base-100 shadow-xl">
        <form onSubmit={onSignup} className="card-body gap-5">
          <div>
            <h1 className="text-3xl font-bold">Create your account</h1>
            <p className="mt-2 text-base-content/60">Join the CherryPick community.</p>
          </div>

          {error && <p role="alert" className="alert alert-error">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label"><span className="label-text">First name *</span></span>
              <input className="input input-bordered" name="firstName" value={form.firstName} onChange={updateField} required maxLength={50} autoComplete="given-name" />
            </label>
            <label className="form-control">
              <span className="label"><span className="label-text">Last name</span></span>
              <input className="input input-bordered" name="lastName" value={form.lastName} onChange={updateField} autoComplete="family-name" />
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label"><span className="label-text">Email *</span></span>
              <input className="input input-bordered" type="email" name="email" value={form.email} onChange={updateField} required autoComplete="email" />
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label"><span className="label-text">Password *</span></span>
              <input className="input input-bordered" type="password" name="password" value={form.password} onChange={updateField} required autoComplete="new-password" />
              <span className="label"><span className="label-text-alt">Use at least 8 characters with uppercase, lowercase, a number, and a symbol.</span></span>
            </label>
            <label className="form-control">
              <span className="label"><span className="label-text">Age</span></span>
              <input className="input input-bordered" type="number" name="age" min="18" value={form.age} onChange={updateField} />
            </label>
            <label className="form-control">
              <span className="label"><span className="label-text">Gender</span></span>
              <select className="select select-bordered" name="gender" value={form.gender} onChange={updateField}>
                <option value="">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="others">Other</option>
              </select>
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label"><span className="label-text">Profile photo URL</span></span>
              <input className="input input-bordered" type="url" name="photoUrl" value={form.photoUrl} onChange={updateField} />
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label"><span className="label-text">About you</span></span>
              <textarea className="textarea textarea-bordered" name="about" value={form.about} onChange={updateField} rows={3} />
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label"><span className="label-text">Skills</span></span>
              <input className="input input-bordered" name="skills" value={form.skills} onChange={updateField} placeholder="React, Design, Photography" />
              <span className="label"><span className="label-text-alt">Separate skills with commas.</span></span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
          <p className="text-center text-sm text-base-content/60">
            Already a member? <Link to="/login" className="font-semibold text-primary">Log in</Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default Signup
