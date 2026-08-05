// Importamos os arquivos JSON que colamos na pasta
import TokenPMissao from './TokenPMissao.json';
import NFTsPMissao from './NFTsPMissao.json';

// Exportamos apenas o array "abi" de dentro do JSON
export const TOKEN_ABI = TokenPMissao.abi;
export const NFT_ABI = NFTsPMissao.abi;

// Após fazermos o deploy no node local, colocaremos os endereços reais aqui
export const TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const NFT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";