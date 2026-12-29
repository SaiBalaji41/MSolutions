# Biometric Protocol & Op-Code Reference (Verified Standards Only)

> **Rule:** Zero invented op-codes. Every constant in `biometric-layer/protocol/opcodes/` maps to a published specification or verified open protocol documentation. Unknown/unsupported commands are rejected explicitly.

## 1. FIDO2 / CTAP2 Authenticator Commands (CBOR Layer)
| Byte | Official Command | Purpose |
| :---: | --- | --- |
| `0x01` | `authenticatorMakeCredential` | Register new public-key credential |
| `0x02` | `authenticatorGetAssertion` | Authenticate / sign assertion |
| `0x04` | `authenticatorGetInfo` | Query versions, options, AAGUID, capabilities |
| `0x06` | `authenticatorClientPIN` | Manage PIN / obtain `pinUvAuthToken` |
| `0x07` | `authenticatorReset` | Factory reset authenticator (user presence) |
| `0x08` | `authenticatorGetNextAssertion` | Iterate multi-credential assertions |
| `0x09` | `authenticatorBioEnrollment` | On-device biometric enrollment (CTAP2.1) |
| `0x0A` | `authenticatorCredentialManagement` | Manage resident credentials (CTAP2.1) |
| `0x0B` | `authenticatorSelection` | Prompt authenticator selection (CTAP2.1) |

## 2. CTAPHID Transport Layer Commands (USB HID)
| Byte | Official Command | Purpose |
| :---: | --- | --- |
| `0x03` | `CTAPHID_MSG` | Legacy CTAP1 / U2F APDU transport |
| `0x06` | `CTAPHID_INIT` | Initialize channel & allocate Channel ID (CID) |
| `0x10` | `CTAPHID_CBOR` | Encapsulate CTAP2 CBOR command |
| `0x11` | `CTAPHID_CANCEL` | Cancel pending operation |
| `0x3B` | `CTAPHID_KEEPALIVE` | Async busy status (~100ms heartbeat) |

## 3. ISO/IEC 7816-4 APDU Instructions & Status Words
- **Common INS:** `0xA4` (`SELECT`), `0xB0` (`READ BINARY`), `0xB2` (`READ RECORD`), `0x20` (`VERIFY`), `0x84` (`GET CHALLENGE`).
- **Verified Status Words (`SW1 SW2`):** `9000` (Success), `6700` (Wrong length), `6982` (Security status not satisfied), `6A82` (File/Application not found), `6D00` (INS not supported), `6E00` (CLA not supported).

## 4. ZKTeco / eSSL Protocols
- **ADMS / iClock HTTP Push:** `/iclock/cdata`, `/iclock/getrequest`, `/iclock/devicecmd`, `/iclock/querydata`; `C:<CmdID>:<OPCODE>` (`DATA UPDATE`, `DATA QUERY`, `ENROLL_FP`, `ENROLL_BIO`, `REBOOT`, `CONTROL DEVICE`).
- **TCP Port 4370 Binary:** `CMD_CONNECT` (`1000`), `CMD_EXIT` (`1001`), `CMD_USER_WRQ` (`8`), `CMD_USERTEMP_RRQ` (`9`), `CMD_USERTEMP_WRQ` (`10`), `CMD_ATTLOG_RRQ` (`13`), `CMD_UNLOCK` (`31`), `CMD_STARTVERIFY` (`60`), `CMD_STARTENROLL` (`61`), `CMD_GET_TIME` (`201`), `CMD_SET_TIME` (`202`), `CMD_REG_EVENT` (`500`), `CMD_RESTART` (`1004`), `CMD_AUTH` (`1102`), `CMD_ACK_OK` (`2000`), `CMD_ACK_ERROR` (`2001`), `CMD_ACK_DATA` (`2002`), `CMD_ACK_UNAUTH` (`2003`).

## 5. Standards Tracked (Metadata / Interop Scope)
- **ISO/IEC 19784 (BioAPI):** Common 14-operation adapter interface mirrors BioAPI BSP lifecycle.
- **ISO/IEC 19785 (CBEFF):** Structural metadata header validator in `protocol/parsers/cbeff.ts`.
- **ISO/IEC 19794 / 39794:** Data-format identifiers tracked by enum — raw binary encoding/decoding requires licensed vendor SDKs.
