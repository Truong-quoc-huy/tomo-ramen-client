import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { 
  TrendingUp, ShoppingBag, Users, Calendar, 
  CheckCircle, LayoutDashboard, Eye, X, Soup, 
  Search, Phone, Clock
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ todayRevenue: 0, newOrders: 0, activeTables: 0, totalTables: 0 });
  const [allHistory, setAllHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchData = async () => {
    try {
      const [orderRes, tableRes] = await Promise.all([
        axios.get('http://localhost:5000/api/orders'),
        axios.get('http://localhost:5000/api/tables')
      ]);
      
      const allOrders = orderRes.data;
      const allTables = tableRes.data;

      // Lọc đơn đã thanh toán và sắp xếp mới nhất lên đầu
      const paidOrders = allOrders.filter(o => o.status === 'Đã thanh toán');
      paidOrders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      setAllHistory(paidOrders);
      setFilteredHistory(paidOrders);

      // Thống kê doanh thu hôm nay
      const todayStr = new Date().toLocaleDateString('en-CA');
      const todayPaid = paidOrders.filter(o => new Date(o.created_at).toLocaleDateString('en-CA') === todayStr);
      const revenue = todayPaid.reduce((sum, o) => sum + Number(o.total_amount), 0);

      setStats({
        todayRevenue: revenue,
        newOrders: allOrders.filter(o => o.status === 'Chờ xác nhận').length,
        activeTables: allTables.filter(t => t.status === 'Occupied').length,
        totalTables: allTables.length
      });
    } catch (err) {
      console.error("Lỗi tải dữ liệu Dashboard:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Logic Tìm kiếm và Lọc ngày
  useEffect(() => {
    let result = allHistory;
    if (searchTerm) {
      result = result.filter(o => 
        o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        o.customer_phone?.includes(searchTerm) ||
        o.id?.toString().includes(searchTerm)
      );
    }
    if (filterDate) {
      result = result.filter(o => new Date(o.created_at).toLocaleDateString('en-CA') === filterDate);
    }
    setFilteredHistory(result);
  }, [searchTerm, filterDate, allHistory]);

  const formatDateTime = (dateString) => {
    const d = new Date(dateString);
    const time = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const date = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    return `${time} - ${date}`;
  };

  return (
    <div className="flex bg-[#fcfcfc] min-h-screen font-sans text-gray-900 text-left">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-10 relative text-left">
        {/* TIÊU ĐỀ TRANG */}
        <div className="mb-10 text-left">
          <h2 className="text-3xl font-[900] uppercase italic tracking-tighter flex items-center gap-3">
            <LayoutDashboard className="text-[#b91c1c]" size={32} /> Tổng Quan Hệ Thống
          </h2>
          <p className="text-gray-400 font-bold mt-1 uppercase text-[10px] tracking-[0.2em]">Báo cáo doanh thu và lịch sử đơn hàng</p>
        </div>

        {/* THẺ THỐNG KÊ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-8 rounded-[35px] shadow-sm border border-gray-50 flex items-center gap-6 group hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-green-50 rounded-3xl flex items-center justify-center text-green-500"><TrendingUp size={32} /></div>
            <div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Doanh thu hôm nay</p>
              <h3 className="text-2xl font-[900] text-gray-800 tracking-tighter">{stats.todayRevenue.toLocaleString()}đ</h3>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[35px] shadow-sm border border-gray-50 flex items-center gap-6 group hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-red-50 rounded-3xl flex items-center justify-center text-[#b91c1c]"><ShoppingBag size={32} /></div>
            <div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Đơn mới</p>
              <h3 className="text-2xl font-[900] text-[#b91c1c] tracking-tighter">{stats.newOrders} Đơn</h3>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[35px] shadow-sm border border-gray-50 flex items-center gap-6 group hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-500"><Users size={32} /></div>
            <div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Bàn sử dụng</p>
              <h3 className="text-2xl font-[900] text-gray-800 tracking-tighter">{stats.activeTables} / {stats.totalTables}</h3>
            </div>
          </div>
        </div>

        {/* LỊCH SỬ THANH TOÁN */}
        <div className="bg-white rounded-[40px] p-10 shadow-[0_15px_50px_rgb(0,0,0,0.03)] border border-gray-50 text-left">
          
          {/* THANH CÔNG CỤ TÌM KIẾM */}
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-[900] uppercase italic tracking-tighter flex items-center gap-3">
               <Calendar className="text-[#b91c1c]" size={24} /> Lịch sử giao dịch
            </h3>
            <div className="flex items-center gap-4">
              <div className="relative w-72">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text"
                  placeholder="Tìm tên, SĐT hoặc mã đơn..."
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl font-bold text-xs focus:ring-2 focus:ring-red-100 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <input 
                type="date"
                className="px-4 py-3 bg-gray-50 border-none rounded-xl font-bold text-xs focus:ring-2 focus:ring-red-100 outline-none"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="pb-5">Mã đơn</th>
                  <th className="pb-5">Thông tin khách hàng</th>
                  <th className="pb-5 text-center">Bàn</th>
                  <th className="pb-5 text-right">Tổng tiền</th>
                  <th className="pb-5 text-center">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredHistory.map((order, index) => {
                  const currentDate = new Date(order.created_at).toLocaleDateString();
                  const prevDate = index > 0 ? new Date(filteredHistory[index-1].created_at).toLocaleDateString() : null;
                  const isNewDay = currentDate !== prevDate;

                  return (
                    <React.Fragment key={order.id}>
                      {isNewDay && (
                        <tr>
                          <td colSpan="5" className="pt-10 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="h-[1px] w-8 bg-gray-200"></div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
                                    {new Date(order.created_at).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
                                </span>
                            </div>
                          </td>
                        </tr>
                      )}
                      <tr className="group hover:bg-gray-50/50 transition-all">
                        <td className="py-6 font-black text-blue-600 text-base italic">#{order.id.toString().padStart(4, '0')}</td>
                        <td className="py-6">
                          <p className="text-base font-[900] text-gray-800 uppercase italic leading-none">{order.customer_name || "Khách lẻ"}</p>
                          <div className="flex items-center gap-3 mt-2 text-gray-400 font-bold text-[12px]">
                            <span className="flex items-center gap-1"><Phone size={12}/> {order.customer_phone || "---"}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-gray-500"><Clock size={12}/> {formatDateTime(order.created_at)}</span>
                          </div>
                        </td>
                        <td className="py-6 text-center">
                          <span className="bg-red-50 text-[#b91c1c] px-4 py-2 rounded-xl font-black text-sm border border-red-100">{order.table_id}</span>
                        </td>
                        <td className="py-6 text-right font-[900] text-gray-900 text-xl tracking-tighter">
                          {Number(order.total_amount).toLocaleString()}đ
                        </td>
                        <td className="py-6 text-center">
                          <button onClick={() => { setSelectedOrder(order); setShowModal(true); }} className="p-3 bg-gray-100 text-gray-400 hover:bg-[#b91c1c] hover:text-white rounded-xl transition-all"><Eye size={20} /></button>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL CHI TIẾT ĐƠN HÀNG LỊCH SỬ */}
        {showModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-6 text-left">
            <div className="bg-white rounded-[45px] w-full max-w-4xl overflow-hidden shadow-2xl relative animate-in zoom-in duration-300">
              <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-gray-400 hover:text-red-600 p-2"><X size={32} /></button>
              <div className="p-12 text-left">
                <div className="flex justify-between items-start mb-10 border-b border-dashed border-gray-100 pb-8">
                    <div className="text-left">
                        <h3 className="text-3xl font-[900] uppercase italic tracking-tighter text-left">Hóa Đơn #{selectedOrder.id.toString().padStart(4, '0')}</h3>
                        <p className="text-gray-400 font-bold text-[11px] uppercase mt-1 tracking-widest text-left">{formatDateTime(selectedOrder.created_at)}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 text-right">Vị trí</p>
                        <span className="text-2xl font-black text-red-600 italic">BÀN SỐ {selectedOrder.table_id}</span>
                    </div>
                </div>

                <div className="flex gap-12 text-left">
                  <div className="w-2/3 space-y-4 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={index} className="flex items-center gap-5 p-5 border border-gray-50 rounded-[30px] bg-gray-50/30">
                        <div className="w-16 h-16 bg-white rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden">
                          {item.image_url ? <img src={item.image_url} className="w-full h-full object-cover" /> : <Soup className="text-gray-200" size={24} />}
                        </div>
                        <div className="flex-1 text-left">
                          <h5 className="font-black text-gray-800 uppercase italic text-[11px] leading-tight text-left">{item.product_name}</h5>
                          <p className="text-[10px] font-black text-red-600 uppercase mt-1 tracking-widest">SL: {item.quantity}</p>
                        </div>
                        <p className="font-[900] text-lg tracking-tighter">{( (item.price || 0) * item.quantity).toLocaleString()}đ</p>
                      </div>
                    ))}
                  </div>

                  <div className="w-1/3 flex flex-col justify-center text-left">
                    <div className="bg-gray-50 p-6 rounded-[35px] border border-gray-100 mb-8">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Khách hàng</p>
                        <div className="space-y-2">
                            <p className="text-sm font-black text-gray-800 uppercase italic">{selectedOrder.customer_name || "Khách lẻ"}</p>
                            <p className="text-xs font-bold text-gray-500">{selectedOrder.customer_phone || "N/A"}</p>
                        </div>
                    </div>
                    <div className="px-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Tổng cộng</p>
                        <p className="text-4xl font-[900] text-red-600 tracking-tighter">{Number(selectedOrder.total_amount).toLocaleString()}đ</p>
                        <div className="mt-6 flex items-center gap-2 text-green-600 font-black text-[9px] uppercase tracking-widest">
                            <CheckCircle size={16} /> Giao dịch hoàn tất
                        </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;