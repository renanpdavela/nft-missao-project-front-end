import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// 1. Importacoes de Estilo e Configuracao do RainbowKit
import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';

// 2. Importacoes do Wagmi (apontando para a rede Hardhat)
import { WagmiProvider } from 'wagmi';
import { hardhat } from 'wagmi/chains';

// 3. Importacao do React Query
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

// Configuracao principal da conexao
const config = getDefaultConfig({
  appName: 'DApp da Missao',
  projectId: 'ID_DE_TESTE_LOCAL', // O WalletConnect exige um ID. Para desenvolvimento local, qualquer texto serve.
  chains: [hardhat], // Restringimos o DApp para aceitar apenas a rede do Hardhat
});

// Inicializacao do cliente de requisicoes
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          
          <App />
          
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>,
)