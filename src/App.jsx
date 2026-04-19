import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu'; 
import Categories from './pages/Categories';
import Tables from './pages/Tables';
import CustomerMenu from './pages/CustomerMenu';
import Employees from './pages/Employees';
import Orders from './pages/Orders';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/menu" element={<Menu />} /> 
        <Route path="/categories" element={<Categories />} />
        <Route path="/tables" element={<Tables />} />
        <Route path="/customer/:tableSlug" element={<CustomerMenu />} />
        <Route path="/employees" element={<Employees />} />
        {/* ROUTE CHO ĐƠN HÀNG */}
        <Route path="/orders" element={<Orders />} /> 

        {/* Route dành cho khách quét mã QR */}
        <Route path="/customer/:tableSlug" element={<CustomerMenu />} />
      </Routes>
    </Router>
  );
}

export default App;