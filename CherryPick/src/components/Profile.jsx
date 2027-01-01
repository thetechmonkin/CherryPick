import { useState } from "react"
import axios from "axios"
import { useDispatch, useSelector } from "react-redux"
import { BASE_URL } from "../config"
import { addUser } from "../store/userSlice"
import "./Profile.css"

const DEFAULT_PHOTO = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80"

const ProfilePreview = ({ profile }) => {
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || "Your name"

  return (
    <article className="profile-preview-card relative overflow-hidden rounded-3xl bg-slate-800 shadow-2xl">
      <img
        src={profile.photoUrl || DEFAULT_PHOTO}
        alt={name}
        className="absolute inset-0 h-full w-full object-cover object-top"
        draggable="false"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-2/3"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.55) 55%, rgba(0,0,0,0))" }}
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4 text-white shadow-lg backdrop-blur-sm sm:inset-x-5 sm:bottom-5 sm:p-5">
        <h2 className="text-xl font-bold leading-tight drop-shadow-md sm:text-2xl">
          {name}{profile.age ? `, ${profile.age}` : ""}
        </h2>
        <p className="text-xs font-medium uppercase tracking-wide text-white/70">{profile.gender}</p>
        <p className="swipe-about mt-1 line-clamp-2 text-sm leading-snug text-white/90">
          {profile.about}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(profile.skills || []).map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-medium leading-none backdrop-blur-sm"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

const Profile = () => {
  const user = useSelector((store) => store.user)
  const dispatch = useDispatch()
  const [draft, setDraft] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const profile = draft || user || { firstName: "", lastName: "", skills: [] }

  const updateField = (event) => {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)
    try {
      const response = await axios.patch(`${BASE_URL}/profile`, {
        firstName: draft.firstName,
        lastName: draft.lastName,
        photoUrl: draft.photoUrl,
        about: draft.about,
        skills: draft.skills,
      }, { withCredentials: true })
      dispatch(addUser(response.data.data))
      setDraft(null)
      setIsEditing(false)
      setSuccess("Profile updated successfully.")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update your profile.")
    } finally {
      setIsSaving(false)
    }
  }

  const updatePassword = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    setIsUpdatingPassword(true)
    try {
      const response = await axios.patch(`${BASE_URL}/profile/password`, {
        password,
      }, { withCredentials: true })
      setPassword("")
      setConfirmPassword("")
      setSuccess(response.data.message || "Password updated successfully.")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update your password.")
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <section className="min-h-full bg-base-200 px-4 py-8 sm:px-6 lg:py-10">
      <div className="profile-layout">
        <div className="profile-editor-column">
          <form onSubmit={saveProfile} className="card border border-base-300 bg-base-100 shadow-lg">
            <div className="card-body gap-6 p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">Profile details</h1>
                  <p className="mt-1 text-sm text-base-content/60">Update the details shown on your profile.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-primary btn-sm"
                  disabled={!user || isSaving}
                  onClick={() => {
                    if (isEditing) {
                      setDraft(null)
                      setIsEditing(false)
                    } else {
                      setDraft({ ...user, skills: [...(user.skills || [])] })
                      setIsEditing(true)
                    }
                    setError("")
                    setSuccess("")
                  }}
                >
                  {isEditing ? "Cancel" : "Edit"}
                </button>
              </div>

              {error && <p role="alert" className="alert alert-error">{error}</p>}
              {success && <p role="status" className="alert alert-success">{success}</p>}

              <div className="grid gap-4 xl:grid-cols-2">
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">First name</span></span>
                  <input className="input input-bordered w-full" name="firstName" value={profile.firstName || ""} onChange={updateField} disabled={!isEditing} required />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Last name</span></span>
                  <input className="input input-bordered w-full" name="lastName" value={profile.lastName || ""} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Email</span></span>
                  <input className="input input-bordered w-full" type="email" value={profile.email || ""} disabled readOnly />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Age</span></span>
                  <input className="input input-bordered w-full" type="number" value={profile.age || ""} disabled readOnly />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Gender</span></span>
                  <input className="input input-bordered w-full" value={profile.gender || ""} disabled readOnly />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Profile photo URL</span></span>
                  <input className="input input-bordered w-full" type="url" name="photoUrl" value={profile.photoUrl || ""} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control xl:col-span-2">
                  <span className="label"><span className="label-text font-medium">About</span></span>
                  <textarea className="textarea textarea-bordered min-h-24 w-full" name="about" value={profile.about || ""} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control xl:col-span-2">
                  <span className="label"><span className="label-text font-medium">Skills</span></span>
                  <input
                    className="input input-bordered w-full"
                    value={(profile.skills || []).join(", ")}
                    onChange={(event) => setDraft((current) => ({
                      ...current,
                      skills: event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean),
                    }))}
                    disabled={!isEditing}
                    aria-label="Skills separated by commas"
                    placeholder="Design, React, Photography"
                  />
                  <span className="label"><span className="label-text-alt">Separate skills with commas.</span></span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary w-full sm:w-auto sm:self-end" disabled={!isEditing || isSaving}>
                {isSaving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>

          <form onSubmit={updatePassword} className="card border border-base-300 bg-base-100 shadow-lg">
            <div className="card-body gap-4 p-5 sm:p-7">
              <div>
                <h2 className="text-xl font-bold">Update password</h2>
                <p className="mt-1 text-sm text-base-content/60">Choose a strong new password.</p>
              </div>
              <div className="grid gap-4 xl:grid-cols-2">
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">New password</span></span>
                  <input className="input input-bordered w-full" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Confirm password</span></span>
                  <input className="input input-bordered w-full" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                </label>
              </div>
              <button type="submit" className="btn btn-secondary w-full sm:w-auto sm:self-end" disabled={isUpdatingPassword || !user}>
                {isUpdatingPassword ? "Updating…" : "Update password"}
              </button>
            </div>
          </form>
        </div>

        <aside className="profile-preview-column">
          <h2 className="text-xl font-bold">Live profile preview</h2>
          <ProfilePreview profile={profile} />
          {isEditing && <p className="mt-3 text-center text-sm text-base-content/60">Changes preview as you edit.</p>}
        </aside>
      </div>
    </section>
  )
}

export default Profile
