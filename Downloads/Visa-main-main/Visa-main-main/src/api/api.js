const BASE_URL = "http://107.111.159.50:8001";

// Get Projects List
export async function fetchProjectsList({ isRmInitiate, visaMID }) {
  const res = await fetch(`${BASE_URL}/api/Visa/GetProjectsList?isRmInitiate=${isRmInitiate}&visaMID=${visaMID}`);
  if (!res.ok) throw new Error("Failed to fetch projects list");
  return res.json();
}

// Get Employee Basic Info
export async function fetchEmployeeBasicInfo(eid) {
  const res = await fetch(`${BASE_URL}/api/Visa/GetEmployeeBasicInfo?eid=${eid}`);
  if (!res.ok) throw new Error("Failed to fetch employee info");
  return res.json();
}

// Get Countries List
export async function fetchCountriesList() {
  const res = await fetch(`${BASE_URL}/api/Visa/GetCountriesList`);
  if (!res.ok) throw new Error("Failed to fetch countries list");
  return res.json();
}

// Get Existing Visa Details List
export async function fetchVisaDetails(mid) {
  const res = await fetch(`${BASE_URL}/api/Visa/LoadExistingVisaDetailsList?mid=${mid}`);
  if (!res.ok) throw new Error("Failed to fetch visa details");
  return res.json();
}

// Submit Visa from Self Employee
export async function submitVisaFromSelfEmployee(payload) {
  const res = await fetch(`${BASE_URL}/api/Visa/SubmitVisaFromSelfEmployee`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to submit visa data");
  return res.json();
}