import React from 'react';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  ClipboardList, 
  Users, 
  Layers,
  Settings, 
  LogOut,
  Store
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Tổng quan', path: '/dashboard' },
    { icon: <ClipboardList size={20} />, label: 'Đơn hàng', path: '/orders' },
    { icon: <UtensilsCrossed size={20} />, label: 'Thực đơn', path: '/menu' },
    { icon: <Layers size={20} />, label: 'Danh mục', path: '/categories' },
    { icon: <Store size={20} />, label: 'Quản lý bàn', path: '/tables' },
    { icon: <Users size={20} />, label: 'Nhân viên', path: '/Employees' },
    { icon: <Settings size={20} />, label: 'Cài đặt', path: '/settings' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-8">
        <h1 className="text-2xl font-black text-red-600 tracking-tighter uppercase italic">
          Tomo Ramen
        </h1>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center gap-4 px-4 py-3 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 font-bold text-sm group"
          >
            <span className="group-hover:scale-110 transition-transform">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-50">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold">
            {user?.full_name?.charAt(0) || 'H'}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">{user?.full_name || 'Huy Trương'}</p>
            <p className="text-[10px] text-gray-400 uppercase font-bold">{user?.role || 'Admin'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3 text-gray-400 hover:text-red-600 transition-colors font-bold text-sm"
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default Sidebar;