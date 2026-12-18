// Files use content hashes. Offsets and lengths refer to decoded seconds.
type Cast={bank:string;lines:Record<string,[number,number]>}
const cast:Record<number,Record<string,Cast>>={
 "1": {
  "it": {
   "bank": "dub/cast-1-it-4c9741d2cc",
   "lines": {
    "satnav": [
     0.16,
     3.03
    ],
    "fault": [
     3.51,
     3.48
    ]
   }
  }
 },
 "2": {
  "it": {
   "bank": "dub/cast-2-it-4080002737",
   "lines": {
    "legion": [
     0.16,
     1.808
    ],
    "bass": [
     2.288,
     2.57
    ]
   }
  }
 },
 "3": {
  "it": {
   "bank": "dub/cast-3-it-89a64b9ae5",
   "lines": {
    "stare": [
     0.16,
     2.18
    ],
    "ticket": [
     2.66,
     3.038
    ],
    "name": [
     6.018,
     1.7
    ],
    "hours": [
     8.038,
     2.17
    ],
    "here": [
     10.528,
     1.33
    ]
   }
  }
 },
 "5": {
  "it": {
   "bank": "dub/cast-5-it-5e6b95334e",
   "lines": {
    "margin": [
     0.16,
     2.69
    ],
    "erasure": [
     3.17,
     3.07
    ]
   }
  }
 },
 "6": {
  "it": {
   "bank": "dub/cast-6-it-f378b02f16",
   "lines": {
    "haze": [
     0.16,
     3.13
    ],
    "reply": [
     3.61,
     1.3
    ],
    "open": [
     5.23,
     4.12
    ],
    "third": [
     9.67,
     4.22
    ],
    "pineal": [
     14.21,
     5.8
    ],
    "gift": [
     20.33,
     2.77
    ],
    "mirror": [
     23.42,
     3.28
    ],
    "way": [
     27.02,
     1.96
    ],
    "mach1": [
     29.3,
     1.62
    ],
    "mach2": [
     31.24,
     0.69
    ],
    "mach3": [
     32.25,
     0.62
    ],
    "mach4": [
     33.19,
     0.99
    ],
    "mach5": [
     34.5,
     1.13
    ],
    "mach6": [
     35.95,
     1.25
    ],
    "mach7": [
     37.52,
     0.87
    ],
    "mach8": [
     38.71,
     0.8
    ],
    "mach9": [
     39.83,
     1.3
    ],
    "mach10": [
     41.45,
     0.93
    ],
    "first": [
     42.7,
     3.34
    ],
    "afterFirst": [
     46.36,
     3.44
    ],
    "second": [
     50.12,
     2.63
    ],
    "afterSecond": [
     53.07,
     3.28
    ]
   }
  }
 },
 "7": {
  "it": {
   "bank": "dub/cast-7-it-30514733b3",
   "lines": {
    "save": [
     0.16,
     3.73
    ],
    "home": [
     4.21,
     4.1
    ],
    "echo": [
     8.63,
     2.84
    ]
   }
  }
 },
 "8": {
  "it": {
   "bank": "dub/cast-8-it-89651f435a",
   "lines": {
    "door": [
     0.16,
     2.97
    ]
   }
  }
 },
 "9": {
  "it": {
   "bank": "dub/cast-9-it-21ed3c372a",
   "lines": {
    "theatre.01": [
     0.16,
     9.288
    ],
    "theatre.02": [
     9.768,
     4.99829
    ],
    "theatre.03": [
     15.08629,
     14.67713
    ],
    "theatre.04": [
     30.08342,
     9.34925
    ],
    "theatre.05": [
     39.75267,
     9.60858
    ],
    "theatre.06": [
     49.68125,
     1.528
    ],
    "theatre.07": [
     51.52925,
     6.47596
    ],
    "theatre.08": [
     58.32521,
     15.502
    ],
    "theatre.09": [
     74.14721,
     7.208
    ],
    "theatre.10": [
     81.67521,
     16.34412
    ]
   }
  }
 }
}
export function chapterDub(chapter:number,lang:string):Cast|undefined{
 const chapterLines=cast[chapter]
 return chapterLines&&Object.hasOwn(chapterLines,lang)?chapterLines[lang]:undefined
}
