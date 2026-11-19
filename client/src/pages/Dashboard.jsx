import { Link } from "react-router-dom";
import {
    Plane,
    MapPin,
    Sparkles,
    User,
    Compass,
    Plus,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();

    const dashboardCards = [
        {
            title: "Explore Trips",
            description: "Discover trips and connect with fellow travelers.",
            icon: Compass,
            link: "/explore",
            button: "Explore Now",
        },
        {
            title: "Create a Trip",
            description: "Plan your next adventure and invite travelers.",
            icon: Plus,
            link: "/create-trip",
            button: "Create Trip",
        },
        {
            title: "AI Trip Planner",
            description: "Generate personalized travel itineraries with AI.",
            icon: Sparkles,
            link: "/ai-planner",
            button: "Plan with AI",
        },
        {
            title: "My Profile",
            description: "Manage your account and travel preferences.",
            icon: User,
            link: "/profile",
            button: "View Profile",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Welcome section */}
                <div className="mb-10 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-lg sm:p-10">
                    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-sm font-medium text-blue-100">
                                YOUR TRAVEL DASHBOARD
                            </p>

                            <h1 className="text-3xl font-bold sm:text-4xl">
                                Welcome, {user?.name || "Traveler"}!
                            </h1>

                            <p className="mt-3 max-w-xl text-blue-100">
                                Your next adventure starts here.
                                Explore destinations, meet travelers,
                                and create unforgettable memories.
                            </p>
                        </div>

                        <div className="hidden rounded-2xl bg-white/15 p-5 sm:block">
                            <Plane size={52} />
                        </div>
                    </div>
                </div>

                {/* Dashboard heading */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Your Travel Hub
                    </h2>

                    <p className="mt-1 text-gray-500">
                        Everything you need for your next journey.
                    </p>
                </div>

                {/* Dashboard cards */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {dashboardCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                            >
                                <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <Icon size={25} />
                                </div>

                                <h3 className="text-lg font-bold text-gray-900">
                                    {card.title}
                                </h3>

                                <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                                    {card.description}
                                </p>

                                <Link
                                    to={card.link}
                                    className="mt-5 inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
                                >
                                    {card.button}
                                    <ArrowRight size={17} />
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* Quick information */}
                <div className="mt-10 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                    <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <MapPin size={24} />
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900">
                                Ready for your next adventure?
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Find a travel group or create your own trip
                                to start exploring together.
                            </p>

                            <Link
                                to="/explore"
                                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Find travel groups
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;