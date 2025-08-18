import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks/hooks';
import PaymentModal from '../payment/PaymentModal';
import SummaryBackdrop from '../summary/SummaryBackdrop';
import Header from './Header';

// Estado global con Redux
const Layout: React.FC = () => {
  const { showPaymentModal } = useAppSelector(state => state.ui);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main>
        <Outlet />
      </main>
      
      {/*Modals globales*/}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => {}}
      />
      <SummaryBackdrop />
    </div>
  );
};

export default Layout;