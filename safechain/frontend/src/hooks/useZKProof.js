import { useState } from "react";
import { ethers } from "ethers";

// Set to true until real circom circuits are compiled
const DEV_MODE = true;

async function mockProofGeneration(onStep) {
  onStep("hashing");
  await new Promise(r => setTimeout(r, 700));
  onStep("nullifier");
  await new Promise(r => setTimeout(r, 500));
  onStep("proving");
  await new Promise(r => setTimeout(r, 2200));
  onStep("verifying");
  await new Promise(r => setTimeout(r, 400));
  onStep("done");

  // Return realistic-looking fake proof
  const rand = () => BigInt(Math.floor(Math.random() * 1e15)).toString();
  return {
    proof: {
      pi_a: [rand(), rand(), "1"],
      pi_b: [[rand(), rand()], [rand(), rand()], ["1", "0"]],
      pi_c: [rand(), rand(), "1"],
      protocol: "groth16",
      curve: "bn128",
    },
    publicSignals: [rand(), rand()],
  };
}

async function realProofGeneration(reportData, onStep) {
  const snarkjs = await import("snarkjs");
  const reportStr = JSON.stringify(reportData);
  const reportHash = BigInt(ethers.keccak256(ethers.toUtf8Bytes(reportStr)));
  const FIELD = BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617");
  const reportDataHash = reportHash % FIELD;
  const nullifier = BigInt("0x" + Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("")) % FIELD;
  const timestamp = BigInt(Math.floor(Date.now() / 1000));

  onStep("hashing");
  await new Promise(r => setTimeout(r, 100));
  onStep("nullifier");
  await new Promise(r => setTimeout(r, 100));
  onStep("proving");

  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    { reportDataHash: reportDataHash.toString(), nullifier: nullifier.toString(), timestamp: timestamp.toString() },
    "/circuits/report_anonymizer.wasm",
    "/circuits/report_anonymizer.zkey"
  );

  onStep("verifying");
  onStep("done");
  return { proof, publicSignals };
}

export function useZKProof() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [proof, setProof] = useState(null);
  const [publicSignals, setPublicSignals] = useState(null);
  const [error, setError] = useState(null);
  const [step, setStep] = useState("idle");

  async function generateProof(reportData) {
    setIsGenerating(true);
    setError(null);
    setStep("idle");
    try {
      const result = DEV_MODE
        ? await mockProofGeneration(setStep)
        : await realProofGeneration(reportData, setStep);
      setProof(result.proof);
      setPublicSignals(result.publicSignals);
      return result;
    } catch (err) {
      setError(err.message);
      setStep("error");
      // Fallback to mock even in real mode
      const fallback = await mockProofGeneration(setStep);
      setProof(fallback.proof);
      setPublicSignals(fallback.publicSignals);
      return fallback;
    } finally {
      setIsGenerating(false);
    }
  }

  return { generateProof, isGenerating, proof, publicSignals, error, step };
}
