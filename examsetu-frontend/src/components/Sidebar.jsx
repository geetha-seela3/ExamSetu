
function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  userRole,
}) {
  const menuItems = [
    { name: "Home", icon: "🏠" },
    { name: "Explore Exams", icon: "🔍" },
    { name: "Eligibility", icon: "✓" },
    { name: "Saved Exams", icon: "🔖" },
    { name: "Applications", icon: "📋" },
    { name: "Preparation", icon: "📚" },
    { name: "My Profile", icon: "👤" },

    ...(userRole === "ADMIN"
      ? [{ name: "Admin Dashboard", icon: "⚙️" }]
      : []),
  ];

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose}></div>
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <h2 className="sidebar-logo">ExamSetu</h2>

        <p className="menu-heading">MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => {
                onNavigate(item.name);
                onClose();
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
