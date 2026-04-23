import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DashboardPage } from './pages/DashboardPage'
import { AddClientPage } from './pages/AddClientPage'
import { ClientProfilePage } from './pages/ClientProfilePage'
import { AudiencePage } from './pages/AudiencePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/add-client" element={<AddClientPage />} />
        <Route path="/client/:id" element={<ClientProfilePage />} />
        <Route path="/client/:id/audience" element={<AudiencePage />} />
      </Routes>
    </BrowserRouter>
  )
}
