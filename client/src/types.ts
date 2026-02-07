export type EventItem = {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  tags?: string[];
  dateTime?: string;
  venueName?: string;
  address?: string;
  city?: string;
  imageUrl?: string;
  sourceName: string;
  originalUrl: string;
  status?: "new" | "updated" | "inactive" | "imported";
  imported?: boolean;
  importedAt?: string;
  importedBy?: string;
  importNotes?: string;
};

export type OptInPayload = {
  email: string;
  consent: boolean;
};

export type EventImportRequest = {
  notes?: string;
};
