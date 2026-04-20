import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { 
  Plus, Edit2, Trash2, X, Utensils, 
  Download, RefreshCw, Save, LayoutGrid 
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const Tables = () => {
  const navigate = useNavigate(); 
  const [tables, setTables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ 
    table_number: '', 
    qr_code_url: '', 
    status: 'Đang mở' 
  });

const BASE_CUSTOMER_URL = "http://192.168.234.210:5173/customer";

  const fetchTables = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tables');
      setTables(res.data);
    } catch (err) {
      console.error("Lỗi lấy dữ liệu bàn:", err);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const generateSlug = (text) => {
    if (!text) return "";
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/([^0-9a-z-\s])/g, "")
      .replace(/(\s+)/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleTableNameChange = (e) => {
    const name = e.target.value;
    const slug = generateSlug(name);
    setFormData({
      ...formData,
      table_number: name,
      qr_code_url: name ? `${BASE_CUSTOMER_URL}/${slug}` : ''
    });
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ table_number: '', qr_code_url: '', status: 'Đang mở' });
    setShowModal(true);
  };

  const handleOpenEdit = (table) => {
    setEditingId(table.id);
    const currentSlug = generateSlug(table.table_number);
    setFormData({ 
      table_number: table.table_number, 
      qr_code_url: `${BASE_CUSTOMER_URL}/${currentSlug}`, 
      status: table.status 
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/tables/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/tables', formData);
      }
      setShowModal(false);
      fetchTables();
    } catch (err) {
      alert("Lỗi khi lưu dữ liệu bàn!");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Huy có chắc muốn xóa bàn này không?")) {
      try {
        await axios.delete(`http://localhost:5000/api/tables/${id}`);
        fetchTables();
        setShowModal(false);
      } catch (err) {
        alert("Lỗi khi xóa bàn!");
      }
    }
  };

  return (
    <div className="flex bg-[#fcfcfc] min-h-screen font-sans text-gray-900 text-left">
      <Sidebar />
      <main className="ml-64 flex-1 p-10 relative">
        
        {/* TIÊU ĐỀ TRANG - Đã thêm giống trang Orders */}
        <div className="mb-10 text-left">
          <h2 className="text-3xl font-[900] uppercase italic tracking-tighter flex items-center gap-3">
            <LayoutGrid className="text-[#b91c1c]" size={32} /> Quản Lý Sơ Đồ Bàn
          </h2>
          <p className="text-gray-400 font-bold mt-1 uppercase text-[10px] tracking-[0.2em]">
            Thiết lập bàn ăn và mã QR cho khách hàng
          </p>
        </div>

        {/* Nút thêm mới */}
        <div className="flex gap-4 mb-8">
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-[#b91c1c] text-white px-8 py-3.5 rounded-[20px] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-red-100 hover:bg-red-800 transition-all active:scale-95"
          >
            <Plus size={18} /> Thêm bàn mới
          </button>
        </div>

        {/* Danh sách bàn */}
        <div className="bg-white rounded-[32px] shadow-[0_10px_40px_rgb(0,0,0,0.03)] border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#fcfcfc] border-b border-gray-100">
              <tr>
                <th className="px-10 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest w-1/2">Tên bàn</th>
                <th className="px-10 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Trạng thái</th>
                <th className="px-10 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tables.map((table) => (
                <tr key={table.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-5">
                      <button 
                        title="Xem giao diện khách"
                        onClick={() => navigate(`/customer/${generateSlug(table.table_number)}`)}
                        className="bg-red-50 p-3 rounded-2xl text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white transition-all active:scale-90 shadow-sm border border-red-100"
                      >
                        <Utensils size={18} />
                      </button>
                      <span className="font-black text-gray-800 text-lg tracking-tight uppercase italic">
                        Bàn {table.table_number}
                      </span>
                    </div>
                  </td>
                  <td className="px-10 py-6 text-center">
                    <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      table.status === 'Đang đóng' 
                      ? 'bg-red-500 text-white border-transparent' 
                      : 'bg-green-50 text-green-600 border-green-100'
                    }`}>
                      {table.status}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-center">
                    <button 
                      onClick={() => handleOpenEdit(table)} 
                      className="p-3 text-gray-400 hover:text-gray-900 hover:bg-white rounded-xl transition-all shadow-sm group-hover:shadow-md"
                    >
                      <Edit2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Thêm/Sửa Bàn */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[45px] w-full max-w-4xl overflow-hidden shadow-2xl flex relative animate-in zoom-in duration-300">
              <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-gray-300 hover:bg-red-50 hover:text-[#b91c1c] rounded-full p-2 z-10 transition-all"><X size={24} /></button>

              {/* Bên trái: QR Preview */}
              <div className="w-5/12 p-14 border-r border-dashed border-gray-100 flex flex-col items-center justify-center bg-gray-50/30">
                <h3 className="text-2xl font-[900] uppercase italic mb-10 self-start text-gray-800 tracking-tighter">
                  {formData.table_number ? `Mã QR Bàn ${formData.table_number}` : 'Thông tin bàn'}
                </h3>
                <div className="bg-white p-8 rounded-[40px] shadow-xl shadow-gray-200/50 border border-gray-50 mb-8">
                  <QRCodeSVG value={formData.qr_code_url || "http://tomo.com"} size={220} />
                </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Quét để đặt món tại chỗ</p>
              </div>

              {/* Bên phải: Form */}
              <div className="w-7/12 p-16 flex flex-col justify-center text-left">
                <form onSubmit={handleSubmit} className="space-y-10">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-4 tracking-[0.2em] text-left">Số hiệu bàn</label>
                    <input 
                      type="text" required
                      placeholder="Ví dụ: 01, 02, VIP..."
                      className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none font-black text-gray-800 focus:ring-2 focus:ring-red-100 transition-all text-lg"
                      value={formData.table_number}
                      onChange={handleTableNameChange}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-4 tracking-[0.2em] text-left">Đường dẫn QR (Hệ thống tự tạo)</label>
                    <input 
                      type="text" disabled
                      className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 text-[11px] text-gray-400 font-bold cursor-not-allowed italic"
                      value={formData.qr_code_url}
                    />
                  </div>

                  <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[28px] border border-gray-100 shadow-inner">
                    <span className="text-xs font-black text-gray-700 uppercase tracking-widest">Trạng thái phục vụ</span>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, status: formData.status === 'Đang mở' ? 'Đang đóng' : 'Đang mở'})}
                      className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 shadow-sm ${formData.status === 'Đang đóng' ? 'bg-[#b91c1c]' : 'bg-green-500'}`}
                    >
                      <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-all duration-300 ${formData.status === 'Đang đóng' ? 'translate-x-9' : 'translate-x-1'}`} />
                    </button>
                  </div>

                  <div className="flex gap-5 pt-4">
                    <button type="submit" className="flex-[2] py-5 bg-[#b91c1c] text-white font-[900] rounded-[24px] flex items-center justify-center gap-3 hover:bg-red-800 shadow-xl shadow-red-100 active:scale-95 transition-all uppercase text-[11px] tracking-[0.2em]">
                      <Save size={20} /> Lưu bàn
                    </button>
                    {editingId && (
                      <button type="button" onClick={() => handleDelete(editingId)} className="flex-1 py-5 bg-white border border-red-100 text-red-500 font-black rounded-[24px] hover:bg-red-50 transition-all text-[11px] uppercase tracking-widest">Xóa</button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Tables;