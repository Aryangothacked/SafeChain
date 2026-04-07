import { ethers } from 'ethers';
import ReporterABI from '../assets/POCSOReporter.json';
import RegistryABI from '../assets/AuthorityRegistry.json';
import CaseManagerABI from '../assets/CaseManager.json';

const REPORTER_ADDRESS = import.meta.env.VITE_REPORTER_CONTRACT;
const REGISTRY_ADDRESS = import.meta.env.VITE_REGISTRY_CONTRACT;
const CASE_MANAGER_ADDRESS = import.meta.env.VITE_CASE_MANAGER_CONTRACT;

export const getProvider = () => {
    if (window.ethereum) {
        return new ethers.BrowserProvider(window.ethereum);
    }
    return new ethers.JsonRpcProvider(import.meta.env.VITE_RPC_URL);
};

export const getContract = async (address, abi, withSigner = false) => {
    const provider = getProvider();
    if (withSigner) {
        const signer = await provider.getSigner();
        return new ethers.Contract(address, abi, signer);
    }
    return new ethers.Contract(address, abi, provider);
};

export const submitReportOnChain = async (reportHash, ipfsHash, zkProof, riskScore, contentType) => {
    try {
        const contract = await getContract(REPORTER_ADDRESS, ReporterABI.abi, true);
        const tx = await contract.submitReport(
            reportHash,
            ipfsHash,
            zkProof,
            riskScore,
            contentType
        );
        const receipt = await tx.wait();
        
        // Find the event to get the reportId
        const event = receipt.logs.find(log => log.eventName === 'ReportSubmitted');
        const reportId = event ? event.args.reportId : null;
        
        return { txHash: tx.hash, reportId };
    } catch (error) {
        console.error('[Blockchain Submit Error]', error);
        throw error;
    }
};

export const fetchReportFromChain = async (reportId) => {
    try {
        const contract = await getContract(REPORTER_ADDRESS, ReporterABI.abi);
        return await contract.getReport(reportId);
    } catch (error) {
        console.error('[Blockchain Fetch Error]', error);
        throw error;
    }
};
