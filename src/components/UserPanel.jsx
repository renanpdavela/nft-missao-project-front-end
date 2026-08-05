import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatUnits } from 'viem';
import { NFT_ABI, NFT_ADDRESS, TOKEN_ABI, TOKEN_ADDRESS } from '../contracts';

export default function UserPanel() {
  const { address, isConnected } = useAccount();
  const [uri, setUri] = useState('ipfs://QmSeuHashAqui/metadata.json');

  // ================= LEITURAS (READ) ================= //
  const { data: priceData } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'price',
  });

  const { data: balanceData, refetch: refetchBalance } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'balanceOf',
    args: [address],
    query: { enabled: !!address }
  });

  const { data: allowanceData, refetch: refetchAllowance } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'allowance',
    args: [address, NFT_ADDRESS],
    query: { enabled: !!address }
  });

  const { data: nftBalanceData, refetch: refetchNftBalance } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'balanceOf',
    args: [address],
    query: { enabled: !!address }
  });

  // ================= ESCRITAS (WRITE) ================= //
  // Agora guardamos também o 'data' (que é o hash da transação) para podermos esperar por ela
  const { data: approveHash, writeContract: writeApprove, isPending: isPendingApprove } = useWriteContract();
  const { data: buyHash, writeContract: writeBuy, isPending: isPendingBuy } = useWriteContract();

  // ================= ESPERA DE TRANSAÇÃO ================= //
  // O Wagmi vai observar a rede até que a transação do 'approve' seja minerada num bloco
  const { isSuccess: isSuccessApprove, isLoading: isWaitingApprove } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // O mesmo para a transação de compra
  const { isSuccess: isSuccessBuy, isLoading: isWaitingBuy } = useWaitForTransactionReceipt({
    hash: buyHash,
  });

  // ================= EFEITOS (ATUALIZAÇÃO DE TELA) ================= //
  // Quando a aprovação terminar com sucesso na blockchain, refaz a leitura do allowance
  useEffect(() => {
    if (isSuccessApprove) {
      refetchAllowance();
    }
  }, [isSuccessApprove, refetchAllowance]);

  // Quando a compra terminar, refaz a leitura dos saldos e dos NFTs
  useEffect(() => {
    if (isSuccessBuy) {
      refetchAllowance();
      refetchBalance();
      refetchNftBalance();
      // Nota: o componente MyNFTs atualizará sozinho porque ele também lê a blockchain quando a carteira muda, 
      // mas num app complexo você pode precisar de um contexto global ou usar ferramentas do React Query.
    }
  }, [isSuccessBuy, refetchAllowance, refetchBalance, refetchNftBalance]);

  // ================= RENDERIZAÇÃO ================= //
  if (!isConnected) {
    return <p style={{ textAlign: 'center' }}>Por favor, conecte sua carteira para acessar o sistema.</p>;
  }

  const formattedPrice = priceData ? formatUnits(priceData, 18) : 'Carregando...';
  const formattedBalance = balanceData ? formatUnits(balanceData, 18) : '0';
  const formattedNftBalance = nftBalanceData ? nftBalanceData.toString() : '0';

  const precisaAprovar = !allowanceData || !priceData || allowanceData < priceData;
  
  // Controle de estado visual dos botões
  const isApproveBusy = isPendingApprove || isWaitingApprove;
  const isBuyBusy = isPendingBuy || isWaitingBuy;

  const handleApprove = () => {
    writeApprove({
      address: TOKEN_ADDRESS,
      abi: TOKEN_ABI,
      functionName: 'approve',
      args: [NFT_ADDRESS, priceData],
    });
  };

  const handleBuy = () => {
    writeBuy({
      address: NFT_ADDRESS,
      abi: NFT_ABI,
      functionName: 'buyNFT',
      args: [uri],
    });
  };

  return (
    <div style={{ border: '1px solid #444', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
      <h3>Área do Usuário</h3>
      
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ background: '#f5f5f5', padding: '10px 20px', borderRadius: '6px', color: '#333', flex: 1 }}>
          <p style={{ margin: 0, fontSize: '14px' }}>Seu Saldo ERC-20</p>
          <h4 style={{ margin: 0 }}>{formattedBalance} PMSS</h4>
        </div>
        
        <div style={{ background: '#e0f7fa', padding: '10px 20px', borderRadius: '6px', color: '#006064', flex: 1 }}>
          <p style={{ margin: 0, fontSize: '14px' }}>Preço do NFT</p>
          <h4 style={{ margin: 0 }}>{formattedPrice} PMSS</h4>
        </div>

        <div style={{ background: '#f3e5f5', padding: '10px 20px', borderRadius: '6px', color: '#4a148c', flex: 1 }}>
          <p style={{ margin: 0, fontSize: '14px' }}>Seus NFTs</p>
          <h4 style={{ margin: 0 }}>{formattedNftBalance}</h4>
        </div>
      </div>

      <div style={{ marginTop: '30px', padding: '20px', background: '#fafafa', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h4>Cunhar novo NFT</h4>
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#333' }}>URI dos Metadados:</label>
          <input 
            type="text" 
            value={uri} 
            onChange={(e) => setUri(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {precisaAprovar ? (
            <button 
              onClick={handleApprove} 
              disabled={isApproveBusy}
              style={{ 
                padding: '10px 20px', 
                background: isApproveBusy ? '#ccc' : '#f39c12', 
                color: 'white', border: 'none', borderRadius: '4px', cursor: isApproveBusy ? 'not-allowed' : 'pointer', fontWeight: 'bold' 
              }}
            >
              {isPendingApprove ? 'Assine na carteira...' : isWaitingApprove ? 'Minerando bloco...' : '1. Aprovar Pagamento'}
            </button>
          ) : (
            <button 
              onClick={handleBuy} 
              disabled={isBuyBusy}
              style={{ 
                padding: '10px 20px', 
                background: isBuyBusy ? '#ccc' : '#27ae60', 
                color: 'white', border: 'none', borderRadius: '4px', cursor: isBuyBusy ? 'not-allowed' : 'pointer', fontWeight: 'bold' 
              }}
            >
              {isPendingBuy ? 'Assine na carteira...' : isWaitingBuy ? 'Minerando bloco...' : '2. Comprar NFT'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}