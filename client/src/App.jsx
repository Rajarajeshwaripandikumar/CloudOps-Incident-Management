import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import IncidentDetailsPage from './pages/IncidentDetailsPage.jsx';
import IncidentFormPage from './pages/IncidentFormPage.jsx';
import IncidentsPage from './pages/IncidentsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="incidents/new" element={<IncidentFormPage mode="create" />} />
        <Route path="incidents/:id" element={<IncidentDetailsPage />} />
        <Route path="incidents/:id/edit" element={<IncidentFormPage mode="edit" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
