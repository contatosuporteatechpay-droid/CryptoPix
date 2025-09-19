import React, { useState, useEffect } from 'react';
import { Page, Transaction, TransactionSuccessDetails, CryptoWallet, PixKey, CryptoAsset, TransactionStatus, TransactionType, Notification } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './Dashboard.tsx';
import CardToPix from './components/CardToPix';
import BalanceToCrypto from './BalanceToCrypto.tsx';
import CryptoWallets from './components/CryptoWallets';
import PixKeys from './components/PixKeys';
import History from './components/History';
import Profile from './components/Profile';
import TransactionSuccess from './components/TransactionSuccess';
import LoginPage from './components/LoginPage';
import Location from './components/Location';
import HideIp from './components/HideIp';
import TestCard from './components/TestCard';
import NotificationCenter from './components/NotificationCenter';
import { MOCK_TRANSACTIONS, MOCK_CRYPTO_WALLETS, MOCK_PIX_KEYS, MOCK_CRYPTO_PRICES, MOCK_USER_BALANCE_BRL } from './constants';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>(Page.Dashboard);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [wallets, setWallets] = useState<CryptoWallet[]>(MOCK_CRYPTO_WALLETS);
  const [pixKeys, setPixKeys] = useState<PixKey[]>(MOCK_PIX_KEYS);
  const [cryptoPrices, setCryptoPrices] = useState<{ [key in CryptoAsset]: { brl: number } } | null>(null);
  const [userBalance, setUserBalance] = useState(MOCK_USER_BALANCE_BRL);
  const [successDetails, setSuccessDetails] = useState<TransactionSuccessDetails | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Simulate live crypto price updates
  useEffect(() => {
    const initialPrices = {
        [CryptoAsset.BTC]: { brl: MOCK_CRYPTO_PRICES.bitcoin.brl },
        [CryptoAsset.USDT]: { brl: MOCK_CRYPTO_PRICES.tether.brl },
    };
    setCryptoPrices(initialPrices);

    const interval = setInterval(() => {
        setCryptoPrices(prevPrices => {
            if (!prevPrices) return prevPrices;
            const btcFluctuation = (Math.random() - 0.5) * (prevPrices.BTC.brl * 0.001);
            const usdtFluctuation = (Math.random() - 0.5) * (prevPrices.USDT.brl * 0.0005);
            return {
                [CryptoAsset.BTC]: { brl: prevPrices.BTC.brl + btcFluctuation },
                [CryptoAsset.USDT]: { brl: prevPrices.USDT.brl + usdtFluctuation },
            };
        });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, ...notification }]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };
  
  const handleLogin = () => {
      setIsLoggedIn(true);
      addNotification({
          type: 'info',
          title: 'Bem-vindo de volta!',
          message: 'Sessão iniciada com segurança.'
      });
  };

  const handleTransaction = (transaction: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
        ...transaction,
        id: `tx${Date.now()}`,
        date: new Date().toLocaleString('pt-BR'),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    
    if (newTransaction.status === TransactionStatus.CONFIRMED) {
        setUserBalance(prevBalance => prevBalance + newTransaction.value);
    }
  };

  const handleCryptoPurchaseSuccess = (details: TransactionSuccessDetails) => {
    setSuccessDetails(details);
    setPage(Page.TransactionSuccess);
  };

  const handleAddWallet = (wallet: Partial<CryptoWallet>) => {
    const newWallet: CryptoWallet = {
        ...(wallet as Omit<CryptoWallet, 'id'>),
        id: `cw${Date.now()}`,
    };
    setWallets(prev => [...prev, newWallet]);
  };

  const handleUpdateWallet = (updatedWallet: CryptoWallet) => {
      setWallets(prev => prev.map(w => w.id === updatedWallet.id ? updatedWallet : w));
  };
  
  const handleDeleteWallet = (id: string) => {
    setWallets(prev => prev.filter(w => w.id !== id));
  };
  
  const handleAddPixKey = (key: Partial<PixKey>) => {
    const newKey: PixKey = {
      ...(key as Omit<PixKey, 'id' | 'isDefault'>),
      id: `pk${Date.now()}`,
      isDefault: pixKeys.length === 0,
    };
    setPixKeys(prev => [...prev, newKey]);
  };

  const handleUpdatePixKey = (updatedKey: PixKey) => {
      setPixKeys(prev => prev.map(k => k.id === updatedKey.id ? updatedKey : k));
  };

  const handleDeletePixKey = (id: string) => {
      setPixKeys(prev => prev.filter(k => k.id !== id));
  };

  const handleSetDefaultPixKey = (id: string) => {
      setPixKeys(prev => prev.map(k => ({...k, isDefault: k.id === id})));
  };


  const renderPage = () => {
    switch (page) {
      case Page.Dashboard:
        return <Dashboard setPage={setPage} theme={theme} cryptoPrices={cryptoPrices} userBalance={userBalance} transactions={transactions} />;
      case Page.CardToPix:
        return <CardToPix onTransaction={handleTransaction} addNotification={addNotification} />;
      case Page.BalanceToCrypto:
        return <BalanceToCrypto onSuccess={handleCryptoPurchaseSuccess} onTransaction={handleTransaction} wallets={wallets} cryptoPrices={cryptoPrices} addNotification={addNotification} />;
      case Page.CryptoWallets:
        return <CryptoWallets wallets={wallets} onAddWallet={handleAddWallet} onUpdateWallet={handleUpdateWallet} onDeleteWallet={handleDeleteWallet} />;
      case Page.PixKeys:
        return <PixKeys pixKeys={pixKeys} wallets={wallets} onAddPixKey={handleAddPixKey} onUpdatePixKey={handleUpdatePixKey} onDeletePixKey={handleDeletePixKey} onSetDefaultPixKey={handleSetDefaultPixKey} onAddWallet={handleAddWallet} onDeleteWallet={handleDeleteWallet} />;
      case Page.History:
        return <History transactions={transactions} />;
      case Page.Profile:
        return <Profile />;
      case Page.TransactionSuccess:
        return <TransactionSuccess details={successDetails} setPage={setPage} />;
      case Page.Location:
        return <Location addNotification={addNotification} />;
      case Page.HideIp:
        return <HideIp />;
      case Page.TestCard:
        return <TestCard />;
      default:
        return <Dashboard setPage={setPage} theme={theme} cryptoPrices={cryptoPrices} userBalance={userBalance} transactions={transactions} />;
    }
  };

  if (!isLoggedIn) {
      return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <>
      <NotificationCenter notifications={notifications} onDismiss={dismissNotification} />
      <div className={`flex h-screen bg-slate-100 dark:bg-dark-bg text-slate-800 dark:text-dark-text font-sans transition-colors duration-300`}>
        <Sidebar 
          currentPage={page} 
          setPage={(p) => {
            setPage(p);
            setSidebarOpen(false);
          }} 
          theme={theme} 
          setTheme={setTheme} 
          isOpen={isSidebarOpen}
          setIsOpen={setSidebarOpen}
          onLogout={() => setIsLoggedIn(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              {renderPage()}
          </main>
        </div>
      </div>
    </>
  );
}

export default App;