import { Link } from "react-router-dom";
import {
  Plane,
  MapPin,
  Users,
  Sparkles,
  ShieldCheck,
  Wallet,
  ArrowRight,
  Compass,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Find Travel Companions",
    description:
      "Meet like-minded travelers and find people who share your passion for exploring.",
  },
  {
    icon: Sparkles,
    title: "AI Trip Planner",
    description:
      "Create personalized itineraries based on your destination, budget, and interests.",
  },
  {
    icon: ShieldCheck,
    title: "Travel with Confidence",
    description:
      "Connect with a travel community and make informed decisions before your journey.",
  },
  {
    icon: Wallet,
    title: "Manage Your Budget",
    description:
      "Plan your expenses and make your travel budget easier to manage.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-blue-50 px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">
              <Sparkles size={16} />
              Your journey, your people
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Never Travel
              <span className="block text-blue-600">Alone.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
              Discover amazing destinations, find your perfect travel
              companions, and plan your next adventure with AI.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Explore Trips
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/ai-planner"
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-6 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Sparkles size={18} />
                Plan with AI
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3 text-sm text-gray-500">
              <MapPin size={18} className="text-blue-600" />
              Explore destinations. Create memories.
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative flex min-h-72 items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full bg-blue-200 blur-3xl md:h-96 md:w-96"></div>

            <div className="relative w-full max-w-md rounded-3xl border border-white bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Your next adventure</p>

                  <h2 className="mt-1 text-2xl font-bold">Manali, India</h2>
                </div>

                <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                  <Compass size={26} />
                </div>
              </div>

              <div className="mt-5 flex h-44 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-300 via-sky-200 to-emerald-200">
                <div className="text-center">
                  <Plane
                    size={60}
                    className="mx-auto text-white drop-shadow-lg"
                  />

                  <p className="mt-3 font-semibold text-gray-800">
                    Your journey starts here
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Travel together</p>
                  <p className="font-semibold">Make new memories</p>
                </div>

                <div className="rounded-full bg-blue-600 p-3 text-white">
                  <Users size={20} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold uppercase tracking-widest text-blue-600">
              Explore TravelCircle
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Everything you need for your next trip
            </h2>

            <p className="mt-4 leading-7 text-gray-500">
              From finding companions to planning your itinerary, make every
              journey memorable.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-blue-100 p-3 text-blue-600">
                    <Icon size={26} />
                  </div>

                  <h3 className="text-lg font-bold">{feature.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 pb-20 md:px-12">
        <div className="mx-auto max-w-7xl rounded-3xl bg-blue-600 px-6 py-14 text-center text-white md:px-16">
          <h2 className="text-3xl font-bold md:text-4xl">
            Your next adventure is waiting
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-blue-100">
            Find your travel companions and start planning your next
            unforgettable journey.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Join TravelCircle
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row">
          <p className="font-bold">
            TravelCircle <span className="text-blue-600">AI</span>
          </p>

          <p className="text-sm text-gray-500">
            Travel Together. Explore Smarter. Build Memories.
          </p>

          <p className="text-sm text-gray-500">© 2026 TravelCircle AI</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
