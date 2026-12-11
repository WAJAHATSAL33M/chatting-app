export interface CoupleAlarm {
  id: string;
  date: Date;
  repeat?: string;
}

export const deviceAlerts = false;
export async function requestDeviceAlerts() { return false; }
export async function syncDeviceAlerts(_owner: string, _alarms: CoupleAlarm[]) {}
