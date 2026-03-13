import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FaTachometerAlt, FaUserNinja, FaDungeon, FaShieldAlt, FaSkull } from 'react-icons/fa';
import { FaMoon, FaSun } from 'react-icons/fa';
import { useTheme } from '../hooks/useTheme';
import styles from './Navbar.module.scss';

const navItems = [
  { to: '/', label: 'Dashboard', icon: <FaTachometerAlt />, end: true },
  { to: '/hunters', label: 'Hunters', icon: <FaUserNinja /> },
  { to: '/gates', label: 'Gates', icon: <FaDungeon /> },
  { to: '/guilds', label: 'Guilds', icon: <FaShieldAlt /> },
  { to: '/shadow-army', label: 'Shadow Army', icon: <FaSkull /> },
];

export function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className={`navbar navbar-expand-lg ${styles.navbar}`}>
      <div className="container-fluid">
        <NavLink to="/" className={`navbar-brand ${styles.brand}`}>
          ◈ Shadow Monarch
        </NavLink>

        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse ${expanded ? 'show' : ''}`}
          id="navbarNav"
        >
          <ul className="navbar-nav ms-auto align-items-lg-center gap-1">
            {navItems.map((item) => (
              <li key={item.to} className="nav-item">
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setExpanded(false)}
                  className={({ isActive }) =>
                    `nav-link ${styles.navLink} ${isActive ? styles.active : ''}`
                  }
                >
                  <span className={styles.icon}>{item.icon}</span>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="nav-item ms-lg-2">
              <button
                className={styles.themeToggle}
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {theme === 'dark' ? <FaSun /> : <FaMoon />}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
