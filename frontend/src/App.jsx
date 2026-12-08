import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import Products from '../pages/products'
import ProductDetail from '../pages/Productdetail'
import Contact from '../pages/contact'
import AdminLogin from '../pages/Adminlogin'
import AdminApp from '../admin/AdminApp'
import About from '../pages/About'
import HowWeExport from '../pages/HowWeExport'
import QualityAssurance from '../pages/QualityAssurance'
import IndustriesWeServe from '../pages/IndustriesWeServe'
import PrivacyPolicy from '../pages/PrivacyPolicy'
import SheaButterCoa from '../pages/SheaButterCoa'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/how-we-export" element={<HowWeExport />} />
      <Route path="/quality-assurance" element={<QualityAssurance />} />
      <Route path="/certificate-of-analysis" element={<SheaButterCoa />} />
      <Route path="/industries" element={<IndustriesWeServe />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:slug" element={<ProductDetail />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/*" element={<AdminApp />} />
    </Routes>
  )
}