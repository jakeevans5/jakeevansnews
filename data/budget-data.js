/* NEOSHO FY2027 BUDGET DATA (October 1, 2026 to September 30, 2027)
   Source: adopted budget, Bill 2026-52. "page" numbers are PDF pages.
   Spending is counted once, where the money is actually spent. Transfers between city funds are left out. */
window.BUDGET = {
  pdf: "/records/fy2027-adopted-budget.pdf",
  /* page 12, expenditures column */
  operating: [
    ["Police",3725805],["Fire",2825881],["Streets",1660646],["Employee health insurance",1077338.65],
    ["Parks and recreation",806438],["Golf course",725453],["City administration",648621],["Development services",430124],
    ["Finance",403969.70],["Airport",287845],["Auditorium",256334],["Debt payments",247302],["Human resources",215007],
    ["Recycle center",203587],["Municipal court",198854],["Cemetery",184019.94],["Drainage",168381],["City clerk",149409],
    ["Information technology",120531],["Street and bridge tax fund",97817],["Senior center",79891],["Tourism",76620],
    ["All other",111001]
  ],
  /* page 85 */
  capital: [
    ["Police and Public Safety Center",16150000],["Parks and Rocketdyne Park",4555720],["Grant-funded stormwater work",4046651],
    ["Drainage",2344095],["Golf course and clubhouse",2168000],["Fire",1573000],["Streets",977670],["City Hall",348958],
    ["Auditorium",295000],["Airport",200000],["Senior center",103500],["Recycle center",28000]
  ],
  /* pages 8, 12 and 85 */
  revenue: [
    ["Sales, property and other taxes",12739194],["Grants and shared revenue",3506352],["Interest, golf and other",1466774],
    ["Health insurance contributions",977472.65],["Court fines",421280],["Service charges",295287],["Licenses and permits",185134]
  ],
  /* page 16 */
  reserves: [
    ["Public Safety Center",16000000],["Water reserves",10393036.07],["Rocketdyne Park",6170000],["Water extension",1500000]
  ],
  /* Plan: name, topic, note, amounts for FY2027 to FY2031, PDF page */
  years: ["FY2027","FY2028","FY2029","FY2030","FY2031"],
  plan: [
    ["Public Safety Center","Public safety","Estimated completion: January 2028.",[16000000,"finish",0,0,0],5],
    ["Rocketdyne Park and golf clubhouse","Parks","$4,170,000 for the park and $2,000,000 for the golf course.",[6170000,0,0,0,0],86],
    ["Waldo Hatler retention pond","Stormwater","$2,043,390 grant. The city share is listed separately as $219,202.",[2043390,0,0,0,0],86],
    ["New fire engine","Public safety","The plan counts on a $1,000,000 grant.",[1300000,0,0,0,0],86],
    ["McCord Street drainage","Stormwater","",[1222597,0,0,0,0],86],
    ["Daugherty Road detention basin","Stormwater","",[823578,0,0,0,0],86],
    ["Summit Street to Grant Street road","Streets","Listed in the budget as the Grant Street extension.",[483000,0,0,0,0],87],
    ["Big Spring Park upgrades","Parks","Planning and construction.",[0,3000000,3000000,0,0],152],
    ["Downstream Loop bicycle trail","Parks","Depends on a state trails grant.",[0,300000,0,0,0],152],
    ["Ladder truck for downtown","Public safety","Paid over four years.",[0,600000,800000,200000,200000],149],
    ["Fire Station No. 2 remodel","Public safety","Would add bays for fire trucks.",[0,0,2200000,0,0],149],
    ["Public safety training center","Public safety","Near the Recycle Center.",[0,125000,125000,250000,0],141]
  ]
};
