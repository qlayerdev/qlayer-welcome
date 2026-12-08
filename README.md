<img src="assets/banner.svg" alt="QLAYER. Trust beyond today's cryptography." width="100%">

```text
QLAYER  //  post-quantum authentication + verifiable services  //  Robinhood Chain
```

Every wallet, every bridge and every signed message on today's chains rests on one assumption: classical signatures hold. A large enough quantum computer breaks that assumption. The keys that sign today's agreements, receipts and attestations will still be expected to mean something when it arrives.

**QLAYER is building the layer that keeps them meaningful:** post-quantum signatures you can carry anywhere, an on-chain identity whose key history nobody can rewrite, and proofs that any stranger can verify without trusting us.

No simulated cryptography. No "secure: true" flag. Real signatures, real chain state, evidence reported line by line.

[qlayer.xyz](https://qlayer.xyz) &nbsp;/&nbsp; [contracts](https://github.com/qlayerdev/qlayer-contracts) &nbsp;/&nbsp; [the evidence](#04--receipts-not-promises) &nbsp;/&nbsp; [the road](#06--the-road)

---

## 01 — Why now

Signatures are forever. A contract signed in 2026 may have to hold up in 2036. A key registered today has a history that someone will audit years from now. When the cryptography underneath can expire, the trust built on top expires with it.

Post-quantum signature schemes exist. What does not exist yet is the plumbing that makes them usable on-chain: identities that bind them, registries that track them, proofs that travel with them, and tools that check all of it honestly.

That plumbing is QLAYER.

## 02 — Five moves

<img src="assets/flow.svg" alt="Sign, prove, bind, anchor, verify." width="100%">

| | Move | What actually happens |
|---|---|---|
| `01` | **Sign** | A post-quantum key (Dilithium or Falcon, from the Cellframe DAP SDK built from source) signs your bytes. The key lives in an isolated worker process and never leaves it. |
| `02` | **Prove** | The result is a **QLP-001** bundle: strict JSON, RFC 8785 canonicalization and a keccak commitment. It is one file that you can email, archive or post anywhere. |
| `03` | **Bind** | Your EVM wallet creates a **QID** and registers the hash of your post-quantum key. Key rotation and revocation are append-only. History is never rewritten. |
| `04` | **Anchor** | The proof's commitment is recorded on-chain under your QID and the key version that was active. The registries have no admin and no upgrade path, and they hold no funds. |
| `05` | **Verify** | Anyone checks the bundle offline, then checks the key binding and the anchor against the chain itself. They don't need our server or an account, and they don't need to take our word for it. |

## 03 — Genesis is running

Genesis is the first release track. It runs **end to end**, from a brand-new wallet to an anchored and verified proof, with real signatures at every step. **The registries are live on Robinhood Chain testnet:**

| Contract | Testnet 46630 |
|---|---|
| `QIdentityKeyRegistry` | [`0x4831Ca754ddd299E916b600D47377ae2d90a4df0`](https://explorer.testnet.chain.robinhood.com/address/0x4831Ca754ddd299E916b600D47377ae2d90a4df0) |
| `QProofRegistry` | [`0x278e5E1869dA081659f0c24eEE7ca7A5AdC8341a`](https://explorer.testnet.chain.robinhood.com/address/0x278e5E1869dA081659f0c24eEE7ca7A5AdC8341a) |

The deployed bytecode matches a build of the public source, byte for byte.

```text
CORE      qlayer-crypto-worker   isolated process that owns the post-quantum keys
          cellframe shim         narrow, reviewed C boundary; checked under ASan + UBSan
          qlayer-keystore        encrypted key files: Argon2id + XChaCha20-Poly1305

PROOF     QLP-001                strict envelope, JCS canonical form, keccak commitment
          qlayer CLI             doctor | key | sign | verify | bench

CHAIN     QIdentityKeyRegistry   QID -> controller -> versioned key history
          QProofRegistry         commitment -> QID + key version, write-once

READ      qlayer-indexer         follows registry events, survives reorgs
          qlayer-api             read-only; holds no key, sends no transaction
          QScan / Inspector      every check shown on its own, nothing merged into one flag

SITE      qlayer.xyz             the story, the lab, and the wallet flow on testnet
```

## 04 — Receipts, not promises

This is real output from `qlayer verify`, taken from the local end-to-end run (local chain, Dilithium). It reports every claim separately:

```console
$ qlayer verify proof.json --payload payload.txt --chain
{
  "commitment": "0xd2aa702025127557ea3f2f240c143db635cd14554ccbb92f6ea6f3dca77970fd",
  "algorithm": "cellframe-dap/dilithium-mode1/sha3-256/dap-sign-v1",
  "evidence": {
    "envelopeWellFormed": "pass",
    "payloadMatch": "pass",
    "signature": "pass",
    "keyBinding": "pass",
    "anchored": "pass",
    "externalValidation": "not-checked"
  },
  ...
}
```

Measured, not estimated (December 2026):

| | |
|---|---|
| **2** | post-quantum signature schemes behind one provider interface: Dilithium (mode 1) and Falcon |
| **1,196 B / 3,306 B** | Dilithium public key / signature container |
| **917 B / ~1.6 KB** | Falcon public key / signature container (1,611 to 1,615 B observed) |
| **100** | Rust workspace tests, run against a throwaway PostgreSQL and a local chain |
| **48** | Foundry tests on the registries: unit, fuzz, invariant and deploy-script |
| **12 / 12** | deliberately broken contract guards caught by the test suite (mutation testing) |
| **3** | fuzz targets hammering the worker protocol and the native boundary |
| **0** | admin keys, upgrade paths or custodied funds in the registries |

## 05 — House rules

These rules are enforced in code:

1. **Two keys that never meet.** The post-quantum key stays in the local worker, and the EVM key stays in your wallet. Neither one ever touches the other, the API or our servers.
2. **No simulated cryptography.** The browser checks hashes and canonical form and says so. Signatures are verified only by the real post-quantum implementation.
3. **One claim, one line.** Envelope, payload, signature, key binding and anchoring are reported separately, and there is never a single "secure" flag. When something cannot be checked, the answer is *unavailable*, never a guess.
4. **The index is a copy, not a proof.** QScan reads an index for speed. `qlayer verify --chain` goes to the registries itself.
5. **A signature that does not verify is never released.** The worker checks every signature under its own public key before it hands it out.
6. **Nothing fabricated.** No invented benchmarks, no placeholder stats. If something hasn't been measured, the site says "Not measured".

## 06 — The road

```text
 GENESIS ●━━━━━━━━━○ MESH ━━━━━━━━━○ GRID ━━━━━━━━━○ SHIELD ━━━━━━━━━○ NEXUS
   │                  │               │               │                 │
   sign, prove,       independent     signed service  vaults, limits,   assets and
   bind, anchor,      service nodes   requests, paid  watchtowers on    services across
   verify             that know each  on delivery,    post-quantum      networks
                      other by QID    with receipts   keys
   ▲ you are here
```

**Live on Genesis:** the registries are deployed on Robinhood Chain testnet, and the wallet flow at qlayer.xyz talks to them. **Next:** the hosted index, QScan and the Proof Inspector on live testnet data.

## 07 — Repositories

| Repository | What is in it |
|---|---|
| [`qlayer-contracts`](https://github.com/qlayerdev/qlayer-contracts) | `QIdentityKeyRegistry` and `QProofRegistry`, the deploy script, Foundry and EVM test suites, deployment records |
| [`qlayer.xyz`](https://qlayer.xyz) | the public site: the story, the lab and the proof inspector |

Read the contracts and run the tests:

```sh
git clone https://github.com/qlayerdev/qlayer-contracts && cd qlayer-contracts
npm ci && npm test && forge test
```

## 08 — Fine print

QLAYER is **experimental** and **not audited**. The registries run on Robinhood Chain **testnet** only, and nothing runs on mainnet. Do not use it to protect anything of value yet.

The Cellframe DAP "Dilithium mode 1" scheme is not FIPS 204 ML-DSA, and QLAYER makes no ML-DSA conformance claim. The contracts do not verify post-quantum signatures themselves: verification happens off-chain, and anyone can repeat it.

QLAYER is an independent project. It is not affiliated with, endorsed by or sponsored by Robinhood or Cellframe. It builds on Cellframe's open-source DAP SDK, under that SDK's license. Names and marks belong to their owners.

```text
QLAYER  //  building in the open  //  qlayer.xyz
```
