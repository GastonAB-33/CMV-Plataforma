import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RedirectIfAuthenticated, RequireAuth, RequirePermission } from './components/routing/RouteGuards';
import { useAuth } from './hooks/useAuth';
import { MainLayout } from './layouts/MainLayout';
import { LoginPage } from './modules/auth/LoginPage';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { EscuelaEddiPage } from './modules/escuela-eddi/EscuelaEddiPage';
import { EscuelaEdemPage } from './modules/escuela-edem/EscuelaEdemPage';
import { EscuelasPage } from './modules/escuelas/EscuelasPage';
import { EventsPage } from './modules/events/EventsPage';
import { BrotherDetail } from './modules/hermanos/BrotherDetail';
import { BrotherList } from './modules/hermanos/BrotherList';
import { PrimerosPasosPage } from './modules/primeros-pasos/PrimerosPasosPage';
import { MinisterioAdoracionPage } from './modules/ministerio-adoracion/MinisterioAdoracionPage';
import { MinisterioMisericordiaPage } from './modules/ministerio-misericordia/MinisterioMisericordiaPage';
import { MinisterioMultimediaPage } from './modules/ministerio-multimedia/MinisterioMultimediaPage';
import { SeguimientoPage } from './modules/seguimiento/SeguimientoPage';
import { UsersConfigPage } from './modules/configuracion/UsersConfigPage';
import { CellsConfigPage } from './modules/configuracion/CellsConfigPage';
import { MarriagesConfigPage } from './modules/configuracion/MarriagesConfigPage';
import { DiscipuladoConfigPage } from './modules/configuracion/DiscipuladoConfigPage';
import { NotificationsConfigPage } from './modules/configuracion/NotificationsConfigPage';
import { ImportadorPage } from './modules/importador/ImportadorPage';
import { User } from './types';

import { HomePage } from './modules/nCMV-Plataforma/HomePage';
import { CelulasDirectoryPage } from './modules/celulas/CelulasDirectoryPage';
import { CulturaCongregacionalPage } from './modules/nCMV-Plataforma/CulturaCongregacionalPage';
import { ComunidadSocialPage } from './modules/comunidad/ComunidadSocialPage';

import { ScrollToTop } from './components/routing/ScrollToTop';

const ProtectedAppRoutes = ({ user }: { user: User }) => (
  <MainLayout user={user}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/comunidad" element={<ComunidadSocialPage />} />
      <Route path="/cultura" element={<CulturaCongregacionalPage />} />
      <Route path="/celulas" element={<RequirePermission feature="celulas"><CelulasDirectoryPage /></RequirePermission>} />
      <Route path="/dashboard" element={<RequirePermission feature="dashboard"><DashboardPage /></RequirePermission>} />
      <Route path="/hermanos" element={<RequirePermission feature="hermanos"><BrotherList /></RequirePermission>} />
      <Route path="/hermanos/:id" element={<RequirePermission feature="hermanos"><BrotherDetail /></RequirePermission>} />
      <Route path="/primeros-pasos" element={<RequirePermission feature="primeros_pasos"><PrimerosPasosPage /></RequirePermission>} />
      <Route path="/tracking" element={<RequirePermission feature="seguimiento"><SeguimientoPage /></RequirePermission>} />
      <Route path="/events" element={<RequirePermission feature="eventos"><EventsPage /></RequirePermission>} />
      <Route path="/escuelas" element={<RequirePermission feature="escuelas"><EscuelasPage /></RequirePermission>} />
      <Route path="/escuela-eddi" element={<Navigate to="/escuelas?escuela=eddi-1" replace />} />
      <Route path="/escuela-edem" element={<Navigate to="/escuelas?escuela=edem" replace />} />
      <Route path="/ministerio-adoracion" element={<MinisterioAdoracionPage />} />
      <Route path="/ministerio-multimedia" element={<MinisterioMultimediaPage />} />
      <Route path="/ministerio-misericordia" element={<MinisterioMisericordiaPage />} />
      <Route path="/configuracion/usuarios" element={<RequirePermission feature="configuracion"><UsersConfigPage /></RequirePermission>} />
      <Route path="/configuracion/celulas" element={<RequirePermission feature="configuracion"><CellsConfigPage /></RequirePermission>} />
      <Route path="/configuracion/matrimonios" element={<RequirePermission feature="configuracion"><MarriagesConfigPage /></RequirePermission>} />
      <Route path="/configuracion/discipulado" element={<RequirePermission feature="configuracion"><DiscipuladoConfigPage /></RequirePermission>} />
      <Route path="/configuracion/notificaciones" element={<NotificationsConfigPage />} />
      <Route path="/importador" element={<RequirePermission feature="importador"><ImportadorPage /></RequirePermission>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </MainLayout>
);

const App = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthenticated>
              <LoginPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route path="/cultura" element={<CulturaCongregacionalPage />} />
        <Route path="/comunidad" element={<ComunidadSocialPage />} />
        <Route
          path="/*"
          element={
            <RequireAuth>
              <ProtectedAppRoutes user={user} />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
