
import { useEffect, useState } from "react"
import axios from "axios"
import { BASE_URL } from "../config"

const Requests = () => {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [pendingRequestId, setPendingRequestId] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let isActive = true
    axios.get(`${BASE_URL}/user/requests/received`, { withCredentials: true })
      .then((response) => {
        if (isActive) setRequests(response.data.data || [])
      })
      .catch((requestError) => {
        if (isActive) {
          setError(requestError.response?.data?.message || "Could not load connection requests.")
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const reviewRequest = async (requestId, action) => {
    setPendingRequestId(requestId)
    setError("")
    try {
      await axios.post(
        `${BASE_URL}/request/review/${action}/${requestId}`,
        {},
        { withCredentials: true }
      )
      setRequests((currentRequests) => currentRequests.filter((request) => request._id !== requestId))
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update this request.")
    } finally {
      setPendingRequestId(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Connection requests</h1>
        <p className="mt-2 text-base-content/60">People who would like to connect with you.</p>
      </header>

      {error && <p role="alert" className="alert alert-error mb-6">{error}</p>}
      {isLoading ? (
        <p className="py-12 text-center text-base-content/60">Loading requests…</p>
      ) : requests.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {requests.map((request) => {
            const sender = request.fromUserId
            const name = [sender?.firstName, sender?.lastName].filter(Boolean).join(" ")
            const isPending = pendingRequestId === request._id

            return (
              <article key={request._id} className="card border border-base-300 bg-base-100 shadow-sm">
                <div className="card-body flex-row items-center gap-4 p-5">
                  <img
                    className="h-16 w-16 rounded-full object-cover"
                    src={sender?.photoUrl}
                    alt={name}
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{name}</h2>
                    <p className="text-sm text-base-content/60">
                      {[sender?.age, sender?.gender].filter(Boolean).join(" · ")}
                    </p>
                    {sender?.about && <p className="mt-2 line-clamp-2 text-sm">{sender.about}</p>}
                  </div>
                </div>
                <div className="card-actions justify-end px-5 pb-5">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={isPending}
                    onClick={() => reviewRequest(request._id, "rejected")}
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isPending}
                    onClick={() => reviewRequest(request._id, "accepted")}
                  >
                    {isPending ? "Saving…" : "Accept"}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <p className="py-12 text-center text-base-content/60">You don’t have any connection requests yet.</p>
      )}
    </section>
  )
}

export default Requests