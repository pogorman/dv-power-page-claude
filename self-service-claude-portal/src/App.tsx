import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Contacts from './pages/Contacts'
import Profile from './pages/Profile'
import Help from './pages/Help'
import { RequireAuth } from './components/RequireAuth'
import SignInPrompt from './pages/SignInPrompt'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contacts" element={
          <RequireAuth fallback={<SignInPrompt message="Sign in to browse and manage contacts." />}>
            <Contacts />
          </RequireAuth>
        } />
        <Route path="/profile" element={
          <RequireAuth fallback={<SignInPrompt message="Sign in to view and edit your profile." />}>
            <Profile />
          </RequireAuth>
        } />
        <Route path="/help" element={<Help />} />
      </Routes>
    </Layout>
  )
}
