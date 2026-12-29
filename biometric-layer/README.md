# Biometric Integration Layer (Bidirectional Op-Codes)

Standalone, zero-dependency TypeScript module implementing **bidirectional biometric device communication** supporting **all common physical & multi-modal biometric types** — intentionally isolated inside `biometric-layer/` so the deployed MSolutions solar website (`src/`, `api/`, `dist/`) stays completely untouched.

## Supported Biometric Types (`types.ts`)
| Code | Type | VerifyMode Example |
| :---: | --- | --- |
| `0` | General / Unknown | `0` (Password / PIN) |
| `1` | Fingerprint | `1` (FP), `3` (`PIN\|FP`), `7` (`Card+FP`) |
| `2` | Face (Standard / IR) | `15` (Face), `16` (`Face+FP`) |
| `3` | Voice | `28` |
| `4` | Iris | `26` |
| `5` | Retina | — |
| `6` | Palm Print | `20` |
| `7` | Finger Vein | `27` |
| `8` | Palm Vein | `20` |
| `9` | Visible Light Face (AI/DL) | `25` |
| `10` | Palm (Combined Vein + Print) | `20` |
| `101` | RFID / Proximity / Smart Card | `2` / `4` |
| `102` | PIN / Password | `0` |

## Protocols & Op-Codes Implemented (`opcodes.ts`)
1. **ZKTeco / eSSL ADMS HTTP Push Protocol (`adms/protocol.ts`, `adms/server.ts`)**
   - `GET /iclock/cdata` — Handshake & server option config
   - `POST /iclock/cdata` — Real-time ingest (`ATTLOG`, `OPERLOG`, `USERINFO`, `FP`, `FACE`, `PALM`, `BIODATA`)
   - `GET /iclock/getrequest` — Delivers queued `C:<CmdID>:<OPCODE>` commands
   - `POST|GET /iclock/devicecmd` — Receives `ID=...&Return=...&CMD=...` execution ACKs
   - `POST /iclock/querydata` — Receives async `DATA QUERY` template replies
   - `GET /health` — Readiness check (no raw templates leaked)
   - Op-codes: `DATA UPDATE USERINFO/FINGERTMP/FACE/BIODATA/USERPIC`, `DATA DELETE`, `DATA QUERY`, `ENROLL_FP`, `ENROLL_BIO`, `ENROLL_MF`, `SET OPTION`, `INFO`, `CHECK`, `REBOOT`, `RESTORE`, `CLEAR LOG`, `CLEAR DATA`, `CONTROL DEVICE`.

2. **ZKTeco / eSSL TCP Port 4370 Binary Protocol (`tcp/packetCodec.ts`, `tcp/tcpClient.ts`)**
   - Exact **16-bit modified RFC 1071 ones'-complement checksum** (even/odd byte padding + carry folding)
   - Standard TCP framing (`0x50 0x50 0x82 0x7D` + LE length + 8-byte header)
   - `ZkStreamDecoder` handling fragmented/coalesced TCP chunks
   - `makeCommKeyPayload()` for `CMD_AUTH` (`1102`)
   - `encodeZkTime` / `decodeZkTime` 32-bit packed timestamp codec
   - Op-codes: `CMD_CONNECT` (`1000`), `CMD_EXIT` (`1001`), `CMD_ENABLEDEVICE` (`1002`), `CMD_DISABLEDEVICE` (`1003`), `CMD_RESTART` (`1004`), `CMD_POWEROFF` (`1005`), `CMD_USER_WRQ` (`8`), `CMD_USERTEMP_RRQ` (`9`), `CMD_USERTEMP_WRQ` (`10`), `CMD_OPTIONS_RRQ` (`11`), `CMD_OPTIONS_WRQ` (`12`), `CMD_ATTLOG_RRQ` (`13`), `CMD_CLEAR_DATA` (`14`), `CMD_CLEAR_ATTLOG` (`15`), `CMD_UNLOCK` (`31`), `CMD_STARTVERIFY` (`60`), `CMD_STARTENROLL` (`61`), `CMD_GET_TIME` (`201`), `CMD_SET_TIME` (`202`), `CMD_REG_EVENT` (`500`), `CMD_REFRESHDATA` (`1013`), `CMD_AUTH` (`1102`), `CMD_ACK_OK` (`2000`), `CMD_ACK_ERROR` (`2001`), `CMD_ACK_DATA` (`2002`), `CMD_ACK_UNAUTH` (`2003`).

3. **Unified Multi-Vendor Hub (`adapters/biometricHub.ts`)**
   - Single API coordinating ADMS devices, TCP 4370 terminals, and extensible custom vendor adapters (`IBiometricAdapter` for Hikvision ISAPI, Suprema, Morpho, WebAuthn, etc.).

4. **Virtual Device Simulator (`simulator/virtualDevice.ts`)**
   - Simulates handshake, multi-modal punches, `BIODATA` upload, `getrequest` polling, `querydata` replies, and `devicecmd` ACKs with zero physical hardware required.

## Run Tests
```powershell
npx vitest run biometric-layer/biometric.test.ts
```

## Security & Privacy Notes
- Always terminate ADMS behind **HTTPS/TLS** in production.
- Configure `allowedSerials` (device SN allowlist) and authenticate administrative command enqueue APIs.
- Biometric templates are **sensitive personal data** — encrypt templates at rest, never log raw `templateData`, and comply with applicable privacy laws (e.g., India's DPDP Act 2023 / GDPR).
- `InMemoryBiometricStore` is for local dev/testing only; inject a persistent PostgreSQL/encrypted store implementing `BiometricStore` in production.
- **Real physical hardware testing** is not possible in this environment — all verification uses protocol codec unit tests and the loopback `VirtualBiometricDevice` simulator.
