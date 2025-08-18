import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store';
import Layout from './components/layout/Layout';
import ProductPage from './pages/ProductPage/ProductPage';
import StatusPage from './pages/StatusPage/StatusPage';
import Loader from './components/common/Loader';
import { ROUTES } from './constants';
import './index.css';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <PersistGate 
        loading={
          <div className="flex items-center justify-center min-h-screen">
            <Loader size="lg" text="Loading application..." />
          </div>
        } 
        persistor={persistor}
      >
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<ProductPage />} />
              <Route path={ROUTES.STATUS} element={<StatusPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </PersistGate>
    </Provider>
  );
};

export default App;