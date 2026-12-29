import { BiometricType, PunchStatus, VerifyMode } from '../types';

export interface VirtualDeviceOptions {
  sn: string;
  serverBaseUrl: string;
}

/**
 * Software simulator of a multi-biometric ZKTeco/eSSL ADMS terminal.
 * Lets developers verify the full bidirectional lifecycle (handshake -> push ->
 * getrequest -> execute opcode -> devicecmd ACK -> querydata) with zero hardware.
 */
export class VirtualBiometricDevice {
  readonly sn: string;
  readonly baseUrl: string;
  readonly executedCommands: string[] = [];

  constructor(options: VirtualDeviceOptions) {
    this.sn = options.sn;
    this.baseUrl = options.serverBaseUrl.replace(/\/$/, '');
  }

  async handshake(): Promise<string> {
    const res = await fetch(`${this.baseUrl}/iclock/cdata?SN=${encodeURIComponent(this.sn)}&options=all`);
    return res.text();
  }

  async pushAttendance(entries: Array<{
    pin: string;
    timestamp: string;
    status: PunchStatus;
    verifyMode: VerifyMode;
    workCode?: string;
  }>): Promise<string> {
    const body = entries
      .map((e) => `${e.pin}\t${e.timestamp}\t${e.status}\t${e.verifyMode}\t${e.workCode ?? '0'}\t0\t0`)
      .join('\n');
    const res = await fetch(
      `${this.baseUrl}/iclock/cdata?SN=${encodeURIComponent(this.sn)}&table=ATTLOG&Stamp=9999`,
      { method: 'POST', body }
    );
    return res.text();
  }

  async pushBioData(
    pin: string,
    bioType: BiometricType,
    templateBase64: string,
    index = 0
  ): Promise<string> {
    const size = Buffer.from(templateBase64, 'base64').length;
    const line = `BIODATA Pin=${pin}\tNo=${index}\tIndex=0\tValid=1\tDuress=0\tType=${bioType}\tMajorVer=10\tMinorVer=0\tFormat=0\tSize=${size}\tTmp=${templateBase64}`;
    const res = await fetch(
      `${this.baseUrl}/iclock/cdata?SN=${encodeURIComponent(this.sn)}&table=OPERLOG&OpStamp=9999`,
      { method: 'POST', body: line }
    );
    return res.text();
  }

  /**
   * Polls /iclock/getrequest once, executes any returned `C:<ID>:<OPCODE>` command,
   * reports execution status to /iclock/devicecmd, and replies to /iclock/querydata if DATA QUERY.
   */
  async pollAndExecuteOnce(): Promise<{ commandReceived: string; returnCode: number } | null> {
    const res = await fetch(`${this.baseUrl}/iclock/getrequest?SN=${encodeURIComponent(this.sn)}`);
    const text = (await res.text()).trim();
    if (!text || text === 'OK') return null;

    this.executedCommands.push(text);
    const match = text.match(/^C:(\d+):([^ ]+)/);
    const cmdId = match ? match[1] : '0';
    const cmdName = match ? match[2] : 'UNKNOWN';

    let returnCode = 0;

    if (text.includes('DATA QUERY') && text.includes('biodata')) {
      const sampleTpl = Buffer.from('simulated-biodata-template').toString('base64');
      await fetch(`${this.baseUrl}/iclock/querydata?SN=${encodeURIComponent(this.sn)}&type=tabledata`, {
        method: 'POST',
        body: `BIODATA Pin=101\tNo=0\tValid=1\tType=${BiometricType.VisibleLightFace}\tSize=26\tTmp=${sampleTpl}`,
      });
    } else if (cmdName === 'UNKNOWN') {
      returnCode = -10;
    }

    await fetch(`${this.baseUrl}/iclock/devicecmd?SN=${encodeURIComponent(this.sn)}`, {
      method: 'POST',
      body: `ID=${cmdId}&Return=${returnCode}&CMD=${cmdName}`,
    });

    return { commandReceived: text, returnCode };
  }
}
