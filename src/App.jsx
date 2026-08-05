import { ConnectButton } from '@rainbow-me/rainbowkit';
import './App.css'; // Mantemos o CSS padrao do Vite
import UserPanel from './components/UserPanel.jsx'
import MyNFTs from './components/MyNFTs.jsx'

function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* Cabecalho da Aplicacao */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        borderBottom: '1px solid #ccc',
        paddingBottom: '15px',
        marginBottom: '20px'
      }}>
        <h2>Máquina de NFTs do Partido Missão</h2>
        
        {/* O Botao Magico */}
        <ConnectButton />
      </header>
      
      {/* Corpo da Aplicacao (Onde colocaremos os paineis depois) */}
      <main>
        <UserPanel />

        <MyNFTs />
      </main>

    </div>
  )
}

export default App