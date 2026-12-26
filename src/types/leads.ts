export type EnquiryType =
  | 'contact'
  | 'product'
  | 'solution'
  | 'project'
  | 'calculator'
  | 'quotation';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Converted'
  | 'Closed';

export interface LeadRecord {
  id: string;
  name: string;
  email?: string;
  phone: string;
  company?: string;
  enquiryType: EnquiryType;
  sourcePage: string;
  productId?: string;
  productName?: string;
  modelNumber?: string;
  quantity?: string;
  location: {
    state?: string;
    city: string;
  };
  projectDetails?: {
    propertyType?: 'residential' | 'commercial' | 'industrial' | 'utility';
    locationType?: string;
    rooftopAvailability?: string;
    monthlyBillInr?: number;
    monthlyConsumptionKwh?: number;
    preferredCapacityKw?: string;
    installationType?: 'on-grid' | 'off-grid' | 'hybrid' | 'not-sure';
  };
  message: string;
  consent: boolean;
  status: LeadStatus;
  createdAt: string;
}
