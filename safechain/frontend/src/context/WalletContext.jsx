import { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";

const WalletContext = createContext(null);

// Accept localhost AND public testnets
const ACCEPTED_CHAINS = {
  31337: "Hardhat Local",
  11155111: "Ethereum Sepolia",
  84532: "Base Sepolia",
  80002: "Polygon Amoy",
};

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [isAuthority, setIsAuthority] = useState(false);
  const [authorityInfo, setAuthorityInfo] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Check stored account on mount
  useEffect(() => {
    const stored = localStorage.getItem("safechain_account");
    if (stored && window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
        if (accounts[0]?.toLowerCase() === stored.toLowerCase()) {
          setAccount(stored);
          checkAuthority(stored);
        }
      });
    }
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    if (!window.ethereum) return;
    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnectWallet();
      else { setAccount(accounts[0]); checkAuthority(accounts[0]); }
    };
    const handleChainChanged = (id) => setChainId(parseInt(id, 16));
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  async function addLocalhostNetwork() {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0x7A69",
        chainName: "Hardhat Local",
        rpcUrls: ["http://127.0.0.1:8545"],
        nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
      }],
    });
  }

  async function connectWallet() {
    if (!window.ethereum) {
      toast.error("MetaMask not found. Please install it.");
      window.open("https://metamask.io", "_blank");
      return;
    }
    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const chainIdHex = await window.ethereum.request({ method: "eth_chainId" });
      const currentChainId = parseInt(chainIdHex, 16);

      if (!ACCEPTED_CHAINS[currentChainId]) {
        // Try to switch to localhost
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x7A69" }],
          });
        } catch (switchErr) {
          if (switchErr.code === 4902) {
            await addLocalhostNetwork();
          } else {
            toast.error("Please switch to Hardhat Local or Sepolia network");
            return;
          }
        }
      }

      setAccount(accounts[0]);
      setChainId(currentChainId);
      localStorage.setItem("safechain_account", accounts[0]);
      await checkAuthority(accounts[0]);
      toast.success("Wallet connected!");
    } catch (err) {
      toast.error("Connection failed: " + err.message);
    } finally {
      setIsConnecting(false);
    }
  }

  async function checkAuthority(address) {
    try {
      // Check against known authority addresses (from contracts.json or hardcoded demo)
      const DEMO_AUTHORITIES = [
        "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
        "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
        "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc",
      ];
      const isAuth = DEMO_AUTHORITIES.includes(address.toLowerCase());
      setIsAuthority(isAuth);
      if (isAuth) {
        setAuthorityInfo({ jurisdiction: "Mumbai Cyber Cell", level: 1 });
      }
    } catch { setIsAuthority(false); }
  }

  async function signMessage(message) {
    if (!window.ethereum || !account) throw new Error("Wallet not connected");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return await signer.signMessage(message);
  }

  function disconnectWallet() {
    setAccount(null);
    setIsAuthority(false);
    setAuthorityInfo(null);
    localStorage.removeItem("safechain_account");
  }

  return (
    <WalletContext.Provider value={{
      account, isAuthority, authorityInfo, chainId,
      isConnecting, connectWallet, disconnectWallet, signMessage,
      networkName: ACCEPTED_CHAINS[chainId] || "Unknown Network",
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
};
