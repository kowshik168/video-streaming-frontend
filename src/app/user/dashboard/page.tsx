export default function UserDashboard() {
  return (
    <div className="w-full flex flex-col gap-6 p-6">

      {/* Top Welcome */}
      <div className="bg-[rgb(33,41,70)] rounded-2xl p-6 shadow-md border border-[rgba(255,255,255,0.1)]">
        <h2 className="text-xl font-semibold text-white">Welcome Back 👋</h2>
        <p className="text-[rgba(255,255,255,0.6)] mt-1 text-sm">
          Here is your activity overview
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card */}
        <div className="rounded-2xl bg-[rgb(33,41,70)] p-5 shadow-sm border border-[rgba(255,255,255,0.08)]">
          <h3 className="text-[rgba(255,255,255,0.7)] text-sm">Total Videos Watched</h3>
          <p className="mt-2 text-2xl font-bold text-white">18</p>
        </div>

        <div className="rounded-2xl bg-[rgb(33,41,70)] p-5 shadow-sm border border-[rgba(255,255,255,0.08)]">
          <h3 className="text-[rgba(255,255,255,0.7)] text-sm">Topics Enrolled</h3>
          <p className="mt-2 text-2xl font-bold text-white">5</p>
        </div>

        <div className="rounded-2xl bg-[rgb(33,41,70)] p-5 shadow-sm border border-[rgba(255,255,255,0.08)]">
          <h3 className="text-[rgba(255,255,255,0.7)] text-sm">Last Login</h3>
          <p className="mt-2 text-2xl font-bold text-white">Today</p>
        </div>

        <div className="rounded-2xl bg-[rgb(33,41,70)] p-5 shadow-sm border border-[rgba(255,255,255,0.08)]">
          <h3 className="text-[rgba(255,255,255,0.7)] text-sm">Completed Videos</h3>
          <p className="mt-2 text-2xl font-bold text-white">12</p>
        </div>
      </div>

      {/* Recent Section */}
      <div className="bg-[rgb(33,41,70)] rounded-2xl p-6 shadow-md border border-[rgba(255,255,255,0.08)]">
        <h3 className="text-white font-semibold mb-4">Recently Watched Videos</h3>

        <div className="space-y-3">
          {[1,2,3].map((v) => (
            <div key={v} className="flex items-center justify-between bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] p-3 rounded-xl">
              <p className="text-white text-sm">Video Title {v}</p>
              <span className="text-xs text-[rgba(255,255,255,0.6)]">Completed</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
