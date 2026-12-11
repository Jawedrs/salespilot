export type CompanyRecord = {
  id: string;
  name: string;
  domain: string;
  initials: string;
  description: string;
  industry: string;
  location: string;
  employees: string;
  fit: number;
  saved: boolean;
};

export const companies: CompanyRecord[] = [
  { id: "harborview", name: "Harborview Family Clinic", domain: "harborview.example", initials: "H", description: "Independent primary care clinic serving the greater Seattle area.", industry: "Healthcare", location: "Seattle, US", employees: "51–200", fit: 94, saved: true },
  { id: "willow", name: "Willow Creek Health", domain: "willowcreek.example", initials: "W", description: "Regional care network focused on outpatient services.", industry: "Healthcare", location: "Portland, US", employees: "201–500", fit: 91, saved: true },
  { id: "northshore", name: "Northshore Care Group", domain: "northshore.example", initials: "N", description: "Multi-location provider coordinating patient access and operations.", industry: "Healthcare", location: "Vancouver, CA", employees: "201–500", fit: 87, saved: true },
  { id: "brightwell", name: "Brightwell Medical", domain: "brightwell.example", initials: "B", description: "Specialty care organization expanding its operations team.", industry: "Healthcare", location: "Austin, US", employees: "51–200", fit: 83, saved: false },
  { id: "evergreen", name: "Evergreen Clinics", domain: "evergreen.example", initials: "E", description: "Community clinic group with a growing digital care program.", industry: "Healthcare", location: "Denver, US", employees: "201–500", fit: 80, saved: true },
  { id: "meridian", name: "Meridian Health Partners", domain: "meridian.example", initials: "M", description: "Healthcare services group supporting independent practices.", industry: "Healthcare", location: "Toronto, CA", employees: "501–1,000", fit: 76, saved: false },
  { id: "oakwell", name: "Oakwell Practice Network", domain: "oakwell.example", initials: "O", description: "Practice management organization for local care providers.", industry: "Healthcare", location: "Boston, US", employees: "51–200", fit: 74, saved: false },
  { id: "cedar", name: "Cedar Grove Medical", domain: "cedargrove.example", initials: "C", description: "Primary and urgent care provider serving regional communities.", industry: "Healthcare", location: "Chicago, US", employees: "201–500", fit: 71, saved: false },
];

export type LeadRecord = {
  id: string;
  name: string;
  initials: string;
  title: string;
  company: string;
  email: string;
  segment: string;
  status: "Draft ready" | "Contact found" | "Email sent" | "Positive reply" | "Meeting booked";
  tone: "amber" | "neutral" | "blue" | "green";
};

export const leads: LeadRecord[] = [
  { id: "jordan", name: "Jordan Lee", initials: "JL", title: "Operations Director", company: "Harborview Family Clinic", email: "jordan.lee@harborview.example", segment: "Independent clinics", status: "Draft ready", tone: "amber" },
  { id: "priya", name: "Priya Nair", initials: "PN", title: "Practice Owner", company: "Willow Creek Health", email: "priya.nair@willowcreek.example", segment: "Regional health groups", status: "Contact found", tone: "neutral" },
  { id: "maya", name: "Maya Chen", initials: "MC", title: "Clinic Administrator", company: "Northshore Care Group", email: "maya.chen@northshore.example", segment: "Independent clinics", status: "Email sent", tone: "blue" },
  { id: "daniel", name: "Daniel Ortiz", initials: "DO", title: "Head of Operations", company: "Brightwell Medical", email: "daniel.ortiz@brightwell.example", segment: "Regional health groups", status: "Positive reply", tone: "green" },
  { id: "sam", name: "Sam Kim", initials: "SK", title: "Chief Operating Officer", company: "Evergreen Clinics", email: "sam.kim@evergreen.example", segment: "Independent clinics", status: "Meeting booked", tone: "green" },
  { id: "avery", name: "Avery Reed", initials: "AR", title: "Practice Manager", company: "Oakwell Practice Network", email: "avery.reed@oakwell.example", segment: "Independent clinics", status: "Contact found", tone: "neutral" },
];

export const campaigns = [
  { id: "healthcare-ops", name: "Healthcare operations teams", source: "Database + website", segments: 2, companies: 248, sent: 126, replies: 12, status: "Active", tone: "green", updated: "12 min ago" },
  { id: "regional-groups", name: "Regional care groups", source: "Database", segments: 1, companies: 73, sent: 42, replies: 3, status: "Learning", tone: "blue", updated: "Yesterday" },
  { id: "practice-managers", name: "Independent practices", source: "Website match", segments: 1, companies: 96, sent: 0, replies: 0, status: "Draft", tone: "neutral", updated: "2 days ago" },
];
