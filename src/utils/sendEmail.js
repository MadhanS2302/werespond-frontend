import emailjs from 'emailjs-com';

const SERVICE_ID = 'service_mc7s02m';
const TEMPLATE_ID = 'template_08w0nrm';
const PUBLIC_KEY = 'KAK3b0D_S8_HYrSrM';

export const sendEmergencyEmail = (
  toEmail,
  name,
  title,     // e.g., "Fire"
  message,   // e.g., "KG College is on fire"
  severity,  // e.g., "High"
  position   // e.g., [11.0617, 76.9080]
) => {
  let location = 'Location not available';
  let google_maps_link = '#';

  // ✅ Ensure position is valid and parse correctly
  if (
    Array.isArray(position) &&
    position.length >= 2 &&
    !isNaN(position[0]) &&
    !isNaN(position[1])
  ) {
    const lat = Number(position[0]).toFixed(4);
    const lng = Number(position[1]).toFixed(4);
    location = `Lat ${lat}, Lng ${lng}`;
    google_maps_link = `https://www.google.com/maps?q=${lat},${lng}`;
  } else {
    console.warn("Invalid coordinates passed to sendEmergencyEmail:", position);
  }

  const templateParams = {
    to_email: toEmail,
    name,
    title,
    message,
    severity,
    location,
    google_maps_link
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
};
