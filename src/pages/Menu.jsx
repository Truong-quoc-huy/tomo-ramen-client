import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';

const Menu = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category_id: 1,
    price: '',
    image_url: '',
    is_available: true
  });

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error("Lỗi lấy dữ liệu:", err);
    }
  };

  const fetchCategories = async () => {
    try {
        const res = await axios.get('http://localhost:5000/api/categories');
        setCategories(res.data);
    } catch (err) {
        console.error("Lỗi lấy danh mục:", err);
    }
    };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Đổi trạng thái nhanh không cần mở Modal
  const toggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(`http://localhost:5000/api/products/${id}/status`, {
        is_available: !currentStatus
      });
      fetchProducts(); // Cập nhật lại bảng
    } catch (err) {
      alert("Lỗi khi cập nhật trạng thái!");
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', category_id: 1, price: '', image_url: '', is_available: true });
    setShowModal(true);
  };

  const handleOpenEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      category_id: product.category_id,
      price: product.price,
      image_url: product.image_url,
      is_available: product.is_available
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Huy có chắc chắn muốn xóa món này không?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        fetchProducts();
      } catch (err) {
        alert("Lỗi khi xóa món!");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/products/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/products', formData);
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      alert("Có lỗi xảy ra khi lưu dữ liệu!");
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black text-gray-800 uppercase italic tracking-tighter">Quản lý thực đơn</h2>
            <p className="text-gray-400 text-sm">Gạt nút trạng thái để đóng/mở món nhanh</p>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
          >
            <Plus size={20} /> Thêm món mới
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Hình ảnh</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Món ăn</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Danh mục</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Giá bán</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="w-16 h-12 rounded-lg bg-gray-50 overflow-hidden border border-gray-100">
                      <img 
                        src={product.image_url || 'https://via.placeholder.com/150'} 
                        className="w-full h-full object-cover"
                        alt={product.name}
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150' }}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-800">{product.name}</td>
                  <td className="px-6 py-4">
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                      {product.category_name}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-red-600">
                    {Number(product.price).toLocaleString('vi-VN')}đ
                  </td>
                  <td className="px-6 py-4">
                    {/* NÚT GẠT TRẠNG THÁI NHANH */}
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleStatus(product.id, product.is_available)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200 focus:outline-none ${
                          product.is_available ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-200 ${
                          product.is_available ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                      <span className={`text-[10px] font-black uppercase ${product.is_available ? 'text-green-600' : 'text-gray-400'}`}>
                        {product.is_available ? 'Mở' : 'Khóa'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => handleOpenEdit(product)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors border-blue-100"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border-red-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-xl font-black text-gray-800 uppercase italic">
                  {editingId ? 'Cập nhật món ăn' : 'Thêm món ăn mới'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Tên món</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-red-500 outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  
                  {/* CHỌN DANH MỤC */}
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">
                        Danh mục
                    </label>
                    <select 
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-red-500 outline-none font-bold text-gray-700"
                        value={formData.category_id}
                        onChange={(e) => setFormData({...formData, category_id: parseInt(e.target.value)})}
                    >
                        {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                        ))}
                    </select>
                    </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Giá bán (VNĐ)</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-red-500 outline-none"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                   <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl p-4 bg-gray-50/30">
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-4 tracking-widest">Xem trước hình ảnh</p>
                    <div className="w-full aspect-video rounded-xl bg-white border border-gray-100 overflow-hidden flex items-center justify-center shadow-inner">
                      {formData.image_url ? (
                        <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center text-gray-300">
                          <ImageIcon size={48} strokeWidth={1} />
                          <span className="text-[10px] mt-2 uppercase font-bold text-gray-300">Chưa có ảnh</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Link ảnh</label>
                    <input 
                      type="text"
                      placeholder="Dán link ảnh tại đây..."
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-100 text-xs outline-none"
                      value={formData.image_url}
                      onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                    />
                  </div>
                </div>

                <div className="col-span-2 pt-4 flex gap-4 border-t border-gray-50">
                  <button 
                    type="button" onClick={() => setShowModal(false)}
                    className="flex-1 py-4 font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] py-4 bg-red-600 text-white font-black rounded-xl shadow-lg shadow-red-100 hover:bg-red-700 active:scale-[0.98] transition-all uppercase tracking-widest text-sm"
                  >
                    {editingId ? 'Lưu thay đổi' : 'Xác nhận thêm'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Menu;