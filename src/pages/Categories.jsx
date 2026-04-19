import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, ArrowUpDown } from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', sort_order: 0 });

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/categories');
      setCategories(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', sort_order: 0 });
    setShowModal(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, sort_order: cat.sort_order });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/categories/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/categories', formData);
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) { alert("Lỗi khi lưu dữ liệu!"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Huy có chắc muốn xóa nhóm này không?")) {
      try {
        await axios.delete(`http://localhost:5000/api/categories/${id}`);
        fetchCategories();
      } catch (err) {
        alert(err.response?.data?.message || "Lỗi hệ thống!");
      }
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase italic tracking-tighter text-gray-800">Cài đặt Danh mục</h2>
            <p className="text-gray-400 text-sm italic">Sắp xếp thứ tự để hiển thị trên thực đơn của khách</p>
          </div>
          <button onClick={handleOpenAdd} className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-red-100">
            <Plus size={20} /> Thêm nhóm mới
          </button>
        </div>

        <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest w-20">Thứ tự</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Tên nhóm món</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2 font-black text-red-600 bg-red-50 px-2 py-1 rounded-lg text-xs w-fit">
                      #{cat.sort_order}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-700">{cat.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleOpenEdit(cat)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(cat.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Thêm/Sửa */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
              <form onSubmit={handleSubmit} className="p-8 space-y-5">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-black uppercase italic text-gray-800">{editingId ? 'Sửa danh mục' : 'Thêm danh mục'}</h3>
                  <button type="button" onClick={() => setShowModal(false)}><X size={20}/></button>
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1">Tên nhóm món</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 font-bold outline-none focus:ring-2 focus:ring-red-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1">Vị trí hiển thị (Số càng nhỏ càng đứng đầu)</label>
                  <input type="number" required className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 font-bold outline-none focus:ring-2 focus:ring-red-500" value={formData.sort_order} onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value)})} />
                </div>

                <button type="submit" className="w-full py-4 bg-red-600 text-white font-black rounded-xl shadow-lg hover:bg-red-700 uppercase tracking-widest text-sm">Lưu dữ liệu</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Categories;