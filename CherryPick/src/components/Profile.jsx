import { useState } from "react"
import "./Profile.css"

const DEFAULT_PHOTO = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80"

const DEFAULT_PROFILE = {
  firstName: "Taylor",
  lastName: "Morgan",
  email: "taylor.morgan@example.com",
  age: 26,
  gender: "female",
  photoUrl: DEFAULT_PHOTO,
  about: "Product designer, weekend baker, and always looking for a new hiking trail.",
  skills: ["UI/UX Design", "Figma", "Illustration"],
}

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
          {name}, <span className="font-medium">{profile.age}</span>
        </h2>
        <p className="text-xs font-medium uppercase tracking-wide text-white/70">{profile.gender}</p>
        <p className="swipe-about mt-1 line-clamp-2 text-sm leading-snug text-white/90">
          {profile.about}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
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
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [savedProfile, setSavedProfile] = useState(DEFAULT_PROFILE)
  const [isEditing, setIsEditing] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
  }

  const saveProfile = (event) => {
    event.preventDefault()
    setSavedProfile(profile)
    setIsEditing(false)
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
                  <p className="mt-1 text-sm text-base-content/60">Changes are saved only in this local preview.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-primary btn-sm"
                  onClick={() => {
                    if (isEditing) setProfile(savedProfile)
                    setIsEditing((editing) => !editing)
                  }}
                >
                  {isEditing ? "Cancel" : "Edit"}
                </button>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">First name</span></span>
                  <input className="input input-bordered w-full" name="firstName" value={profile.firstName} onChange={updateField} disabled={!isEditing} required />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Last name</span></span>
                  <input className="input input-bordered w-full" name="lastName" value={profile.lastName} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Email</span></span>
                  <input className="input input-bordered w-full" type="email" name="email" value={profile.email} onChange={updateField} disabled={!isEditing} required />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Age</span></span>
                  <input className="input input-bordered w-full" type="number" name="age" min="18" value={profile.age} onChange={updateField} disabled={!isEditing} required />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Gender</span></span>
                  <select className="select select-bordered w-full" name="gender" value={profile.gender} onChange={updateField} disabled={!isEditing} required>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="others">Other</option>
                  </select>
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Profile photo URL</span></span>
                  <input className="input input-bordered w-full" type="url" name="photoUrl" value={profile.photoUrl} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control xl:col-span-2">
                  <span className="label"><span className="label-text font-medium">About</span></span>
                  <textarea className="textarea textarea-bordered min-h-24 w-full" name="about" value={profile.about} onChange={updateField} disabled={!isEditing} />
                </label>
                <label className="form-control xl:col-span-2">
                  <span className="label"><span className="label-text font-medium">Skills</span></span>
                  <input
                    className="input input-bordered w-full"
                    value={profile.skills.join(", ")}
                    onChange={(event) => setProfile((current) => ({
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

              <button type="submit" className="btn btn-primary w-full sm:w-auto sm:self-end" disabled={!isEditing}>
                Save profile
              </button>
            </div>
          </form>

          <div className="card border border-base-300 bg-base-100 shadow-lg">
            <div className="card-body gap-4 p-5 sm:p-7">
              <div>
                <h2 className="text-xl font-bold">Update password</h2>
                <p className="mt-1 text-sm text-base-content/60">Password updates are unavailable in this local preview.</p>
              </div>
              <div className="grid gap-4 xl:grid-cols-2">
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">New password</span></span>
                  <input className="input input-bordered w-full" type="password" autoComplete="new-password" disabled />
                </label>
                <label className="form-control">
                  <span className="label"><span className="label-text font-medium">Confirm password</span></span>
                  <input className="input input-bordered w-full" type="password" autoComplete="new-password" disabled />
                </label>
              </div>
              <button type="button" className="btn btn-secondary w-full sm:w-auto sm:self-end" disabled>
                Update password
              </button>
            </div>
          </div>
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
