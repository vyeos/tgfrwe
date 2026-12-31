/** The folder on the page. Every number is the photo’s own, read from the original file. */
export type Photo = { id: string; alt: string; at: string; facts: [string, string][] };

export const photos: Photo[] = [
  {
    "id": "moraine",
    "alt": "Red peaks at sunrise, mirrored in a still lake",
    "at": "50% 45%",
    "facts": [
      [
        "Dimensions",
        "5769 × 3836 · 22 MP"
      ],
      [
        "Size",
        "12.2 MB"
      ],
      [
        "Taken",
        "19 Aug 2016, 18:08"
      ],
      [
        "Camera",
        "NIKON D3200"
      ],
      [
        "Exposure",
        "1/125 s  f/5.6  ISO 400  22 mm"
      ]
    ]
  },
  {
    "id": "canoe",
    "alt": "A red canoe upside down on a jetty in a misty mountain lake",
    "at": "30% 60%",
    "facts": [
      [
        "Dimensions",
        "4924 × 3262 · 16 MP"
      ],
      [
        "Size",
        "4.5 MB"
      ],
      [
        "Taken",
        "27 Aug 2015, 06:24"
      ],
      [
        "Camera",
        "NIKON D7000"
      ],
      [
        "Exposure",
        "1/30 s  f/11  ISO 100  48 mm"
      ]
    ]
  },
  {
    "id": "flamingo",
    "alt": "A flamingo splashing through dark blue water",
    "at": "60% 50%",
    "facts": [
      [
        "Dimensions",
        "3990 × 2656 · 11 MP"
      ],
      [
        "Size",
        "1.4 MB"
      ],
      [
        "Taken",
        "3 Feb 2016, 17:23"
      ],
      [
        "Camera",
        "NIKON D4S"
      ],
      [
        "Exposure",
        "1/2000 s  f/6.3  ISO 250  700 mm"
      ]
    ]
  },
  {
    "id": "waves",
    "alt": "Surf on a beach, seen from straight above",
    "at": "50% 50%",
    "facts": [
      [
        "Dimensions",
        "3992 × 2242 · 9 MP"
      ],
      [
        "Size",
        "9.4 MB"
      ],
      [
        "Taken",
        "10 May 2017, 16:53"
      ],
      [
        "Camera",
        "FC330"
      ],
      [
        "Exposure",
        "1/160 s  f/2.8  ISO 100  3.6 mm"
      ]
    ]
  },
  {
    "id": "horse",
    "alt": "A pale horse grazing on a frosted heath",
    "at": "45% 55%",
    "facts": [
      [
        "Dimensions",
        "4928 × 3280 · 16 MP"
      ],
      [
        "Size",
        "9.5 MB"
      ],
      [
        "Taken",
        "19 Jan 2017, 09:09"
      ],
      [
        "Camera",
        "NIKON D4S"
      ],
      [
        "Exposure",
        "1/5000 s  f/2.8  ISO 800  200 mm"
      ]
    ]
  },
  {
    "id": "embers",
    "alt": "Burning clouds at sunset, seen from above",
    "at": "50% 50%",
    "facts": [
      [
        "Dimensions",
        "5616 × 3744 · 21 MP"
      ],
      [
        "Size",
        "10.6 MB"
      ],
      [
        "Taken",
        "17 Jul 2011, 21:35"
      ],
      [
        "Camera",
        "Canon EOS 5D Mark II"
      ],
      [
        "Exposure",
        "1/60 s  f/5.6  ISO 200  100 mm"
      ]
    ]
  },
  {
    "id": "autumn",
    "alt": "A road through a forest in autumn, seen from above",
    "at": "50% 50%",
    "facts": [
      [
        "Dimensions",
        "3669 × 2752 · 10 MP"
      ],
      [
        "Size",
        "12.8 MB"
      ],
      [
        "Taken",
        "16 Oct 2016, 18:34"
      ],
      [
        "Camera",
        "FC300C"
      ],
      [
        "Exposure",
        "1/25 s  f/2.8  ISO 155  3.6 mm"
      ]
    ]
  },
  {
    "id": "water",
    "alt": "Dark water at dusk, close to the surface",
    "at": "50% 50%",
    "facts": [
      [
        "Dimensions",
        "5021 × 3347 · 17 MP"
      ],
      [
        "Size",
        "11.6 MB"
      ],
      [
        "Taken",
        "28 Feb 2017, 20:15"
      ],
      [
        "Camera",
        "Canon EOS M"
      ],
      [
        "Exposure",
        "1/400 s  f/4  ISO 800  27 mm"
      ]
    ]
  },
  {
    "id": "path",
    "alt": "A path of stones into a foggy forest",
    "at": "50% 60%",
    "facts": [
      [
        "Dimensions",
        "6000 × 4000 · 24 MP"
      ],
      [
        "Size",
        "21.0 MB"
      ],
      [
        "Taken",
        "27 May 2017, 11:27"
      ],
      [
        "Camera",
        "Canon EOS Rebel T6i"
      ],
      [
        "Exposure",
        "1/200 s  f/4.5  ISO 800  24 mm"
      ]
    ]
  }
];

/** Who took them. All were given to everyone (CC0) on Unsplash and are kept at Wikimedia Commons. */
export const thanks = ["Braxton Stuntz", "Faye Cornish", "Ray Hennessy", "Lance Asper", "Annie Spratt", "Christian Seeling", "Aaron Burden", "Tim Marshall", "Alex Iby", "Luca Zanon", "Jeremy Cooper"];
