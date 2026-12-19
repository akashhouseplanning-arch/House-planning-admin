  import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
  import AdminLayout from './components/AdminLayout'
  import { AuthProvider } from './context/AuthContext'
  import BlogPosts from './pages/BlogPosts'
  import Broadcasts from './pages/Broadcasts'
  import Content from './pages/Content'
  import Dashboard from './pages/Dashboard'
  import Enquiries from './pages/Enquiries'
  import Experience from './pages/Experience'
  import Login from './pages/Login'
  import Projects from './pages/Projects'
  import Services from './pages/Services'
  import Settings from './pages/Settings'
  import ProtectedRoute from './routes/ProtectedRoute'

  export default function App() {
    return (
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"  
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="enquiries" element={<Enquiries />} />
              <Route path="services" element={<Services />} />
              <Route path="projects" element={<Projects />} />
              <Route path="blog-posts" element={<BlogPosts />} />
              <Route path="broadcasts" element={<Broadcasts />} />
              <Route path="content" element={<Content />} />
              <Route path="experience" element={<Experience />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter> 
      </AuthProvider>
    )
  }
  
