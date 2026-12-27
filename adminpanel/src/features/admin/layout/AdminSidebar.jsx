
import {
    LayoutDashboard,
    UserRound,
    ChefHat,
    LogOut,
} from "lucide-react";
import { NavLink } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import './AdminSidebar.css';

const mainNavigation = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Users', path: '/users', icon: UserRound },
    { name: 'Restaurants', path: '/restaurants', icon: ChefHat },
];

const AdminSidebar = ({ onNavigate }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="sidebar">
            <nav className="sidebar-main" aria-label="Admin navigation">

                {mainNavigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}

            </nav>

            <div className="sidebar-bottom">
                <button type="button" onClick={handleLogout} className="sidebar-link sidebar-logout">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
};

export default AdminSidebar;
