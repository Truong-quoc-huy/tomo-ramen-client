import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Clock, CreditCard, X, CheckCircle, Soup, User, Phone,
  PlusCircle, ListOrdered, StickyNote, Utensils, Printer, ChevronRight 
} from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTableFilter, setSelectedTableFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // State cho Thanh toán
  const [showPayModal, setShowPayModal] = useState(false);
  const [allTableItems, setAllTableItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [currentCustomer, setCurrentCustomer] = useState({ name: "", phone: "" });
  
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [orderRes, tableRes] = await Promise.all([
        axios.get('http://localhost:5000/api/orders'),
        axios.get('http://localhost:5000/api/tables')
      ]);
      setOrders(orderRes.data);
      setTables(tableRes.data);
    } catch (err) { console.error("Lỗi tải dữ liệu:", err); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = orders.filter(o => {
    const isNotPaid = o.status !== 'Đã thanh toán'; 
    const matchesTable = selectedTableFilter === 'all' || o.table_id?.toString() === selectedTableFilter;
    const matchesSearch = o.id?.toString().includes(searchTerm) || 
                         o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         o.table_id?.toString().includes(searchTerm);
    return isNotPaid && matchesTable && matchesSearch;
  });

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, { status: newStatus });
      fetchData();
      setShowModal(false);
    } catch (err) { alert("Lỗi cập nhật trạng thái!"); }
  };

  // Mở modal thanh toán gộp bàn
  const openPaymentModal = (tableId) => {
    const tableOrders = orders.filter(o => o.table_id === tableId && o.status !== 'Đã thanh toán');
    if (tableOrders.length === 0) return;
    
    let items = [];
    let total = 0;
    // Lấy thông tin khách hàng từ đơn gần nhất của bàn đó
    const latestOrder = tableOrders[0]; 

    tableOrders.forEach(order => {
      items = [...items, ...order.items];
      total += Number(order.total_amount);
    });

    setAllTableItems(items);
    setTotalPrice(total);
    setSelectedTableId(tableId);
    setCurrentCustomer({ 
      name: latestOrder.customer_name || "Khách vãng lai", 
      phone: latestOrder.customer_phone || "Chưa cập nhật" 
    });
    setShowPayModal(true);
  };

  const handleFinishPayment = async () => {
    try {
      await axios.post(`http://localhost:5000/api/tables/${selectedTableId}/checkout`);
      fetchData();
      setShowPayModal(false);
      alert("Thanh toán thành công! Bàn đã được dọn trống.");
    } catch (err) { alert("Lỗi khi thanh toán!"); }
  };

  return (
    <div className="flex bg-[#fcfcfc] min-h-screen font-sans text-gray-900 text-left">
      <Sidebar />
      <main className="ml-64 flex-1 p-10 relative">
        {/* Tiêu đề trang - Huy chèn vào đây nhé */}
<div className="mb-10 text-left">
  <h2 className="text-3xl font-[900] uppercase italic tracking-tighter flex items-center gap-3">
    <ListOrdered className="text-[#b91c1c]" size={32} /> Đơn Đặt Hàng
  </h2>
  <p className="text-gray-400 font-bold mt-1 uppercase text-[10px] tracking-[0.2em]">
    Hệ thống quản lý Tomo Ramen
  </p>
</div>
        {/* Thống kê */}
        <div className="grid grid-cols-2 gap-6 mb-10 text-left">
          <div className="bg-white p-7 rounded-[30px] shadow-sm border border-gray-50 flex items-center gap-6">
            <div className="w-16 h-16 bg-red-100 rounded-3xl flex items-center justify-center text-red-500"><Clock size={32} /></div>
            <div>
              <span className="text-4xl font-black text-gray-800 tracking-tighter">{orders.filter(o => o.status === 'Chờ xác nhận').length}</span>
              <p className="text-gray-400 text-[11px] font-black uppercase tracking-[0.1em] mt-1">Đơn chờ xác nhận</p>
            </div>
          </div>
          <div className="bg-white p-7 rounded-[30px] shadow-sm border border-gray-50 flex items-center gap-6">
            <div className="w-16 h-16 bg-red-600 rounded-3xl flex items-center justify-center text-white"><CreditCard size={32} /></div>
            <div>
              <span className="text-4xl font-black text-gray-800 tracking-tighter">{orders.filter(o => o.status === 'Đã phục vụ').length}</span>
              <p className="text-gray-400 text-[11px] font-black uppercase tracking-[0.1em] mt-1">Đơn chờ thanh toán</p>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-4 mb-10">
          <select value={selectedTableFilter} onChange={(e) => setSelectedTableFilter(e.target.value)} className="px-6 py-4 rounded-[22px] border-none shadow-sm bg-white font-bold text-sm outline-none w-56 ring-1 ring-gray-100">
            <option value="all">Tất cả bàn</option>
            {tables.map(t => <option key={t.id} value={t.id}>Bàn số {t.table_number}</option>)}
          </select>
          <div className="relative flex-1 text-left">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
            <input type="text" placeholder="Tìm tên khách hoặc số đơn..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-16 pr-6 py-4 rounded-[22px] border-none shadow-sm outline-none text-sm font-bold bg-white ring-1 ring-gray-100" />
          </div>
          <button onClick={() => navigate('/customer/order')} className="px-8 py-4 bg-red-600 text-white rounded-[22px] font-black text-[11px] uppercase tracking-[0.1em] shadow-lg shadow-red-100 flex items-center gap-2 hover:bg-red-700 transition-all"><PlusCircle size={18} /> Đặt món mới</button>
        </div>

        {/* Grid đơn hàng */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 text-left">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-[35px] p-8 shadow-[0_15px_50px_rgb(0,0,0,0.03)] border border-gray-50 flex flex-col transition-all hover:scale-[1.02]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="text-2xl font-black text-gray-800 tracking-tighter">#{order.id.toString().padStart(4, '0')}</h4>
                  <div onClick={() => openPaymentModal(order.table_id)} className="flex items-center gap-2 text-red-600 mt-2 font-black uppercase text-[13px] cursor-pointer hover:bg-red-50 p-2 rounded-xl transition-all w-fit">
                     <Utensils size={15} /> Bàn Số {order.table_id}
                  </div>
                  {/* HIỂN THỊ TÊN KHÁCH TRÊN CARD */}
                  <div className="flex items-center gap-1.5 text-gray-400 mt-1 font-bold text-[11px] uppercase tracking-wide">
                    <User size={12} /> {order.customer_name || "Khách lẻ"}
                  </div>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-white text-[9px] font-black uppercase tracking-widest ${order.status === 'Chờ xác nhận' ? 'bg-orange-500' : 'bg-red-600'}`}>{order.status}</div>
              </div>

              {/* Stepper */}
              <div className="flex justify-between items-center mb-10 px-2 relative">
                <div className="absolute top-[18px] left-10 right-10 h-[2px] bg-gray-100 z-0"></div>
                {['Chờ xác nhận', 'Đang nấu', 'Đã xong', 'Tính tiền'].map((step, idx) => {
                  const statusSteps = ['Chờ xác nhận', 'Đang chế biến', 'Đã phục vụ', 'Đã thanh toán'];
                  const isActive = idx <= statusSteps.indexOf(order.status);
                  return (
                    <div key={step} className="flex flex-col items-center gap-3 z-10">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-black transition-all ${isActive ? 'bg-red-600 text-white ring-[5px] ring-red-50' : 'bg-gray-100 text-gray-400'}`}>{idx + 1}</div>
                      <span className={`text-[8px] font-black uppercase tracking-tighter text-center max-w-[50px] leading-tight ${isActive ? 'text-red-600' : 'text-gray-300'}`}>{step}</span>
                    </div>
                  )
                })}
              </div>

              <button onClick={() => { setSelectedOrder(order); setShowModal(true); }} className="w-full py-4 bg-gray-50 text-gray-400 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-all mt-auto">Xem chi tiết</button>
            </div>
          ))}
        </div>

        {/* MODAL CHI TIẾT ĐƠN LẺ */}
        {showModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-6 text-left">
            <div className="bg-white rounded-[45px] w-full max-w-5xl overflow-hidden shadow-2xl relative animate-in zoom-in duration-300">
              <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-gray-300 hover:text-red-600 p-2"><X size={32} /></button>
              <div className="p-16">
                <h3 className="text-3xl font-[900] uppercase italic mb-12 tracking-tighter">Chi tiết đơn hàng</h3>
                <div className="flex gap-16 text-left">
                  <div className="w-7/12 space-y-6 max-h-[450px] overflow-y-auto pr-4 custom-scrollbar">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={index} className="flex items-center gap-6 p-6 border border-gray-100 rounded-[30px] bg-gray-50/50">
                        <div className="w-20 h-20 bg-white rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden shadow-sm">
                          {item.image_url ? <img src={item.image_url} className="w-full h-full object-cover" /> : <Soup className="text-gray-200" size={32} />}
                        </div>
                        <div className="flex-1 text-left">
                          <h5 className="font-black text-gray-800 uppercase italic text-xs leading-tight">{item.product_name}</h5>
                          <p className="text-[11px] font-black text-red-600 uppercase mt-1 tracking-widest text-left">SL: {item.quantity}</p>
                        </div>
                        <p className="font-[900] text-xl tracking-tighter">{( (item.price || 0) * item.quantity).toLocaleString()}đ</p>
                      </div>
                    ))}
                  </div>
                  <div className="w-5/12 border-l border-dashed border-gray-100 pl-16 flex flex-col justify-center text-left">
                    <div className="mb-10 space-y-2">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Khách hàng: <span className="text-gray-800">{selectedOrder.customer_name || "Trống"}</span></p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Số điện thoại: <span className="text-gray-800">{selectedOrder.customer_phone || "Trống"}</span></p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">Tổng tiền đơn này</p>
                        <p className="text-5xl font-[900] text-red-600 tracking-tighter">{Number(selectedOrder.total_amount).toLocaleString()}đ</p>
                    </div>
                    {selectedOrder.status === 'Chờ xác nhận' && (
                      <button onClick={() => updateStatus(selectedOrder.id, 'Đang chế biến')} className="w-full py-5 bg-red-600 text-white rounded-[25px] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-red-50 flex items-center justify-center gap-3"><CheckCircle size={20} /> XÁC NHẬN CHẾ BIẾN</button>
                    )}
                    {selectedOrder.status === 'Đang chế biến' && (
                      <button onClick={() => updateStatus(selectedOrder.id, 'Đã phục vụ')} className="w-full py-5 bg-blue-600 text-white rounded-[25px] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-blue-50 flex items-center justify-center gap-3"><CheckCircle size={20} /> PHỤC VỤ KHÁCH</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL THANH TOÁN TỔNG HỢP (GOM CẢ BÀN) */}
        {showPayModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[110] p-4 text-left animate-in zoom-in duration-300">
            <div className="bg-white rounded-[45px] w-full max-w-2xl overflow-hidden shadow-2xl">
              <div className="bg-red-600 p-8 text-white text-center relative">
                <h3 className="text-3xl font-[900] uppercase italic tracking-tighter text-white text-center">Hóa Đơn Bàn {selectedTableId}</h3>
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-[0.3em] mt-2 text-white text-center">Tomo Ramen - Cảm ơn quý khách</p>
                <button onClick={() => setShowPayModal(false)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-all"><X size={24}/></button>
              </div>
              <div className="p-10 text-left">
                {/* HIỂN THỊ THÔNG TIN KHÁCH HÀNG TẠI ĐÂY */}
                <div className="bg-gray-50 p-6 rounded-3xl mb-8 flex justify-between items-center border border-gray-100">
                    <div className="text-left">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Khách hàng</p>
                        <h5 className="font-black text-gray-800 uppercase italic flex items-center gap-2"><User size={14} className="text-red-600"/> {currentCustomer.name}</h5>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Liên hệ</p>
                        <h5 className="font-black text-gray-800 flex items-center gap-2"><Phone size={14} className="text-red-600"/> {currentCustomer.phone}</h5>
                    </div>
                </div>

                <div className="space-y-4 mb-10 max-h-[250px] overflow-y-auto pr-4 custom-scrollbar text-left">
                  {allTableItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center border-b border-gray-100 pb-3">
                      <div className="flex gap-4 items-center">
                        <span className="w-7 h-7 bg-red-50 rounded-lg flex items-center justify-center font-black text-red-600 text-[10px] border border-red-100">{item.quantity}</span>
                        <span className="font-bold text-xs text-gray-700 uppercase italic">{item.product_name}</span>
                      </div>
                      <span className="font-black text-gray-900 text-sm">{( (item.price || 0) * item.quantity).toLocaleString()}đ</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-6 border-t-2 border-gray-900 text-left">
                  <span className="text-sm font-[900] uppercase italic text-gray-400">Tổng cộng thanh toán</span>
                  <span className="text-4xl font-[900] text-red-600 tracking-tighter">{totalPrice.toLocaleString()}đ</span>
                </div>
                <div className="grid grid-cols-2 gap-5 mt-10">
                  <button className="py-5 bg-gray-100 text-gray-500 rounded-[25px] font-[900] uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-gray-200 transition-all"><Printer size={18}/> In hóa đơn</button>
                  <button onClick={handleFinishPayment} className="py-5 bg-green-600 text-white rounded-[25px] font-[900] uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-green-50 hover:bg-green-700 transition-all active:scale-95"><CheckCircle size={18}/> Xác nhận trả tiền</button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default Orders;