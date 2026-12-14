// KidsKare P.C. site data. Edit this file to change office details, booking links, dentists or services.
// Source: kidskarepc.com, read 2026-12-02. Anything marked confirm: true still needs the client to verify.

export const brand = {
  name: 'KidsKare P.C.',
  long: 'KidsKare P.C. Family Dentistry',
  since: 1999,
  domain: 'https://kidskarepc.com',
  corporate: { phone: '575-532-5437', address: '1405 S. Valley Dr., Suite 300, Las Cruces, NM 88005' },
  financingUrl: 'https://pay.withcherry.com/kids-kare-pc', // Cherry financing link, already on the current site
  portalUrl: '', // patient portal link: still needed from client
  facebook: 'https://www.facebook.com/KidsKarePCLasCruces/',
};

const HOURS_A = [['Mon', '8:00 am', '4:00 pm'], ['Tue', '8:00 am', '4:00 pm'], ['Wed', '8:00 am', '4:00 pm'], ['Thu', '8:00 am', '4:00 pm'], ['Fri'], ['Sat'], ['Sun']];
const HOURS_B = [['Mon'], ['Tue', '8:00 am', '5:00 pm'], ['Wed', '7:00 am', '7:00 pm'], ['Thu', '7:00 am', '7:00 pm'], ['Fri', '7:00 am', '7:00 pm'], ['Sat'], ['Sun']];

// booking.system: 'curve' or 'dentrix'. booking.url: paste the office's online booking link here.
// While url is empty, the "Book" buttons fall back to calling the office.
export const locations = [
  {
    slug: 'las-cruces', city: 'Las Cruces', lat: 32.312, lon: -106.778,
    street: '1405 S. Valley Dr., Suite 300', zip: '88005', phone: '575-532-5437',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'curve', url: '' },
    dentists: ['Dr. Jong Wook Park, DDS', 'Dr. Amy Wang'],
    nearby: ['Mesilla', 'Doña Ana', 'University Park', 'Organ'],
    intro: 'Our original office, open since 1999 and still home to the KidsKare team that started it all. Families across the Mesilla Valley come here for checkups, fillings, crowns and same-week emergency visits.',
    oldUrl: '/locations/las-cruces-dental-clinic/',
  },
  {
    slug: 'roswell', city: 'Roswell', lat: 33.394, lon: -104.523,
    street: '3751 N. Main St., Suite D', zip: '88201', phone: '575-622-5835',
    hours: HOURS_B, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Dr. Ashok Neupane, DMD'],
    nearby: ['Dexter', 'Hagerman', 'Midway', 'Lake Arthur'],
    intro: 'On North Main Street, with early mornings and evenings Wednesday through Friday so parents can fit visits around work and school.',
    oldUrl: '/locations/roswell-dental-clinic/',
  },
  {
    slug: 'alamogordo', city: 'Alamogordo', lat: 32.900, lon: -105.960,
    street: '1713 E. 10th St., Suite A', zip: '88310', phone: '575-439-5439',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Dr. Massoud Tehranian-Torghabeh, DDS'],
    nearby: ['Tularosa', 'La Luz', 'Holloman AFB', 'Boles Acres'],
    intro: 'On East 10th Street, serving Otero County families, including military families from Holloman.',
    oldUrl: '/locations/alamogordo-dental-clinic/',
  },
  {
    slug: 'anthony', city: 'Anthony', lat: 32.004, lon: -106.606,
    street: '1275 Anthony Dr., Suite 2', zip: '88021', phone: '575-882-7800',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'curve', url: '' },
    dentists: ['Dr. Robin Kyungho Baek, DDS'],
    nearby: ['Chaparral', 'Vado', 'La Mesa', 'Anthony, TX'],
    intro: 'Right on the state line, with a bilingual front desk and care for patients from both sides of the border.',
    oldUrl: '/locations/anthony-dental-clinic/',
  },
  {
    slug: 'carlsbad', city: 'Carlsbad', lat: 32.420, lon: -104.229,
    street: '1201 W. Mermod St.', zip: '88220', phone: '575-887-5111',
    hours: HOURS_B, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Dr. Valeria Tan'],
    nearby: ['Loving', 'Otis', 'Malaga', 'Artesia'],
    intro: 'On West Mermod Street, with 7 am to 7 pm hours Wednesday through Friday for oilfield and shift-work schedules.',
    oldUrl: '/locations/carlsbad-dental-clinic/',
  },
  {
    slug: 'hobbs', city: 'Hobbs', lat: 32.703, lon: -103.136,
    street: '3920 N. Lovington Hwy., Suite 400', zip: '88240', phone: '575-392-5437',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Dr. Devon Kvarfordt'],
    nearby: ['Lovington', 'Eunice', 'Jal', 'Tatum'],
    intro: 'On the Lovington Highway, caring for Lea County families from first teeth to dentures.',
    oldUrl: '/locations/hobbs-dental-clinic/',
  },
  {
    slug: 'clovis', city: 'Clovis', lat: 34.405, lon: -103.205,
    street: '600 Texas St., Suite C', zip: '88101', phone: '575-762-1900',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Joe Park, DMD', 'Dr. Jessica Mellin'],
    nearby: ['Portales', 'Texico', 'Cannon AFB', 'Melrose'],
    intro: 'On Texas Street, the KidsKare office for Curry and Roosevelt counties, including families stationed at Cannon.',
    oldUrl: '/locations/clovis-dental-clinic/',
  },
  {
    slug: 'farmington', city: 'Farmington', lat: 36.728, lon: -108.219,
    street: '506 Airport Dr.', zip: '87401', phone: '505-325-7700',
    hours: HOURS_A, hoursConfirm: true,
    sameDayCrowns: false, // set true once KidsKare confirms this office offers same-day crowns
    booking: { system: 'dentrix', url: '' },
    dentists: ['Dr. Linda Begay Markle, DMD', 'Dr. Steven Castillo'],
    nearby: ['Aztec', 'Bloomfield', 'Kirtland', 'Shiprock'],
    intro: 'On Airport Drive, our Four Corners office for San Juan County families.',
    oldUrl: '/locations/farmington-dental-clinic/',
  },
];

// Services grouped by stage of life, to show "family" at a glance. Availability per office still to confirm.
export const stages = [
  { key: 'kids', name: 'Kids', ages: 'First tooth to 12', items: ['First visits by age 1', 'Cleanings and fluoride', 'Sealants', 'Kid-sized fillings and crowns', 'Habit and teething guidance'] },
  { key: 'teens', name: 'Teens', ages: '13 to 19', items: ['Checkups and cleanings', 'Sports mouth guards', 'Clear aligners (Invisalign, ClearCorrect)', 'Wisdom tooth evaluation'] },
  { key: 'adults', name: 'Adults', ages: '20 to 64', items: ['Exams, X-rays and cleanings', 'Fillings, crowns and bridges', 'Root canal therapy', 'Whitening and veneers', 'TMJ therapy', 'Implant restorations'] },
  { key: 'seniors', name: 'Seniors', ages: '65 and up', items: ['Gum health and deep cleanings', 'Dentures and partials', 'Denture repairs', 'Oral cancer screening', 'Implant-supported teeth'] },
];

export const services = [
  { name: 'Preventive care', text: 'Exams, cleanings, X-rays, fluoride and sealants. The visits that keep small problems small, for every age.', items: ['Exams and cleanings', 'Digital X-rays', 'Fluoride and sealants', 'Oral cancer screening', 'Mouth guards'] },
  { name: 'Restorative dentistry', text: 'Repairing teeth that are decayed, cracked or missing, so you can eat and smile comfortably again.', items: ['Tooth-colored fillings', 'Crowns and bridges', 'Root canal therapy and retreatment', 'Dentures and partials', 'Implant restorations'] },
  { name: 'Children’s dentistry', text: 'Where KidsKare started. Gentle first visits, patient explanations and habits that last a lifetime.', items: ['First visits', 'Teething and milestones', 'Habit correction', 'Nutrition counseling', 'Pediatric crowns'] },
  { name: 'Cosmetic dentistry', text: 'Whiter, straighter, more even smiles for teens and adults.', items: ['Teeth whitening', 'Veneers', 'Invisalign', 'ClearCorrect aligners'] },
  { name: 'Oral surgery', text: 'Extractions, including wisdom teeth, done in the office you already know.', items: ['Simple and surgical extractions', 'Wisdom teeth', 'Implant placement (confirm by office)'] },
  { name: 'Emergency care', text: 'Toothache, a broken tooth or a knocked-out tooth. Call your office first thing and we will work you in.', items: ['Toothaches and swelling', 'Broken or chipped teeth', 'Knocked-out teeth', 'Lost fillings or crowns'] },
];

export const faqs = [
  ['Do you see adults, or only children?', 'Both. KidsKare began as a children’s practice in 1999, and today our dentists care for the whole family: kids, teens, parents and grandparents, often in back-to-back appointments.'],
  ['Do you take Medicaid?', 'Yes. We accept New Mexico Medicaid (Turquoise Care) and most private dental plans. Our front desk will check your coverage before your visit.'],
  ['What if I don’t have insurance?', 'We offer self-pay discounts and financing through Cherry, so you can spread the cost over time.'],
  ['Do you have Spanish-speaking staff?', 'Yes. Our offices have bilingual staff. Ask when you call.'],
  ['What should I bring to my first visit?', 'A photo ID, your insurance or Medicaid card, a list of medications and, for children, a parent or legal guardian.'],
];

// Headshots copied from the current site's Meet Our Dentists page. Dentists not listed here show initials until a photo arrives.
export const dentistPhotos = {
  'Dr. Jong Wook Park, DDS': 'dr-park-jw.jpg',
  'Dr. Ashok Neupane, DMD': 'dr-neupane.jpg',
  'Dr. Valeria Tan': 'dr-tan.jpg',
  'Joe Park, DMD': 'dr-park-joe.jpg',
  'Dr. Jessica Mellin': 'dr-mellin.jpg',
};
