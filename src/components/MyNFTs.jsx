import { useAccount, useReadContract, useReadContracts } from 'wagmi';
import { NFT_ABI, NFT_ADDRESS } from '../contracts';

export default function MyNFTs() {
  const { address } = useAccount();

  // 1. Descobre QUANTOS NFTs o usuário tem
  const { data: balanceData } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'balanceOf',
    args: [address],
    query: { enabled: !!address }
  });

  const nftCount = balanceData ? Number(balanceData) : 0;

  // 2. Cria um array de chamadas para descobrir os IDs
  const indexCalls = Array.from({ length: nftCount }).map((_, index) => ({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'tokenOfOwnerByIndex',
    args: [address, index],
  }));

  const { data: tokenIdsData } = useReadContracts({
    contracts: indexCalls,
    query: { enabled: nftCount > 0 }
  });

  // 3. Com os IDs em mãos, cria outro array de chamadas para puxar as URIs
  const uriCalls = (tokenIdsData || []).map((result) => ({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'tokenURI',
    args: [result?.result], 
  }));

  const { data: urisData } = useReadContracts({
    contracts: uriCalls,
    query: { enabled: !!tokenIdsData && tokenIdsData.length > 0 }
  });

  if (nftCount === 0) {
    return <p style={{ color: '#666', fontStyle: 'italic', marginTop: '30px' }}>Você ainda não possui NFTs.</p>;
  }

  return (
    <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
      <h4>Meus Certificados (NFTs)</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        
        {urisData?.map((uriResult, index) => {
          // Garante que o ID existe antes de tentar renderizar
          if (!tokenIdsData?.[index]?.result) return null;
          
          const tokenId = tokenIdsData[index].result.toString();
          const uri = uriResult.result;

          return (
            <div key={tokenId} style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #e9ecef', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 'bold', marginRight: '10px', color: '#4a148c' }}>ID #{tokenId}</span>
                <span style={{ color: '#555', wordBreak: 'break-all' }}>{uri}</span>
              </div>
            </div>
          );
        })}

      </div>
    </div>
  );
}