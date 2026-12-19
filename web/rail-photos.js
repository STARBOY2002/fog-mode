// Station photographs used on corridor cards. Each entry includes its source
// and license so cropped thumbnails can be credited alongside the full list.
const railPhotos = {
  NDLS:["ndls.jpg","A-view-of-new-delhi-railway-station.jpg","Ravi Dwivedi","by-sa/4.0"],
  BSB:["bsb.jpg","Varanasi_Junction.jpg","Rahul.laddu","by-sa/4.0"],
  BPL:["bpl.jpg","Bhopal_Junction_Railway_Station,_Bhopal.jpg","Numis Zuhair","by-sa/4.0"],
  LKO:["lko.jpg","Lucknow_Charbagh_Railway_Station.jpg","Ravi Dwivedi","by-sa/4.0"],
  ASN:["asn.jpg","Asansol_Junction_Railway_Station_platform_number_3.jpg","Ravi Dwivedi","by-sa/4.0"],
  BBS:["bbs.jpg","Bhubaneswar_railway_station.jpg","Ajit kumar sahu19w","by-sa/4.0"],
  ADI:["adi.jpg","Ahmedabad_Station.jpg","FabSubeject","by-sa/3.0"],
  NGP:["ngp.jpg","Nagpur_Station.jpg","Shaileshsonare","by-sa/4.0"],
  BZA:["bza.jpg","Vijayawada_railway_station_platform_1.jpg","Srikar Kashyap","by-sa/4.0"],
  SC:["sc.jpg","Secunderabad_Railway_Station_platform.jpg","Pavan santhosh.s","by-sa/3.0"],
  MYS:["mys.jpg","Mysuru_Railway_Station.jpg","SerChevalerie","publicdomain/zero/1.0"],
  HWH:["howrah-platform.jpg","Platform_6_of_Howrah_Junction_Railway_Station,_India.jpg","Ravi Dwivedi","by-sa/4.0"],
  PNBE:["patna.jpg","A_passenger_train_on_Platform_3_of_Patna_Junction.jpg","Ravi Dwivedi","by-sa/4.0"],
  KGM:["kathgodam.jpg","Kathgodam_Railway_Station_Platform.jpg","Ravi Dwivedi","by-sa/4.0"],
  CSMT:["mumbai.jpg","Mumbai_CSMT_railway_station.jpg","Rajendra B. Aklekar","by-sa/4.0"],
  MAS:["chennai.jpg","Chennai_Central_Railway_Station.jpg","Ganesh Mohan T","by-sa/4.0"]
};
function photoSource(photo) { return "https://commons.wikimedia.org/wiki/File:" + photo[1]; }
function photoLicense(photo) { return "https://creativecommons.org/" + photo[3] + "/"; }
