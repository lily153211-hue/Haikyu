import type { RepairTicket, TicketStatus, TicketUrgency } from '../types';

export class SheetsAuthError extends Error {
  constructor(message = 'สิทธิ์เชื่อมต่อ Google Sheets หมดอายุ กรุณาเข้าสู่ระบบด้วย Google อีกครั้ง') {
    super(message);
    this.name = 'SheetsAuthError';
  }
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: string[];
}

export const SHEET_HEADERS = [
  'รหัสแจ้งซ่อม',
  'หัวข้อ',
  'หมวดหมู่',
  'สถานที่/ห้อง',
  'ความเร่งด่วน',
  'สถานะ',
  'ผู้แจ้ง',
  'เบอร์ติดต่อ',
  'รายละเอียด',
  'ช่างผู้รับผิดชอบ',
  'หมายเหตุช่าง',
  'วันที่แจ้ง',
  'อัปเดตล่าสุด',
];

const STATUS_TO_TH: Record<TicketStatus, string> = {
  pending: 'รอดำเนินการ',
  in_progress: 'กำลังดำเนินการ',
  completed: 'ซ่อมเสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

const URGENCY_TO_TH: Record<TicketUrgency, string> = {
  low: 'ต่ำ',
  normal: 'ปกติ',
  high: 'เร่งด่วน',
  urgent: 'วิกฤต',
};

function parseStatus(val: string): TicketStatus {
  const s = (val || '').trim().toLowerCase();
  if (s === 'in_progress' || s.includes('กำลัง')) return 'in_progress';
  if (s === 'completed' || s.includes('เสร็จ')) return 'completed';
  if (s === 'cancelled' || s.includes('ยกเลิก')) return 'cancelled';
  return 'pending';
}

function parseUrgency(val: string): TicketUrgency {
  const s = (val || '').trim().toLowerCase();
  if (s === 'low' || s.includes('ต่ำ')) return 'low';
  if (s === 'high' || s.includes('เร่งด่วน')) return 'high';
  if (s === 'urgent' || s.includes('วิกฤต')) return 'urgent';
  return 'normal';
}

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) return trimmed;
  return '';
}

function safeSheetsUrl(raw: string | undefined, spreadsheetId: string): string {
  if (raw && raw.startsWith('https://docs.google.com/spreadsheets/')) {
    return raw;
  }
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`;
}

async function sheetsFetch(url: string, accessToken: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (res.status === 401 || res.status === 403) {
    throw new SheetsAuthError(
      res.status === 401
        ? 'โทเคน Google หมดอายุ กรุณาเชื่อมต่อ Google ใหม่'
        : 'บัญชีนี้ไม่มีสิทธิ์เข้าถึงไฟล์ Google Sheets ดังกล่าว'
    );
  }
  return res;
}

export async function fetchSpreadsheetMeta(
  spreadsheetId: string,
  accessToken: string
): Promise<SpreadsheetMeta> {
  const res = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,properties.title,spreadsheetUrl,sheets.properties.title`,
    accessToken
  );
  if (!res.ok) {
    throw new Error('ไม่สามารถเปิดไฟล์ Google Sheets นี้ได้ โปรดตรวจสอบลิงก์หรือรหัสไฟล์');
  }
  const data = (await res.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: { properties?: { title?: string } }[];
  };
  const sheetNames = (data.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'สเปรดชีตแจ้งซ่อม',
    spreadsheetUrl: safeSheetsUrl(data.spreadsheetUrl, data.spreadsheetId),
    sheets: sheetNames,
  };
}

export async function createRepairSpreadsheet(
  title: string,
  accessToken: string
): Promise<SpreadsheetMeta> {
  const safeTitle = title.trim().slice(0, 100) || 'รายการแจ้งซ่อมออนไลน์';
  const createRes = await sheetsFetch('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: safeTitle },
      sheets: [{ properties: { title: 'รายการแจ้งซ่อม' } }],
    }),
  });
  if (!createRes.ok) {
    throw new Error('ไม่สามารถสร้างไฟล์ Google Sheets ใหม่ได้');
  }
  const created = (await createRes.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: { properties?: { title?: string } }[];
  };

  const tabName = created.sheets?.[0]?.properties?.title || 'รายการแจ้งซ่อม';
  const range = encodeURIComponent(`${tabName}!A1:M1`);
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      created.spreadsheetId
    )}/values/${range}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: [SHEET_HEADERS] }),
    }
  );

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || safeTitle,
    spreadsheetUrl: safeSheetsUrl(created.spreadsheetUrl, created.spreadsheetId),
    sheets: [tabName],
  };
}

export async function readSheetRows(
  spreadsheetId: string,
  sheetName: string,
  accessToken: string
): Promise<string[][]> {
  const escapedTab = sheetName.replace(/'/g, "''");
  const range = encodeURIComponent(`'${escapedTab}'!A1:M500`);
  const res = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}`,
    accessToken
  );
  if (!res.ok) {
    throw new Error('ไม่สามารถอ่านข้อมูลจากชีตที่เลือกได้');
  }
  const data = (await res.json()) as { values?: string[][] };
  return Array.isArray(data.values) ? data.values : [];
}

export async function syncTicketsToSheet(
  spreadsheetId: string,
  sheetName: string,
  tickets: RepairTicket[],
  accessToken: string
): Promise<number> {
  const escapedTab = sheetName.replace(/'/g, "''");
  const clearRange = encodeURIComponent(`'${escapedTab}'!A1:M1000`);
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${clearRange}:clear`,
    accessToken,
    { method: 'POST', body: JSON.stringify({}) }
  );

  const values = [
    SHEET_HEADERS,
    ...tickets.map((t) => [
      t.ticketCode,
      t.title,
      t.category,
      t.location,
      URGENCY_TO_TH[t.urgency],
      STATUS_TO_TH[t.status],
      t.reporterName,
      t.contactPhone,
      t.description,
      t.assignee,
      t.technicianNote,
      new Date(t.createdAt).toLocaleString('th-TH'),
      new Date(t.updatedAt).toLocaleString('th-TH'),
    ]),
  ];

  const writeRange = encodeURIComponent(`'${escapedTab}'!A1:M${values.length}`);
  const writeRes = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values }),
    }
  );
  if (!writeRes.ok) {
    throw new Error('อัปเดตข้อมูลไปยัง Google Sheets ไม่สำเร็จ');
  }
  return tickets.length;
}

export async function appendTicketToSheet(
  spreadsheetId: string,
  sheetName: string,
  ticket: RepairTicket,
  accessToken: string
): Promise<void> {
  const escapedTab = sheetName.replace(/'/g, "''");
  const range = encodeURIComponent(`'${escapedTab}'!A:M`);
  const row = [
    ticket.ticketCode,
    ticket.title,
    ticket.category,
    ticket.location,
    URGENCY_TO_TH[ticket.urgency],
    STATUS_TO_TH[ticket.status],
    ticket.reporterName,
    ticket.contactPhone,
    ticket.description,
    ticket.assignee,
    ticket.technicianNote,
    new Date(ticket.createdAt).toLocaleString('th-TH'),
    new Date(ticket.updatedAt).toLocaleString('th-TH'),
  ];
  const res = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ values: [row] }),
    }
  );
  if (!res.ok) {
    throw new Error('เพิ่มแถวใหม่ใน Google Sheets ไม่สำเร็จ');
  }
}

export function mapSheetRowsToImportPayload(rows: string[][]) {
  if (rows.length <= 1) return [];
  const dataRows = rows.slice(1);
  return dataRows
    .filter((r) => (r[1] || r[0] || '').trim().length > 0)
    .map((r) => ({
      ticketCode: (r[0] || '').trim(),
      title: (r[1] || r[0] || '').trim(),
      category: (r[2] || '').trim(),
      location: (r[3] || '').trim(),
      urgency: parseUrgency(r[4] || ''),
      status: parseStatus(r[5] || ''),
      reporterName: (r[6] || '').trim(),
      contactPhone: (r[7] || '').trim(),
      description: (r[8] || '').trim(),
      assignee: (r[9] || '').trim(),
      technicianNote: (r[10] || '').trim(),
    }));
}
