import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Soup, ShoppingCart, Check, User, Phone,
  PlusCircle, MinusCircle, Utensils, X, 
  BarChart3, Clock, RefreshCw
} from 'lucide-react';

const CustomerMenu = () => {
  const { tableSlug } = useParams(); 
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.234.210:5000';
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables, setTables] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState('Tất cả');
  const [showCartModal, setShowCartModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState('');
  const [tableOrders, setTableOrders] = useState([]);
  const [lastSync, setLastSync] = useState(new Date());
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const storedUser = JSON.parse(localStorage.getItem('user'));
  const isStaff = (storedUser?.role === 'Admin' || storedUser?.role === 'Nhân viên') || tableSlug === 'order';

  const generateSlug = (text) => {
    if (!text) return "";
    return text.toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").replace(/([^0-9a-z-\s])/g, "").replace(/(\s+)/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  };

  const fetchTableOrders = async () => {
    if (!selectedTable) return;
    try {
      const res = await axios.get(`${API_BASE_URL}/api/orders?table_id=${selectedTable}`);
      setTableOrders(res.data.filter(o => o.status !== 'Đã thanh toán'));
      setLastSync(new Date());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (selectedTable) {
        fetchTableOrders();
        const interval = setInterval(fetchTableOrders, 10000);
        return () => clearInterval(interval);
    }
  }, [selectedTable]);

  useEffect(() => {
    if (selectedTable) {
        setCustomerName(localStorage.getItem(`tomo_customerName_table_${selectedTable}`) || "");
        setCustomerPhone(localStorage.getItem(`tomo_customerPhone_table_${selectedTable}`) || "");
    }
  }, [selectedTable]);

  useEffect(() => {
    const loadData = async () => {
        try {
            const [prodRes, catRes, tableRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/products`),
                axios.get(`${API_BASE_URL}/api/categories`),
                axios.get(`${API_BASE_URL}/api/tables`)
            ]);
            setProducts(prodRes.data);
            setCategories(catRes.data);
            setTables(tableRes.data);
            if (tableSlug !== 'order') {
                const matchedTable = tableRes.data.find(t => generateSlug(t.table_number) === tableSlug);
                if (matchedTable) setSelectedTable(matchedTable.id.toString());
            }
        } catch (err) { console.error(err); }
    };
    loadData();
  }, [tableSlug, API_BASE_URL]);

  const addToCart = (product) => {
    const existing = cart.find(i => i.id === product.id);
    if (existing) setCart(cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    else setCart([...cart, { ...product, quantity: 1 }]);
  };

  const removeFromCart = (id) => {
    const existing = cart.find(i => i.id === id);
    if (existing.quantity === 1) setCart(cart.filter(i => i.id !== id));
    else setCart(cart.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i));
  };

  const handleConfirmOrder = async () => {
    if (!selectedTable || cart.length === 0 || !customerName.trim()) { alert("Kiểm tra lại thông tin!"); return; }
    const orderData = {
      table_id: parseInt(selectedTable),
      customer_name: customerName,
      customer_phone: customerPhone,
      total_amount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      items: cart.map(item => ({ product_id: item.id, quantity: item.quantity, note: "", item_status: "Đang chờ" }))
    };
    try {
      await axios.post(`${API_BASE_URL}/api/orders`, orderData);
      alert(`Gửi đơn thành công!`);
      setCart([]);
      setShowCartModal(false);
      fetchTableOrders();
    } catch (err) { alert("Lỗi!"); }
  };

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans pb-24 text-left">
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-[900] italic text-[#b91c1c] uppercase tracking-tighter">TOMO RAMEN</h1>
            <div className="flex items-center gap-4">
                <div className="bg-red-50 px-3 py-1.5 rounded-xl border border-red-100 flex items-center gap-2">
                    <Utensils size={14} className="text-[#b91c1c]" />
                    <span className="text-[10px] font-black uppercase text-gray-700">
                        {/* HUY SỬA: Bỏ chữ "Bàn" ở đây vì table_number đã có chữ "Bàn" rồi */}
                        {tables.find(t => t.id == selectedTable)?.table_number || '...'}
                    </span>
                </div>
                <button onClick={() => setShowCartModal(true)} className="relative p-2.5 bg-gray-50 rounded-xl text-gray-800 active:scale-90 transition-all">
                    <ShoppingCart size={20} />
                    {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] w-5 h-5 rounded-full flex items-center justify-center font-black border-2 border-white">{cart.reduce((a, b) => a + b.quantity, 0)}</span>}
                </button>
            </div>
        </div>
      </header>

      <div className="bg-white sticky top-[61px] z-40 shadow-sm border-b overflow-x-auto no-scrollbar">
        <div className="max-w-[1400px] mx-auto px-4 flex gap-2">
            <button onClick={() => setActiveTab('Tất cả')} className={`py-4 px-4 text-[11px] font-black uppercase whitespace-nowrap border-b-2 transition-all ${activeTab === 'Tất cả' ? 'border-[#b91c1c] text-[#b91c1c]' : 'border-transparent text-gray-400'}`}>Tất cả</button>
            {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveTab(cat.name)} className={`py-4 px-4 text-[11px] font-black uppercase whitespace-nowrap border-b-2 transition-all ${activeTab === cat.name ? 'border-[#b91c1c] text-[#b91c1c]' : 'border-transparent text-gray-400'}`}>{cat.name}</button>
            ))}
            {tableOrders.length > 0 && (
                <button onClick={() => setActiveTab('Tiến độ')} className={`py-4 px-5 text-[11px] font-black uppercase whitespace-nowrap border-b-2 transition-all flex items-center gap-2 ${activeTab === 'Tiến độ' ? 'border-blue-600 text-blue-600' : 'border-transparent text-blue-400 bg-blue-50/50 rounded-t-xl'}`}><BarChart3 size={14} /> Tiến độ ({tableOrders.length})</button>
            )}
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto p-6">
        {activeTab === 'Tiến độ' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-[900] uppercase italic tracking-tighter">Tiến độ phục vụ</h3>
                    <div className="flex items-center gap-1.5 text-[9px] font-black text-gray-300 uppercase tracking-widest">
                        <RefreshCw size={10} /> {lastSync.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                    </div>
                </div>
                <div className="space-y-4">
                    {tableOrders.map((order) => (
                        <div key={order.id} className="bg-white rounded-[30px] p-6 shadow-sm border border-gray-50">
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-dashed border-gray-100">
                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest italic">Đơn #{order.id}</span>
                                
                                {/* TRẠNG THÁI ĐƠN HÀNG TỔNG */}
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                                    order.status === 'Chờ xác nhận' ? 'bg-orange-50 text-orange-500' : 
                                    order.status === 'Đang chế biến' ? 'bg-blue-50 text-blue-600' : 
                                    'bg-green-50 text-green-600' // Đã phục vụ / Hoàn thành
                                }`}>
                                    {order.status}
                                </span>
                            </div>

                            <div className="space-y-4">
                                {order.items?.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gray-50 rounded-xl flex items-center justify-center text-[10px] font-black text-gray-400">{item.quantity}x</div>
                                            <span className="text-xs font-bold text-gray-700 uppercase italic">{item.product_name}</span>
                                        </div>

                                        
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase ${
                                                item.item_status === 'Đang chờ' ? 'text-gray-300 bg-gray-50' : 
                                                item.item_status === 'Đang làm' ? 'text-blue-600 bg-blue-50' : 
                                                'text-green-600 bg-green-50' // Đã xong / Đã phục vụ
                                            }`}>
                                                {item.item_status}
                                            </span>
                                            
                                            {(item.item_status === 'Hoàn thành' || item.item_status === 'Đã phục vụ') && 
                                                <Check size={14} className="text-green-500" />
                                            }
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : (
            <div className="grid grid-cols-2 gap-4">
                {products.filter(p => (activeTab === 'Tất cả' || p.category_name === activeTab)).map(p => (
                    <div key={p.id} className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm group active:scale-95 transition-all">
                        <div className="relative h-36 overflow-hidden"><img src={p.image_url} className="w-full h-full object-cover" alt={p.name} /><div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-xl text-[10px] font-black text-[#b91c1c] italic shadow-sm">{Number(p.price).toLocaleString()}đ</div></div>
                        <div className="p-4 flex flex-col gap-3">
                            <h4 className="font-black text-[11px] text-gray-800 uppercase italic leading-tight h-8 overflow-hidden">{p.name}</h4>
                            <button onClick={() => addToCart(p)} className="w-full py-3 bg-[#b91c1c] text-white rounded-2xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-1.5">Thêm món</button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </main>

      {showCartModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex justify-end">
            <div className="bg-white h-full w-full max-w-[450px] shadow-2xl animate-in slide-in-from-right duration-300 p-8 flex flex-col">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-[900] uppercase italic text-gray-800 tracking-tighter flex items-center gap-3"><ShoppingCart className="text-red-600" /> Giỏ hàng</h3>
                    <button onClick={() => setShowCartModal(false)} className="p-2 bg-gray-50 rounded-full text-gray-400"><X size={24} /></button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-6">
                    {cart.map(item => (
                        <div key={item.id} className="flex items-center gap-4 bg-gray-50 p-4 rounded-[28px] border border-gray-100 text-left">
                            <img src={item.image_url} className="w-14 h-14 rounded-xl object-cover" alt={item.name} />
                            <div className="flex-1">
                                <h5 className="font-bold text-[11px] text-gray-800 uppercase leading-tight">{item.name}</h5>
                                <p className="text-[#b91c1c] font-black text-xs">{Number(item.price * item.quantity).toLocaleString()}đ</p>
                            </div>
                            <div className="flex items-center gap-2.5 bg-white px-2 py-1 rounded-xl border border-gray-100">
                                <button onClick={() => removeFromCart(item.id)} className="text-gray-400"><MinusCircle size={16}/></button>
                                <span className="font-black text-xs w-4 text-center">{item.quantity}</span>
                                <button onClick={() => addToCart(item)} className="text-gray-900"><PlusCircle size={16}/></button>
                            </div>
                        </div>
                    ))}
                </div>
                {cart.length > 0 && (
                  <div className="bg-gray-50 p-6 rounded-[30px] mb-6 space-y-4 border border-dashed border-gray-200">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] text-left">Thông tin phục vụ</p>
                      <input type="text" placeholder="Tên khách hàng..." value={customerName} onChange={(e) => {setCustomerName(e.target.value); if(selectedTable) localStorage.setItem(`tomo_customerName_table_${selectedTable}`, e.target.value)}} className="w-full px-4 py-3 bg-white rounded-2xl text-[11px] font-bold outline-none border border-gray-100 text-left" />
                      <input type="tel" placeholder="SĐT liên hệ..." value={customerPhone} onChange={(e) => {setCustomerPhone(e.target.value); if(selectedTable) localStorage.setItem(`tomo_customerPhone_table_${selectedTable}`, e.target.value)}} className="w-full px-4 py-3 bg-white rounded-2xl text-[11px] font-bold outline-none border border-gray-100 text-left" />
                  </div>
                )}
                <div className="pt-6 border-t border-dashed border-gray-200 mt-auto">
                    <div className="flex justify-between items-end mb-6 px-2 text-left">
                        <div><p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Tổng cộng</p><p className="text-3xl font-[900] text-[#b91c1c] tracking-tighter">{cart.reduce((sum, i) => sum + (i.price * i.quantity), 0).toLocaleString()}đ</p></div>
                    </div>
                    {/* HUY SỬA: Căn chỉnh lại nút Gửi đơn (flex justify-center items-center) */}
                    <button onClick={handleConfirmOrder} className="w-full py-4 bg-[#b91c1c] text-white rounded-[24px] font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-red-100 active:scale-95 flex items-center justify-center gap-3">
                        GỬI ĐƠN NGAY <Check size={18} />
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;