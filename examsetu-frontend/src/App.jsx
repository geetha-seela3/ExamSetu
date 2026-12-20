
import { useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import ExploreExams from "./pages/ExploreExams";
import Eligibility from "./pages/Eligibility";
import SavedExams from "./pages/SavedExams";
import Applications from "./pages/Applications";
import Preparation from "./pages/Preparation";
import AdminDashboard from "./pages/AdminDashboard";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { useTheme } from "./context/ThemeContext";

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("examsetuUser")) || null;
    } catch {
      return null;
    }
  });

  const [authPage, setAuthPage] = useState("Login");
  const [activePage, setActivePage] = useState("Home");

  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth > 768
  );

  const { darkMode, toggleTheme } = useTheme();

  // Login
  const handleLogin = (userData) => {
    localStorage.setItem("examsetuUser", JSON.stringify(userData));
    setUser(userData);
    setActivePage("Home");
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("examsetuUser");
    setUser(null);
    setAuthPage("Login");
    setActivePage("Home");
  };

  // Sidebar navigation
  const handleNavigation = (page) => {
    if (page === "Admin Dashboard" && user?.role !== "ADMIN") {
      setActivePage("Home");
      return;
    }

    setActivePage(page);

    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  // Display selected page
  const renderPage = () => {
    switch (activePage) {
      case "Home":
        return <Home />;

      case "Explore Exams":
        return <ExploreExams userId={user.userId} />;

      case "Eligibility":
        return <Eligibility />;

      case "Saved Exams":
        return <SavedExams userId={user.userId} />;

      case "Applications":
        return <Applications userId={user.userId} />;

      case "Preparation":
        return <Preparation userId={user.userId} />;

      case "My Profile":
        return <Profile userEmail={user.email} />;

      case "Admin Dashboard":
        return user?.role === "ADMIN" ? <AdminDashboard userId={user.userId} /> : <Home />;

      default:
        return <Home />;
    }
  };

  // Login and Register pages
  if (!user) {
    if (authPage === "Register") {
      return (
        <Register
          onNavigateToLogin={() => setAuthPage("Login")}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onNavigateToRegister={() => setAuthPage("Register")}
      />
    );
  }

  // Main application
  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userRole={user.role}
      />

      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen((previous) => !previous)}
          >
            ☰
          </button>

          <div className="topbar-actions">
            <span>{user.email}</span>

            <button className="theme-toggle" onClick={toggleTheme}>
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>

            <button onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <section className="page-content">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}

export default App;
