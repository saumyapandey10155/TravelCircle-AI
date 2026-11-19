import { Routes, Route, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PlaceholderPage from "./pages/PlaceholderPage";
import Navbar from "./components/Navbar";
import Explore from "./pages/Explore";
import TripDetails from "./pages/TripDetails";
import ManageJoinRequests from "./pages/ManageJoinRequests";
import MyTrips from "./pages/MyTrips";
import CreateTrip from "./pages/CreateTrip";
import AIPlanner from "./pages/AIPlanner";

import MyAIPlans from "./pages/MyAIPlans";

import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";

import GroupChat from "./pages/GroupChat";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const location = useLocation();

  const authPages = ["/login", "/register"];
  const hideNavbar = authPages.includes(location.pathname);

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/trips/:id" element={<TripDetails />} />

        <Route path="/ai-planner" element={<AIPlanner />} />

        {/* Protected pages */}
        <Route element={<ProtectedRoute />}>
          <Route path="/my-trips" element={<MyTrips />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/create-trip" element={<CreateTrip />} />

          <Route path="/trips/:id/requests" element={<ManageJoinRequests />} />

          <Route path="/my-ai-plans" element={<MyAIPlans />} />

          <Route path="/trips/:id/chat" element={<GroupChat />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
