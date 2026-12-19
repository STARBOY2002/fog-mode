// Curated station directory and schematic corridors. These are planning examples,
// not a timetable or a list of stops for any particular train.
const railStations = {
  NDLS:["New Delhi","Delhi"], DLI:["Delhi Junction","Delhi"], NZM:["Hazrat Nizamuddin","Delhi"], ANVT:["Anand Vihar Terminal","Delhi"],
  CNB:["Kanpur Central","Uttar Pradesh"], PRYJ:["Prayagraj Junction","Uttar Pradesh"], BSB:["Varanasi Junction","Uttar Pradesh"], DDU:["Pt. Deen Dayal Upadhyaya Junction","Uttar Pradesh"],
  PNBE:["Patna Junction","Bihar"], GAYA:["Gaya Junction","Bihar"], LKO:["Lucknow Junction (NR)","Uttar Pradesh"], LJN:["Lucknow Junction (NER)","Uttar Pradesh"],
  HWH:["Howrah Junction","West Bengal"], SDAH:["Sealdah","West Bengal"], KOAA:["Kolkata Terminal","West Bengal"], ASN:["Asansol Junction","West Bengal"],
  CSMT:["Mumbai CSMT","Maharashtra"], LTT:["Lokmanya Tilak Terminus","Maharashtra"], KYN:["Kalyan Junction","Maharashtra"], PUNE:["Pune Junction","Maharashtra"], LNL:["Lonavala","Maharashtra"],
  ADI:["Ahmedabad Junction","Gujarat"], ST:["Surat","Gujarat"], BRC:["Vadodara Junction","Gujarat"], JP:["Jaipur Junction","Rajasthan"], RE:["Rewari Junction","Haryana"],
  BPL:["Bhopal Junction","Madhya Pradesh"], ET:["Itarsi Junction","Madhya Pradesh"], AGC:["Agra Cantt","Uttar Pradesh"],
  MAS:["Chennai Central","Tamil Nadu"], MS:["Chennai Egmore","Tamil Nadu"], KPD:["Katpadi Junction","Tamil Nadu"], JTJ:["Jolarpettai Junction","Tamil Nadu"],
  SBC:["KSR Bengaluru","Karnataka"], YPR:["Yesvantpur Junction","Karnataka"], MYS:["Mysuru Junction","Karnataka"],
  SC:["Secunderabad Junction","Telangana"], BZA:["Vijayawada Junction","Andhra Pradesh"], WL:["Warangal","Telangana"], KGM:["Kathgodam","Uttarakhand"],
  KGP:["Kharagpur Junction","West Bengal"], NGP:["Nagpur Junction","Maharashtra"], BBS:["Bhubaneswar","Odisha"]
};
const railCorridors = [
  ["Delhi to Varanasi","North","NDLS CNB PRYJ BSB"],
  ["Delhi to Patna","North","NDLS CNB PRYJ DDU PNBE"],
  ["Delhi to Howrah","East","NDLS CNB PRYJ DDU GAYA HWH"],
  ["Delhi to Jaipur","North","NDLS RE JP"],
  ["Delhi to Bhopal","Central","NDLS AGC BPL"],
  ["Lucknow to Varanasi","North","LKO BSB"],
  ["Howrah to Asansol","East","HWH ASN"],
  ["Howrah to Bhubaneswar","East","HWH KGP BBS"],
  ["Mumbai to Pune","West","CSMT KYN LNL PUNE"],
  ["Mumbai to Ahmedabad","West","LTT ST BRC ADI"],
  ["Mumbai to Nagpur","Central","CSMT KYN NGP"],
  ["Chennai to Bengaluru","South","MAS KPD JTJ SBC"],
  ["Chennai to Vijayawada","South","MAS BZA"],
  ["Chennai to Secunderabad","South","MAS BZA WL SC"],
  ["Bengaluru to Mysuru","South","SBC MYS"],
  ["Bhopal to Nagpur","Central","BPL ET NGP"],
  ["Delhi to Kathgodam","North","NDLS KGM"],
  ["Patna to Howrah","East","PNBE GAYA HWH"]
];
