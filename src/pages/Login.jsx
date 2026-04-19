import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate(); // Hook để điều hướng trang
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      // 1. Gửi yêu cầu đăng nhập sang Backend
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        username,
        password
      });

      // 2. Nếu Backend trả về dữ liệu thành công
      if (response.data) {
        // Lưu thông tin user vào localStorage để các trang khác có thể dùng
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // 3. Chuyển hướng người dùng sang trang Dashboard
        navigate('/dashboard');
      }
    } catch (err) {
      // Hiển thị lỗi từ Backend hoặc lỗi kết nối
      setError(err.response?.data?.message || "Lỗi kết nối máy chủ!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans text-gray-900">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border-t-8 border-red-600">
        
        {/* Tên quán */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-red-600 tracking-tighter uppercase italic">
            Tomo Ramen
          </h1>
          <p className="text-gray-400 font-bold mt-4 uppercase tracking-[0.2em] text-[10px]">
            Hệ thống quản lý nội bộ
          </p>
        </div>

        {/* Hiển thị lỗi nếu có */}
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 text-center font-bold border border-red-100 animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">
              Tài khoản nhân viên
            </label>
            <input
              type="text"
              required
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all duration-300 placeholder-gray-300"
              placeholder="Nhập username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">
              Mật khẩu bảo mật
            </label>
            <input
              type="password"
              required
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all duration-300 placeholder-gray-300"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-black py-5 rounded-2xl transition-all duration-300 shadow-xl shadow-red-200 mt-6 uppercase tracking-widest text-sm"
          >
            Vào hệ thống
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;