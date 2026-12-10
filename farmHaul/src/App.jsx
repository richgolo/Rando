import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { isConfigured } from './lib/supabase'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import RequireRole from './auth/RequireRole'
import SignIn from './auth/SignIn'
import Register, { SignUpChoice } from './auth/SignUp'
import ForgotPassword from './auth/ForgotPassword'
import ResetPassword from './auth/ResetPassword'
import Layout from './components/Layout'
import { Empty, Loading } from './components/ui'
import FarmerHome from './farmer/FarmerHome'
import NewRequest from './farmer/NewRequest'
import RequestDetail from './farmer/RequestDetail'
import MyDeliveries from './farmer/MyDeliveries'
import MyProduce from './farmer/MyProduce'
import TransportRequests from './farmer/TransportRequests'
import DriverOffers from './farmer/DriverOffers'
import DriverHome from './transporter/DriverHome'
import FindLoads from './transporter/FindLoads'
import Earnings from './transporter/Earnings'
import MakeOffer from './transporter/MakeOffer'
import MyJobs from './transporter/MyJobs'
import Vehicles from './transporter/Vehicles'
import JobDetail from './shared/JobDetail'
import Profile from './shared/Profile'
import Settings from './shared/Settings'
import { About, Contact, Privacy, Terms } from './shared/InfoPages'
import Landing from './Landing'

// Visitors see the front page; signed-in users go to their role's home page.
function Home() {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Landing />
  return <Navigate to={profile?.role === 'transporter' ? '/transporter' : '/farmer'} replace />
}

const farmer = (el) => <RequireRole role="farmer">{el}</RequireRole>
const transporter = (el) => <RequireRole role="transporter">{el}</RequireRole>

export default function App() {
  if (!isConfigured) {
    return (
      <main className="page">
        <Empty title="Supabase is not connected yet">
          <p className="muted">
            Copy <code>.env.example</code> to <code>.env.local</code>, fill in your Supabase URL and publishable key,
            then restart <code>yarn dev</code>. See docs/01-project-setup.md.
          </p>
        </Empty>
      </main>
    )
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUpChoice />} />
            <Route path="/signup/farmer" element={<Register key="farmer" role="farmer" />} />
            <Route path="/signup/transporter" element={<Register key="transporter" role="transporter" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />

            <Route path="/farmer" element={farmer(<FarmerHome />)} />
            <Route path="/farmer/new" element={farmer(<NewRequest />)} />
            <Route path="/farmer/deliveries" element={farmer(<MyDeliveries />)} />
            <Route path="/farmer/history" element={farmer(<MyDeliveries history />)} />
            <Route path="/farmer/produce" element={farmer(<MyProduce />)} />
            <Route path="/farmer/requests" element={farmer(<TransportRequests />)} />
            <Route path="/farmer/offers" element={farmer(<DriverOffers />)} />
            <Route path="/farmer/drivers" element={<Navigate to="/farmer/offers" replace />} />
            <Route path="/farmer/requests/:id" element={farmer(<RequestDetail />)} />

            <Route path="/transporter" element={transporter(<DriverHome />)} />
            <Route path="/transporter/loads" element={transporter(<FindLoads />)} />
            <Route path="/transporter/earnings" element={transporter(<Earnings />)} />
            <Route path="/transporter/requests/:id" element={transporter(<MakeOffer />)} />
            <Route path="/transporter/jobs" element={transporter(<MyJobs />)} />
            <Route path="/transporter/vehicles" element={transporter(<Vehicles />)} />

            <Route path="/jobs/:id" element={<RequireRole><JobDetail /></RequireRole>} />
            <Route path="/profile" element={<RequireRole><Profile /></RequireRole>} />
            <Route path="/settings" element={<RequireRole><Settings /></RequireRole>} />
            <Route path="*" element={<Empty title="Page not found"><a className="btn" href="/">Go home</a></Empty>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
