/* Shop Korea Deliver Global mockup: sample data only. No real customer data. */
window.SKDG = window.SKDG || {};

/* Destination countries. base/perKg are no longer used: see SKDG.rates. */
SKDG.countries = [
  { code: 'US', name: 'United States', flag: '🇺🇸', dial: '+1', base: 29000, perKg: 9500, days: '4 to 8 business days', max: 30, insure: true, auto: 'full' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', dial: '+81', base: 21000, perKg: 3500, days: '3 to 6 business days', max: 30, insure: true, auto: 'full' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰', dial: '+852', base: 20000, perKg: 3800, days: '3 to 6 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CN', name: 'China', flag: '🇨🇳', dial: '+86', base: 20000, perKg: 4200, days: '4 to 8 business days', max: 30, insure: false, auto: 'partial' },
  { code: 'TW', name: 'Taiwan', flag: '🇹🇼', dial: '+886', base: 20000, perKg: 4000, days: '3 to 6 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', dial: '+65', base: 21000, perKg: 4300, days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dial: '+44', base: 31000, perKg: 9000, days: '6 to 12 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'FR', name: 'France', flag: '🇫🇷', dial: '+33', base: 31000, perKg: 9000, days: '6 to 12 business days', max: 30, insure: true, auto: 'full' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', dial: '+61', base: 26000, perKg: 7500, days: '4 to 8 business days', max: 20, insure: true, auto: 'full' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', dial: '+1', base: 29000, perKg: 9800, days: '6 to 12 business days', max: 30, insure: true, auto: 'full' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', dial: '+49', base: 31000, perKg: 9000, days: '6 to 12 business days', max: 30, insure: true, auto: 'full' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', dial: '+60', base: 21000, perKg: 4500, days: '7 to 14 business days', max: 30, insure: true, auto: 'full' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', dial: '+66', base: 21000, perKg: 4300, days: '3 to 6 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', dial: '+84', base: 21000, perKg: 4300, days: '4 to 8 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', dial: '+63', base: 21000, perKg: 4500, days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', dial: '+62', base: 22000, perKg: 4800, days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'IN', name: 'India', flag: '🇮🇳', dial: '+91', base: 24000, perKg: 6500, days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MN', name: 'Mongolia', flag: '🇲🇳', dial: '+976', base: 22000, perKg: 4800, days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dial: '+971', base: 27000, perKg: 7500, days: '4 to 8 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', dial: '+34', base: 31000, perKg: 9000, days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', dial: '+31', base: 31000, perKg: 9000, days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', dial: '+41', base: 31000, perKg: 9200, days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', dial: '+46', base: 31000, perKg: 9200, days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', dial: '+64', base: 27000, perKg: 7800, days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', dial: '+52', base: 32000, perKg: 10500, days: '10 to 20 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', dial: '+55', base: 33000, perKg: 11500, days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', dial: '+90', base: 29000, perKg: 8500, days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', dial: '+7', base: 29000, perKg: 8500, days: '11 to 22 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'AL', name: 'Albania', flag: '🇦🇱', dial: '+355', days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', dial: '+54', days: '12 to 24 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'AM', name: 'Armenia', flag: '🇦🇲', dial: '+374', days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', dial: '+43', days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'AZ', name: 'Azerbaijan', flag: '🇦🇿', dial: '+994', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', dial: '+880', days: '13 to 26 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'BY', name: 'Belarus', flag: '🇧🇾', dial: '+375', days: '11 to 22 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', dial: '+32', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'BA', name: 'Bosnia and Herzegovina', flag: '🇧🇦', dial: '+387', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'BN', name: 'Brunei', flag: '🇧🇳', dial: '+673', days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', dial: '+359', days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'KH', name: 'Cambodia', flag: '🇰🇭', dial: '+855', days: '6 to 12 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', dial: '+56', days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', dial: '+506', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'HR', name: 'Croatia', flag: '🇭🇷', dial: '+385', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CY', name: 'Cyprus', flag: '🇨🇾', dial: '+357', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'CZ', name: 'Czech Republic', flag: '🇨🇿', dial: '+420', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', dial: '+45', days: '9 to 18 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'DO', name: 'Dominican Republic', flag: '🇩🇴', dial: '+1', days: '6 to 12 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨', dial: '+593', days: '40 to 80 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', dial: '+20', days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'EE', name: 'Estonia', flag: '🇪🇪', dial: '+372', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', dial: '+251', days: '9 to 18 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'FJ', name: 'Fiji', flag: '🇫🇯', dial: '+679', days: '20 to 40 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', dial: '+358', days: '9 to 18 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'GE', name: 'Georgia', flag: '🇬🇪', dial: '+995', days: '10 to 20 business days', max: 30, insure: false, auto: 'partial' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', dial: '+30', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'HU', name: 'Hungary', flag: '🇭🇺', dial: '+36', days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', dial: '+353', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'IL', name: 'Israel', flag: '🇮🇱', dial: '+972', days: '24 to 48 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', dial: '+7', days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', dial: '+254', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'LA', name: 'Laos', flag: '🇱🇦', dial: '+856', days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'LV', name: 'Latvia', flag: '🇱🇻', dial: '+371', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'LT', name: 'Lithuania', flag: '🇱🇹', dial: '+370', days: '8 to 16 business days', max: 30, insure: false, auto: 'partial' },
  { code: 'LU', name: 'Luxembourg', flag: '🇱🇺', dial: '+352', days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MO', name: 'Macao', flag: '🇲🇴', dial: '+853', days: '6 to 12 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'MV', name: 'Maldives', flag: '🇲🇻', dial: '+960', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MU', name: 'Mauritius', flag: '🇲🇺', dial: '+230', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MD', name: 'Moldova', flag: '🇲🇩', dial: '+373', days: '8 to 16 business days', max: 30, insure: false, auto: 'partial' },
  { code: 'MA', name: 'Morocco', flag: '🇲🇦', dial: '+212', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MM', name: 'Myanmar', flag: '🇲🇲', dial: '+95', days: '7 to 14 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'NP', name: 'Nepal', flag: '🇳🇵', dial: '+977', days: '13 to 26 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', dial: '+234', days: '20 to 40 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'MK', name: 'North Macedonia', flag: '🇲🇰', dial: '+389', days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', dial: '+47', days: '11 to 22 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', dial: '+92', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'PA', name: 'Panama', flag: '🇵🇦', dial: '+507', days: '10 to 20 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪', dial: '+51', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', dial: '+48', days: '6 to 12 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', dial: '+351', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'QA', name: 'Qatar', flag: '🇶🇦', dial: '+974', days: '5 to 10 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴', dial: '+40', days: '8 to 16 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'SK', name: 'Slovakia', flag: '🇸🇰', dial: '+421', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'SI', name: 'Slovenia', flag: '🇸🇮', dial: '+386', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', dial: '+94', days: '7 to 14 business days', max: 30, insure: true, auto: 'partial' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦', dial: '+380', days: '6 to 12 business days', max: 20, insure: true, auto: 'partial' },
  { code: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', dial: '+998', days: '5 to 10 business days', max: 30, insure: true, auto: 'partial' }
];

/* Calling codes for the phone picker (subset for the mockup). */
SKDG.dialCodes = SKDG.countries
  .map(function (c) { return { flag: c.flag, name: c.name, dial: c.dial }; })
  .concat([
    { flag: '🇰🇷', name: 'South Korea', dial: '+82' },
    { flag: '🇹🇭', name: 'Thailand', dial: '+66' },
    { flag: '🇻🇳', name: 'Vietnam', dial: '+84' },
    { flag: '🇵🇭', name: 'Philippines', dial: '+63' },
    { flag: '🇮🇩', name: 'Indonesia', dial: '+62' },
    { flag: '🇦🇪', name: 'United Arab Emirates', dial: '+971' },
    { flag: '🇪🇸', name: 'Spain', dial: '+34' },
    { flag: '🇮🇹', name: 'Italy', dial: '+39' },
    { flag: '🇳🇱', name: 'Netherlands', dial: '+31' },
    { flag: '🇳🇿', name: 'New Zealand', dial: '+64' }
  ]);

/* Package presets, so customers who do not know the weight can still get a price. */
SKDG.presets = [
  { id: 'small', name: 'Small Box', kg: 3, l: 30, w: 25, h: 20, desc: 'Cosmetics, snacks' },
  { id: 'medium', name: 'Medium Box', kg: 7, l: 40, w: 30, h: 30, desc: 'Clothes, shoes' },
  { id: 'large', name: 'Large Box', kg: 15, l: 55, w: 40, h: 35, desc: 'A full shopping haul' },
  { id: 'carryon', name: 'Carry-on', kg: 10, l: 55, w: 40, h: 25, desc: '20" suitcase' },
  { id: 'suitcase', name: 'Suitcase', kg: 23, l: 75, w: 50, h: 30, desc: '28" suitcase' },
  { id: 'custom', name: 'Enter Exact', kg: null, desc: 'I know my size' }
];

SKDG.weightBands = [1, 2, 3, 5, 7, 10, 15, 20, 25, 30];

SKDG.country = function (code) {
  return SKDG.countries.filter(function (c) { return c.code === code; })[0] || null;
};

/* Chargeable weight: the heavier of actual and volume weight (L x W x H / 6000). */
SKDG.chargeable = function (kg, l, w, h) {
  var vol = l && w && h ? (l * w * h) / 6000 : 0;
  var billed = Math.max(Number(kg) || 0, vol);
  return { volume: Math.round(vol * 10) / 10, billed: Math.ceil(billed * 2) / 2, byVolume: vol > (Number(kg) || 0) };
};

/* Prices read from the alpha2 preview server on 2026-12-18 (86 countries re-read 2026-12-19): Korea Post EMS rate x 1.1, rounded to 10 won,
   for the weights in rateKg. Weights in between are estimated on a straight line, so they can differ slightly. */
SKDG.rateKg = [0.5, 1, 2, 3, 5, 7, 10, 15, 20, 25, 30];
SKDG.rates = {"AE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"AL":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"AM":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"AR":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"AT":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"AU":[36850,44550,60500,69300,89100,112200,150150,212850,277200,345950,410300],"AZ":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"BA":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"BD":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"BE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"BG":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"BN":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"BR":[46200,57750,79750,96800,130350,176550,249150,369050,492250,622600,745800],"BY":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"CA":[33000,39600,54450,68200,98450,132550,183150,273900,360250,443850,528000],"CH":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"CL":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"CN":[19250,22000,29150,33000,42900,53350,66550,90750,113300,133100,155650],"CR":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"CY":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"CZ":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"DE":[47850,55000,66550,75900,97350,125400,165550,235950,306350,376750,446600],"DK":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"DO":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"EC":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"EE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"EG":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"ES":[30250,36850,50050,62700,93500,122650,169400,241450,319000,394350,468050],"ET":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"FI":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"FJ":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"FR":[34650,39600,49500,59950,80850,101200,138050,201850,266200,330550,394900],"GB":[43450,48950,61050,73150,100100,129250,179300,257400,337700,422400,501600],"GE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"GR":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"HK":[28600,30800,35200,37400,42900,49500,61050,79750,100100,118800,139150],"HR":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"HU":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"ID":[25300,29150,37400,43450,55000,68200,86900,123200,162800,202400,242000],"IE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"IL":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"IN":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"JP":[28600,31350,39050,41800,47850,57200,69850,88550,108350,127050,145750],"KE":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"KH":[26950,30250,36300,41800,54450,66550,84150,119900,154550,180950,213950],"KZ":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"LA":[26950,30250,36300,41800,54450,66550,84150,119900,154550,180950,213950],"LK":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"LT":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"LU":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"LV":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"MA":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"MD":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"MK":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"MM":[26950,30250,36300,41800,54450,66550,84150,119900,154550,180950,213950],"MN":[26950,30250,36300,41800,54450,66550,84150,119900,154550,180950,213950],"MO":[26950,30250,36300,41800,54450,66550,84150,119900,154550,180950,213950],"MU":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"MV":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"MX":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"MY":[22550,25300,30250,34650,47850,62150,83600,119900,155650,195250,232100],"NG":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"NL":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"NO":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"NP":[26400,30250,37950,45100,62150,78100,112200,181500,250250,320650,388300],"NZ":[34650,40150,56650,68200,95150,118250,163900,234850,306900,377850,448800],"PA":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"PE":[45650,54450,70400,84700,129800,174900,243650,365200,482350,608850,727100],"PH":[24750,28050,33000,37950,48950,59950,78650,111100,144650,179300,212850],"PK":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"PL":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"PT":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"QA":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"RO":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"RU":[33550,43450,62700,81950,121000,161700,235950,349250,445500,541750,638000],"SE":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"SG":[15400,18150,24750,30250,42350,53900,72050,100650,129250,160600,189200],"SI":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"SK":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"TH":[22550,24200,28050,30800,40700,50050,67650,96250,125400,156200,185350],"TR":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"TW":[24750,28050,35200,39600,50050,64350,83050,116050,151250,184800,219450],"UA":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"US":[42900,50600,75350,94600,141350,188100,256850,369600,485100,600050,715000],"UZ":[41250,47850,59950,70950,94600,119350,165000,246400,325600,409200,487850],"VN":[19800,21450,25850,30800,39600,45650,58850,81950,102850,122100,144100]};
SKDG.ratesChecked = '2026-12-19';
SKDG.price = function (code, billedKg) {
  var r = SKDG.rates[code], k = SKDG.rateKg, w = Math.max(0.5, Number(billedKg) || 0);
  if (!r) return 0;
  if (w >= 30) return r[r.length - 1];
  for (var i = 1; i < k.length; i++) {
    if (w <= k[i]) return Math.round((r[i - 1] + (r[i] - r[i - 1]) * (w - k[i - 1]) / (k[i] - k[i - 1])) / 10) * 10;
  }
  return r[r.length - 1];
};

/* Insurance fee as the alpha2 preview server returned it on 2026-12-18 (12 test values):
   Korea Post charges 2,800 won for the first block and 550 won for each further block of about 131,000 won,
   and the Goodlugg 10 percent margin is applied on top. */
SKDG.insuranceFee = function (insuredKrw) {
  var v = Number(insuredKrw) || 0;
  if (v <= 0) return 0;
  return Math.round((2800 + (Math.max(1, Math.ceil(v / 131000)) - 1) * 550) * 1.1 / 10) * 10;
};
SKDG.usdKrw = 1400; /* sample exchange rate for the on-screen hint only */

SKDG.won = function (n) { return '₩' + Math.round(Number(n) || 0).toLocaleString('en-US'); };

/* Item checker. "no" rows follow the Goodlugg prohibited list already on the service page.
   Other rows are SAMPLE answers until the sourced country rules sheet is ready. */
SKDG.items = [
  { key: 'face cream', names: ['face cream', 'cream', 'lotion', 'skincare', 'serum', 'toner', 'cosmetics', 'sunscreen'], verdict: 'ok', text: 'Skincare in sealed retail packaging can be shipped. Keep it under 1 liter in total and pack it so it cannot leak.' },
  { key: 'sheet mask', names: ['sheet mask', 'mask pack', 'face mask'], verdict: 'ok', text: 'Sheet masks can be shipped. List them as "cosmetic sheet masks" with the number of sheets.' },
  { key: 'perfume', names: ['perfume', 'fragrance', 'cologne', 'diffuser'], verdict: 'no', text: 'Perfume and diffusers are flammable and cannot travel by air mail. Please carry them in your checked luggage.' },
  { key: 'nail polish', names: ['nail polish', 'nail', 'remover', 'hair dye'], verdict: 'no', text: 'Nail polish, remover and hair dye are flammable and cannot travel by air mail.' },
  { key: 'spray', names: ['spray', 'aerosol', 'hair spray', 'sun spray', 'mousse'], verdict: 'no', text: 'Aerosol sprays are pressurized and cannot travel by air mail.' },
  { key: 'power bank', names: ['power bank', 'battery', 'batteries', 'charger'], verdict: 'no', text: 'Power banks and loose lithium batteries cannot be shipped. Carry them in your cabin bag.' },
  { key: 'phone', names: ['phone', 'laptop', 'tablet', 'ipad', 'camera', 'earbuds', 'airpods', 'bluetooth', 'massager', 'hair iron'], verdict: 'no', text: 'Electronics with a built-in lithium battery are not accepted for this service.' },
  { key: 'kimchi', names: ['kimchi', 'fresh food', 'meat', 'fruit'], verdict: 'no', text: 'Kimchi and other fresh or fermented food can leak or spoil in transit and cannot be shipped.' },
  { key: 'gochujang', names: ['gochujang', 'sauce', 'paste', 'fish sauce', 'ssamjang'], verdict: 'no', text: 'Pastes and sauces such as gochujang are not accepted because they can leak under pressure.' },
  { key: 'e-cigarette', names: ['e-cigarette', 'vape', 'lighter', 'cigarette', 'tobacco'], verdict: 'no', text: 'E-cigarettes, lighters and tobacco cannot be shipped.' },
  { key: 'ramen', names: ['ramen', 'ramyeon', 'noodle', 'noodles'], verdict: 'cond', text: 'Instant noodles are usually fine, but soup powder with meat is restricted in some countries.', by: { US: 'Soup base with beef or pork may be stopped by US agriculture inspection. Seafood or vegetable flavors are safer.', AU: 'Australia inspects all food. Meat-based soup powder is likely to be refused.', JP: 'Soup base containing meat extract needs an inspection certificate in Japan. Choose meat-free flavors.' } },
  { key: 'seaweed', names: ['seaweed', 'gim', 'laver', 'snack', 'snacks', 'candy', 'chocolate', 'tea', 'coffee'], verdict: 'ok', text: 'Dry, sealed snacks in retail packaging can be shipped. Write the product name and the number of packs.', by: { AU: 'Allowed if commercially packed and sealed. Declare it as food on the customs form.' } },
  { key: 'red ginseng', names: ['ginseng', 'red ginseng', 'supplement', 'vitamin', 'vitamins'], verdict: 'cond', text: 'Supplements for personal use are usually allowed in small amounts. Liquid extract is not accepted.', by: { US: 'Up to about a 3 month personal supply is generally accepted. Keep it in the original labeled packaging.', SG: 'Personal quantities are accepted. Large amounts may need a health authority permit.' } },
  { key: 'medicine', names: ['medicine', 'pill', 'pills', 'drug'], verdict: 'cond', text: 'Medicine rules differ a lot by country and often need a prescription. Please carry medicine with you instead.' },
  { key: 'soju', names: ['soju', 'alcohol', 'wine', 'liquor', 'makgeolli', 'beer'], verdict: 'cond', text: 'Alcohol is restricted or taxed in most countries and bottles can break.', by: { US: 'Alcohol cannot be sent by international mail to the United States.', HK: 'Allowed with duty for drinks over 30 percent alcohol.' } },
  { key: 'clothing', names: ['clothing', 'clothes', 't-shirt', 'shirt', 'dress', 'jacket', 'hanbok', 'socks'], verdict: 'ok', text: 'Clothing can be shipped. Describe each type, for example "women\'s cotton T-shirt".' },
  { key: 'shoes', names: ['shoes', 'sneakers', 'bag', 'bags', 'accessories', 'hat'], verdict: 'ok', text: 'Shoes, bags and accessories can be shipped. Leather goods from protected species are not accepted.' },
  { key: 'album', names: ['album', 'k-pop', 'kpop', 'photocard', 'lightstick', 'merch', 'book', 'books', 'poster'], verdict: 'ok', text: 'Albums, books and merchandise can be shipped. A light stick must be sent without its batteries.' },
  { key: 'jewelry', names: ['jewelry', 'jewellery', 'watch', 'gold', 'ring'], verdict: 'cond', text: 'Jewelry and watches can be shipped, but items worth more than the insurance limit travel at your own risk. We recommend carrying valuables with you.' }
];

SKDG.checkItem = function (query, code) {
  var q = (query || '').trim().toLowerCase();
  if (!q) return null;
  var hit = null;
  SKDG.items.forEach(function (it) {
    if (hit) return;
    it.names.forEach(function (n) { if (!hit && (q.indexOf(n) >= 0 || n.indexOf(q) >= 0)) hit = it; });
  });
  if (!hit) return { verdict: 'unknown', text: 'We could not find a rule for this item yet. Please ask our team on WhatsApp before you pack it.' };
  var text = (hit.by && hit.by[code]) || hit.text;
  var verdict = hit.verdict;
  if (hit.key === 'soju' && code === 'US') verdict = 'no';
  if (hit.key === 'ramen' && code === 'AU') verdict = 'no';
  return { verdict: verdict, text: text };
};

/* Common items for the customs step. HS codes are filled in by the server, not shown to the customer. */
SKDG.customsItems = [
  { name: "Women's cotton T-shirt", group: "Clothing", unitG: 150, unitUsd: 15 },
  { name: "Men's cotton hoodie", group: "Clothing", unitG: 550, unitUsd: 45 },
  { name: "Denim jeans", group: "Clothing", unitG: 600, unitUsd: 50 },
  { name: "Knit sweater", group: "Clothing", unitG: 400, unitUsd: 40 },
  { name: "Padded winter jacket", group: "Clothing", unitG: 900, unitUsd: 120 },
  { name: "Cotton socks", group: "Clothing", unitG: 50, unitUsd: 3 },
  { name: "Hanbok (traditional dress)", group: "Clothing", unitG: 800, unitUsd: 90 },
  { name: "Leather sneakers", group: "Shoes", unitG: 900, unitUsd: 90 },
  { name: "Canvas sneakers", group: "Shoes", unitG: 700, unitUsd: 50 },
  { name: "Sandals or slippers", group: "Shoes", unitG: 400, unitUsd: 25 },
  { name: "Fabric tote bag", group: "Bags and accessories", unitG: 300, unitUsd: 25 },
  { name: "Leather handbag", group: "Bags and accessories", unitG: 700, unitUsd: 150 },
  { name: "Cap or hat", group: "Bags and accessories", unitG: 120, unitUsd: 20 },
  { name: "Hair accessories", group: "Bags and accessories", unitG: 40, unitUsd: 8 },
  { name: "Fashion jewelry (not gold)", group: "Bags and accessories", unitG: 40, unitUsd: 20 },
  { name: "Sunglasses", group: "Bags and accessories", unitG: 120, unitUsd: 60 },
  { name: "Face cream (skincare)", group: "Cosmetics", unitG: 120, unitUsd: 25 },
  { name: "Cosmetic sheet masks", group: "Cosmetics", unitG: 30, unitUsd: 2 },
  { name: "Lipstick", group: "Cosmetics", unitG: 30, unitUsd: 18 },
  { name: "Cushion foundation", group: "Cosmetics", unitG: 80, unitUsd: 28 },
  { name: "Sunscreen cream", group: "Cosmetics", unitG: 90, unitUsd: 15 },
  { name: "Shampoo or body wash", group: "Cosmetics", unitG: 550, unitUsd: 12 },
  { name: "Makeup brush set", group: "Cosmetics", unitG: 200, unitUsd: 25 },
  { name: "Dried seaweed snack", group: "Food", unitG: 60, unitUsd: 4 },
  { name: "Instant noodles (no meat)", group: "Food", unitG: 120, unitUsd: 1.5 },
  { name: "Chocolate and candy", group: "Food", unitG: 200, unitUsd: 6 },
  { name: "Biscuits and snacks", group: "Food", unitG: 150, unitUsd: 3 },
  { name: "Tea bags", group: "Food", unitG: 100, unitUsd: 10 },
  { name: "Instant coffee mix", group: "Food", unitG: 400, unitUsd: 12 },
  { name: "Red ginseng candy or tea", group: "Health", unitG: 200, unitUsd: 25 },
  { name: "Vitamins (tablets)", group: "Health", unitG: 200, unitUsd: 30 },
  { name: "K-pop album (CD)", group: "K-pop and books", unitG: 350, unitUsd: 20 },
  { name: "Photo cards and posters", group: "K-pop and books", unitG: 100, unitUsd: 15 },
  { name: "Light stick (battery removed)", group: "K-pop and books", unitG: 300, unitUsd: 45 },
  { name: "Book or comic", group: "K-pop and books", unitG: 400, unitUsd: 15 },
  { name: "Character plush toy", group: "Toys and stationery", unitG: 250, unitUsd: 22 },
  { name: "Stationery set", group: "Toys and stationery", unitG: 180, unitUsd: 10 },
  { name: "Key ring or figure", group: "Toys and stationery", unitG: 60, unitUsd: 10 },
  { name: "Board game or puzzle", group: "Toys and stationery", unitG: 700, unitUsd: 30 },
  { name: "Ceramic tableware", group: "Home", unitG: 700, unitUsd: 35 },
  { name: "Stainless chopsticks and spoon set", group: "Home", unitG: 150, unitUsd: 15 },
  { name: "Cotton towel", group: "Home", unitG: 200, unitUsd: 10 },
  { name: "Traditional souvenir (fan, pouch)", group: "Home", unitG: 100, unitUsd: 12 },
  { name: "Plug-in hair straightener (no battery)", group: "Electronics without battery", unitG: 450, unitUsd: 60 },
  { name: "Phone case", group: "Electronics without battery", unitG: 50, unitUsd: 15 }
];

/* Sample pickup places in Korea. */
SKDG.places = {
  hotel: [
    { name: 'Lotte Hotel Seoul', d2d: [31000,37300,43500], addr: '30 Eulji-ro, Jung-gu, Seoul' },
    { name: 'Nine Tree Premier Hotel Myeongdong 2', d2d: [30200,36400,42700], addr: '28 Mareunnae-ro, Jung-gu, Seoul' },
    { name: 'L7 Hongdae by Lotte', d2d: [34800,41000,47300], addr: '141 Yanghwa-ro, Mapo-gu, Seoul' },
    { name: 'Shilla Stay Haeundae', d2d: [55000,61300,67500], addr: '46 Haeun-daero 570beon-gil, Haeundae-gu, Busan' }
  ],
  stay: [
    { name: 'Airbnb near Hongik University Station', d2d: [34700,40900,47200], addr: '25 Wausan-ro 29-gil, Mapo-gu, Seoul' },
    { name: 'Guesthouse in Bukchon', d2d: [32000,38300,44500], addr: '11 Bukchon-ro 5-gil, Jongno-gu, Seoul' }
  ],
  other: [
    { name: 'Seoul Station, Exit 1', d2d: [31000,37300,43500], addr: '405 Hangang-daero, Yongsan-gu, Seoul' },
    { name: 'The Hyundai Seoul', d2d: [33700,39900,46200], addr: '108 Yeoui-daero, Yeongdeungpo-gu, Seoul' }
  ]
};
/* Pickup = the Door2Door fare from the customer's place to the COEX Luggage Center (CEO rule, 2026-12-18).
   d2d = fares for 1 piece read from the alpha2 Door2Door calculator on 2026-12-18: [Carry-on up to 22", Checked-in up to 28", Oversize up to 32"].
   A typed address has no fare yet, so the central Seoul fare is shown as an estimate. */
SKDG.d2dDefault = [31000, 37300, 43500];
SKDG.d2dSizes = ['Carry-on size', 'Checked-in size', 'Oversize'];
SKDG.d2dSize = function (pkg) {
  var longest = Math.max(Number(pkg.l) || 0, Number(pkg.w) || 0, Number(pkg.h) || 0);
  return longest <= 56 ? 0 : longest <= 72 ? 1 : 2;   /* 22 inch = 56 cm, 28 inch = 71 cm */
};
SKDG.pickupFee = function (pkg, from) {
  if (!from || !from.type || from.type === 'coex') return 0;
  return (from.d2d || SKDG.d2dDefault)[SKDG.d2dSize(pkg)];
};
SKDG.coex = { name: 'Goodlugg Luggage Center COEX', addr: '513 Yeongdong-daero, Gangnam-gu, Seoul' };

/* Sample destination addresses for the address search. */
SKDG.addresses = {
  US: [
    { line: '350 5th Ave', city: 'New York', state: 'NY', zip: '10118' },
    { line: '1600 Amphitheatre Pkwy', city: 'Mountain View', state: 'CA', zip: '94043' },
    { line: '233 S Wacker Dr', city: 'Chicago', state: 'IL', zip: '60606' }
  ],
  JP: [
    { line: '1-1-2 Oshiage', city: 'Sumida-ku', state: 'Tokyo', zip: '131-0045' },
    { line: '1-1 Umeda', city: 'Kita-ku, Osaka', state: 'Osaka', zip: '530-0001' }
  ],
  GB: [
    { line: '221B Baker Street', city: 'London', state: '', zip: 'NW1 6XE' },
    { line: '1 Piccadilly Gardens', city: 'Manchester', state: '', zip: 'M1 1RG' }
  ],
  HK: [{ line: '1 Harbour Road, Wan Chai', city: 'Hong Kong', state: '', zip: '' }],
  CN: [{ line: '100 Century Avenue, Pudong', city: 'Shanghai', state: '', zip: '200120' }],
  TW: [{ line: 'No. 7, Section 5, Xinyi Road', city: 'Taipei', state: '', zip: '110' }],
  SG: [{ line: '10 Bayfront Avenue', city: 'Singapore', state: '', zip: '018956' }],
  FR: [{ line: '5 Avenue Anatole France', city: 'Paris', state: 'Ile-de-France', zip: '75007' }],
  AU: [{ line: '1 Macquarie Street', city: 'Sydney', state: 'NSW', zip: '2000' }],
  CA: [{ line: '290 Bremner Blvd', city: 'Toronto', state: 'ON', zip: 'M5V 3L9' }],
  DE: [{ line: 'Pariser Platz 1', city: 'Berlin', state: 'Berlin', zip: '10117' }],
  MY: [{ line: 'Jalan Ampang, Kuala Lumpur City Centre', city: 'Kuala Lumpur', state: 'Wilayah Persekutuan', zip: '50088' }]
};

/* Countries without a sample address get one generic result, so the search still shows the partial autofill case. */
SKDG.countries.forEach(function (c) {
  if (!SKDG.addresses[c.code]) SKDG.addresses[c.code] = [{ line: '12 Sample Street', city: 'Sample City', state: '', zip: '' }];
});

/* One row per calling code + name, so countries added later do not repeat. */
(function () {
  var seen = {};
  SKDG.dialCodes = SKDG.dialCodes.filter(function (d) { var k = d.name; if (seen[k]) return false; seen[k] = 1; return true; });
})();
