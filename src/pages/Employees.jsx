import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, User, Key, ShieldCheck, Save, Eye, EyeOff } from 'lucide-react';

const Employees = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showPassword, setShowPassword] = useState(false); // Ẩn/hiện mật khẩu
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    role: 'Nhân viên'
  });

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users');
      setUsers(res.data);
    } catch (err) {
      console.error("Lỗi lấy danh sách người dùng:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ username: '', password: '', full_name: '', role: 'Nhân viên' });
    setShowModal(true);
  };

  const handleOpenEdit = (user) => {
    setEditingId(user.id);
    setFormData({ 
      username: user.username, 
      password: user.password, 
      full_name: user.full_name, 
      role: user.role 
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/users/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/users', formData);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      alert("Lỗi khi lưu dữ liệu!");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Huy có chắc muốn xóa tài khoản này không?")) {
      try {
        await axios.delete(`http://localhost:5000/api/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert("Lỗi khi xóa người dùng!");
      }
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-900">
      <Sidebar />
      <main className="ml-64 flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase italic tracking-tighter">Quản trị nhân sự</h2>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Quản lý tài khoản và phân quyền hệ thống</p>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-[#b91c1c] text-white px-6 py-3 rounded-xl font-black hover:bg-red-800 transition-all shadow-lg shadow-red-100 text-xs uppercase tracking-widest"
          >
            <Plus size={18} /> Tạo tài khoản
          </button>
        </div>

        {/* Bảng danh sách nhân viên */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead className="bg-[#f3f4f6] border-b border-gray-200">
            <tr>
                <th className="px-8 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest">Họ và tên</th>
                <th className="px-8 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest">Tên đăng nhập</th>
                <th className="px-8 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest">Mật khẩu</th> {/* Cột mới */}
                <th className="px-8 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest">Quyền hạn</th>
                <th className="px-8 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest text-center">#</th>
            </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-red-50 text-[#b91c1c] flex items-center justify-center font-black text-xs border border-red-100">
                        {user.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-sm text-gray-800">{user.full_name}</span>
                    </div>
                </td>
                <td className="px-8 py-5 text-sm">
                    <code className="bg-blue-50 px-2 py-1 rounded text-blue-600 font-bold">{user.username}</code>
                </td>
                {/* PHẦN HIỂN THỊ MẬT KHẨU ĐÂY HUY NHÉ */}
                <td className="px-8 py-5 text-sm">
                    <div className="flex items-center gap-2">
                    <Key size={14} className="text-gray-400" />
                    <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 text-xs">
                        {user.password}
                    </span>
                    </div>
                </td>
                <td className="px-8 py-5">
                    <span className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase border whitespace-nowrap ${
                        user.role === 'Admin' 
                        ? 'bg-purple-100 text-purple-700 border-purple-200' 
                        : 'bg-blue-100 text-blue-700 border-blue-200'
                    }`}>
                        {user.role}
                    </span>
                </td>
                <td className="px-8 py-5">
                    <div className="flex justify-center gap-2">
                    <button onClick={() => handleOpenEdit(user)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(user.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                    </div>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>

        {/* Modal Thêm/Sửa theo cấu trúc bảng USERS */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-200 relative">
              <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={24} /></button>
              
              <div className="p-10">
                <h3 className="text-xl font-black uppercase italic mb-8 tracking-tighter">
                  {editingId ? 'Cập nhật tài khoản' : 'Tạo mới người dùng'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Họ và tên nhân viên</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input type="text" required placeholder="Nguyễn Văn A" className="w-full pl-12 pr-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 font-bold outline-none focus:ring-1 focus:ring-red-500"
                        value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Tên đăng nhập</label>
                      <input type="text" required placeholder="username123" className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 font-bold outline-none focus:ring-1 focus:ring-red-500 text-sm"
                        value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Vai trò (Role)</label>
                      <select className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 font-bold outline-none text-sm"
                        value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                        <option value="Nhân viên">Nhân viên</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Mật khẩu</label>
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required 
                        className="w-full pl-12 pr-12 py-3 rounded-2xl bg-gray-50 border border-gray-100 font-bold outline-none focus:ring-1 focus:ring-red-500"
                        value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" className="w-full py-4 bg-[#b91c1c] text-white font-black rounded-2xl shadow-lg hover:bg-red-800 transition-all uppercase tracking-widest text-[10px] mt-4 flex items-center justify-center gap-2">
                    <Save size={16} /> {editingId ? 'Cập nhật tài khoản' : 'Xác nhận tạo tài khoản'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Employees;